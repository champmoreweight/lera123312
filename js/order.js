/* order.js */
let payMethod = 'cash';
let selectedDriverId = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!currentUser) { openModal('auth-modal'); }
  else { prefillUser(); }
  renderOrderSidebar();
  loadDrivers();

  document.getElementById('o-delivery').addEventListener('change', e => {
    document.getElementById('driver-select-wrap').style.display = e.target.checked ? 'block' : 'none';
  });
});

function prefillUser() {
  if (!currentUser) return;
  const name = currentUser.name || '';
  const parts = name.split(' ');
  if (document.getElementById('o-name')) document.getElementById('o-name').value = parts[0] || '';
  if (document.getElementById('o-last')) document.getElementById('o-last').value = parts[1] || '';
  if (document.getElementById('o-phone')) document.getElementById('o-phone').value = currentUser.phone || '';
  if (document.getElementById('o-email')) document.getElementById('o-email').value = currentUser.email || '';
}

async function loadDrivers() {
  const res = await api('get_staff.php');
  const staff = res.success && res.staff ? res.staff : [];
  const drivers = staff.filter(s => s.position && (s.position.toLowerCase().includes('водитель') || s.position.toLowerCase().includes('курьер')));
  const list = document.getElementById('driver-list');
  if (!list) return;
  if (!drivers.length) {
    list.innerHTML = '<p style="font-size:0.85rem;color:var(--text3);font-style:italic">Водители не найдены</p>';
    return;
  }
  list.innerHTML = drivers.map(d => `
    <div class="staff-opt" id="drv-${d.id}" onclick="selectDriver(${d.id})">
      <div class="staff-opt-avatar">${d.photo_url ? `<img src="${d.photo_url}" style="width:100%;height:100%;object-fit:cover">` : ''}</div>
      <div class="staff-opt-info"><div class="name">${d.name}</div><div class="role">${d.position}</div></div>
    </div>`).join('');
}

function selectDriver(id) {
  document.querySelectorAll('.staff-opt').forEach(o => o.classList.remove('selected'));
  const el = document.getElementById('drv-' + id);
  if (el) el.classList.add('selected');
  selectedDriverId = id;
}

function renderOrderSidebar() {
  const list = document.getElementById('cart-items-list');
  const totalEl = document.getElementById('cart-total-val');
  if (!list) return;
  const items = Object.values(cart);
  if (!items.length) {
    list.innerHTML = '<div class="empty-cart-msg">Корзина пуста.<br><a href="menu.html" style="color:var(--gold)">Перейти в меню →</a></div>';
    if (totalEl) totalEl.textContent = '0.00 BYN';
    return;
  }
  list.innerHTML = items.map(item => `
    <div class="cart-item">
      <span class="cart-item-name">${item.name}</span>
      <span class="cart-item-qty">×${item.qty}</span>
      <span class="cart-item-price">${(item.price * item.qty).toFixed(2)} BYN</span>
    </div>`).join('');
  if (totalEl) totalEl.textContent = cartTotal().toFixed(2) + ' BYN';
}

function setPay(btn, method) {
  document.querySelectorAll('.pay-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  payMethod = method;
  document.getElementById('card-fields').style.display = method === 'card' ? 'block' : 'none';
  document.getElementById('transfer-fields').style.display = method === 'transfer' ? 'block' : 'none';
}

function fmtCard(inp) {
  let v = inp.value.replace(/\D/g, '').slice(0, 16);
  inp.value = v.replace(/(.{4})/g, '$1 ').trim();
}
function fmtExp(inp) {
  let v = inp.value.replace(/\D/g, '').slice(0, 4);
  if (v.length >= 2) v = v.slice(0,2) + '/' + v.slice(2);
  inp.value = v;
}

async function submitOrder() {
  if (!currentUser) { openModal('auth-modal'); return; }
  const items = Object.entries(cart).filter(([,v]) => v.qty > 0);
  if (!items.length) { alert('Добавьте блюда из меню'); return; }

  const name  = (document.getElementById('o-name')?.value || '').trim();
  const last  = (document.getElementById('o-last')?.value || '').trim();
  const phone = (document.getElementById('o-phone')?.value || '').trim();
  const email = (document.getElementById('o-email')?.value || '').trim();
  const addr  = (document.getElementById('o-addr')?.value || '').trim();
  if (!name || !phone || !email || !addr) { alert('Заполните контактные данные и адрес'); return; }

  if (payMethod === 'card') {
    const cardNum = (document.getElementById('card-num')?.value || '').replace(/\s/g,'');
    if (cardNum.length < 16) { alert('Введите корректный номер карты'); return; }
  }

  const allergies = [...document.querySelectorAll('input[name=al]:checked')].map(x => x.value);
  const cardLast4 = payMethod === 'card' ? (document.getElementById('card-num')?.value || '').replace(/\s/g,'').slice(-4) : '';

  const orderData = {
    client_id: currentUser.id,
    client_name: name + (last ? ' ' + last : ''),
    phone, email,
    delivery_address: addr,
    delivery_needed: document.getElementById('o-delivery')?.checked ? 1 : 0,
    driver_id: selectedDriverId,
    event_type: document.getElementById('o-event-type')?.value || '',
    guests_count: document.getElementById('o-guests')?.value || 0,
    event_date: document.getElementById('o-date')?.value || '',
    event_time: document.getElementById('o-time')?.value || '',
    staff_cooks: document.getElementById('s-cook')?.value || 0,
    staff_waiters: document.getElementById('s-wait')?.value || 0,
    staff_hosts: document.getElementById('s-host')?.value || 0,
    staff_sommeliers: document.getElementById('s-som')?.value || 0,
    allergies: allergies.join(','),
    special_requests: document.getElementById('o-wishes')?.value || '',
    payment_method: payMethod,
    card_last4: cardLast4,
    total: cartTotal(),
    items: items.map(([id, v]) => ({ dish_id: id, quantity: v.qty, price_at_time: v.price }))
  };

  const res = await api('create_order.php', orderData);
  if (res.success) {
    cart = {};
    saveCart();
    document.getElementById('success-num').textContent = '#' + res.order_id;
    openModal('success-modal');
  } else {
    alert(res.error || 'Ошибка оформления заказа. Проверьте подключение к серверу.');
  }
}

async function doLoginOrder() {
  const email = document.getElementById('l-email')?.value.trim();
  const pass  = document.getElementById('l-pass')?.value;
  if (!email || !pass) { setAuthMsg('Введите email и пароль'); return; }
  const res = await api('login.php', { email, password: pass });
  if (res.success) {
    setUser(res.user);
    closeModal('auth-modal');
    prefillUser();
  } else { setAuthMsg(res.error || 'Неверный email или пароль'); }
}

async function doRegisterOrder() {
  const name  = document.getElementById('r-name')?.value.trim();
  const last  = document.getElementById('r-last')?.value.trim();
  const phone = document.getElementById('r-phone')?.value.trim();
  const email = document.getElementById('r-email')?.value.trim();
  const pass  = document.getElementById('r-pass')?.value;
  if (!name || !email || !pass) { setAuthMsg('Заполните обязательные поля'); return; }
  const res = await api('register.php', { name: name + (last ? ' '+last : ''), phone, email, password: pass, role: selectedRole });
  if (res.success) {
    setUser(res.user);
    closeModal('auth-modal');
    prefillUser();
  } else { setAuthMsg(res.error || 'Ошибка регистрации'); }
}
