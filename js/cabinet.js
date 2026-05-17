/* cabinet.js */
document.addEventListener('DOMContentLoaded', () => {
  afterSession(user => {
    if (!user) { window.location.href = 'index.html'; return; }
    document.getElementById('cab-greeting').textContent = 'Здравствуйте, ' + user.name.split(' ')[0] + '!';
    document.getElementById('cab-name').textContent = user.name;
    document.getElementById('cab-role').textContent = roleLabel(user.role);
    if (document.getElementById('prof-name')) {
      document.getElementById('prof-name').value = user.name;
      document.getElementById('prof-email').value = user.email;
      document.getElementById('prof-phone').value = user.phone || '—';
      document.getElementById('prof-role').value = roleLabel(user.role);
    }
    loadOrders();
  });
});

function cabSwitch(btn, id) {
  document.querySelectorAll('.cabinet-nav-item').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('cab-orders').style.display = id === 'orders' ? 'block' : 'none';
  document.getElementById('cab-profile').style.display = id === 'profile' ? 'block' : 'none';
}

async function loadOrders() {
  const res = await api('get_orders.php', { role: 'client', user_id: currentUser ? currentUser.id : 0 });
  const el = document.getElementById('orders-list');
  if (!res.success || !res.orders || !res.orders.length) {
    el.innerHTML = `<div style="text-align:center;padding:3rem;color:var(--text3)">
      <div style="font-size:3rem;margin-bottom:1rem"></div>
      <p style="font-style:italic">У вас пока нет заказов</p>
      <a href="menu.html" class="btn-gold" style="display:inline-block;margin-top:1rem">Перейти в меню</a>
    </div>`;
    return;
  }
  el.innerHTML = res.orders.map(o => `
    <div class="order-history-card fade-in">
      <div class="order-history-header">
        <div>
          <div class="order-history-num">Заказ #${o.id}</div>
          <div class="order-history-date">${o.date ? o.date.slice(0,16) : '—'} · ${o.delivery_address}</div>
          ${o.event_type ? `<div style="font-size:0.8rem;color:var(--text3);margin-top:0.2rem">${o.event_type}${o.guests_count ? ' · ' + o.guests_count + ' гостей' : ''}</div>` : ''}
        </div>
        <div style="text-align:right">
          ${statusBadge(o.status)}
          <div style="font-family:var(--font-display);font-size:1.3rem;color:var(--gold);margin-top:0.4rem">${parseFloat(o.total).toFixed(2)} BYN</div>
        </div>
      </div>
      ${o.special_requests ? `<div class="order-history-items">"${o.special_requests}"</div>` : ''}
      <div class="order-history-footer">
        <span style="font-size:0.8rem;color:var(--text3)">${payLabel(o.payment_method)}${o.card_last4 ? ' ···· ' + o.card_last4 : ''}</span>
        ${o.delivery_needed ? '<span style="font-size:0.8rem;color:var(--text3)"> Доставка</span>' : '<span style="font-size:0.8rem;color:var(--text3)"> Самовывоз</span>'}
      </div>
    </div>`).join('');
  initFadeIn();
}

function payLabel(p) {
  return { cash: ' Наличные', card: ' Карта', transfer: ' Перевод' }[p] || p;
}
