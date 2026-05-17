/* admin.js — панель администратора */

document.addEventListener('DOMContentLoaded', () => {
  // Ждём restoreSession из common.js (без setTimeout!)
  afterSession(user => {
    if (!user || user.role !== 'admin') {
      alert('Доступ только для администраторов');
      window.location.href = 'index.html';
      return;
    }
    loadDashboard();
  });
});

function showAdminPage(id, btn) {
  document.querySelectorAll('.admin-page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.admin-nav-item').forEach(b => b.classList.remove('active'));
  document.getElementById('admin-' + id).classList.add('active');
  if (btn) btn.classList.add('active');
  const loaders = { dashboard:loadDashboard, orders:loadAllOrders, dishes:loadAdminDishes, staff:loadAdminStaff, suppliers:loadAdminSuppliers, stock:loadAdminStock, clients:loadAdminClients, users:loadAdminUsers };
  if (loaders[id]) loaders[id]();
}

/* DASHBOARD */
async function loadDashboard() {
  const res = await api('get_stats.php');
  const s = res.success ? res.stats : {};
  document.getElementById('admin-stats').innerHTML = `
    <div class="admin-stat"><span class="admin-stat-num">${s.orders||0}</span><div class="admin-stat-lbl">Заказов</div></div>
    <div class="admin-stat"><span class="admin-stat-num">${parseFloat(s.revenue||0).toFixed(0)}</span><div class="admin-stat-lbl">Выручка BYN</div></div>
    <div class="admin-stat"><span class="admin-stat-num">${s.clients||0}</span><div class="admin-stat-lbl">Клиентов</div></div>
    <div class="admin-stat"><span class="admin-stat-num">${s.dishes||0}</span><div class="admin-stat-lbl">Блюд в меню</div></div>`;
  const res2 = await api('get_orders.php', { role: 'admin', user_id: 0 });
  const orders = res2.success && res2.orders ? res2.orders.slice(0, 8) : [];
  document.getElementById('recent-orders-table').innerHTML = ordersTable(orders);
}

function ordersTable(orders) {
  if (!orders.length) return '<p style="padding:1rem;color:var(--text3);font-style:italic">Заказов нет</p>';
  return `<table class="data-table">
    <thead><tr><th>#</th><th>Клиент</th><th>Адрес</th><th>Сумма</th><th>Статус</th><th>Действия</th></tr></thead>
    <tbody>${orders.map(o => `<tr>
      <td>#${o.id}</td>
      <td>${escHtml(o.client_name||'—')}</td>
      <td style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(o.delivery_address)}</td>
      <td style="color:var(--gold)">${parseFloat(o.total).toFixed(2)} BYN</td>
      <td>${statusBadge(o.status)}</td>
      <td><div style="display:flex;gap:0.4rem;flex-wrap:wrap">
        <button class="btn-outline-sm" onclick="changeStatus(${o.id},'cooking')">Готовится</button>
        <button class="btn-outline-sm" onclick="changeStatus(${o.id},'ready')">Готово</button>
        <button class="btn-outline-sm" onclick="changeStatus(${o.id},'done')" style="border-color:rgba(100,180,100,0.5);color:#90c890">Выполнен</button>
        <button class="btn-outline-sm" onclick="changeStatus(${o.id},'cancelled')" style="border-color:rgba(200,80,80,0.4);color:#e89090">Отменить</button>
      </div></td>
    </tr>`).join('')}</tbody></table>`;
}

async function changeStatus(id, status) {
  const res = await api('update_order_status.php', { order_id: id, status });
  if (res.success) { loadDashboard(); const t = document.getElementById('all-orders-table'); if (t && t.innerHTML) loadAllOrders(); }
  else alert(res.error || 'Ошибка');
}

/* ORDERS */
async function loadAllOrders() {
  const res = await api('get_orders.php', { role: 'admin', user_id: 0 });
  const orders = res.success && res.orders ? res.orders : [];
  document.getElementById('all-orders-table').innerHTML = ordersTable(orders);
}

/* ═══════════════════════════════════ DISHES ═══════════════════════════════════ */
let adminDishesCache = [];

async function loadAdminDishes() {
  const res = await api('get_dishes.php');
  adminDishesCache = res.success && res.dishes ? res.dishes : [];
  document.getElementById('dishes-count').textContent = adminDishesCache.length;
  document.getElementById('dishes-table').innerHTML = `
    <table class="data-table">
      <thead><tr><th>Фото</th><th>Блюдо</th><th>Категория</th><th>Цена</th><th>Статус</th><th>Действия</th></tr></thead>
      <tbody>${adminDishesCache.map(d => `<tr id="dish-row-${d.id}">
        <td>
          <div style="position:relative;display:inline-block">
            ${d.image_url ? `<img id="dish-img-${d.id}" src="${escHtml(d.image_url)}" style="width:56px;height:42px;object-fit:cover;border-radius:4px;border:1px solid var(--line)" onerror="this.style.display='none'">` : `<div id="dish-img-${d.id}" style="width:56px;height:42px;background:var(--card);border-radius:4px;border:1px dashed var(--line);display:flex;align-items:center;justify-content:center;font-size:1.2rem;color:var(--text3)">🍽</div>`}
            <label title="Загрузить фото" style="position:absolute;bottom:-4px;right:-4px;background:var(--gold);border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:0.7rem;color:#000">
              📷<input type="file" accept="image/*" style="display:none" onchange="uploadDishImg(this,${d.id})">
            </label>
          </div>
        </td>
        <td>${escHtml(d.name)}</td>
        <td>${escHtml(d.category)}</td>
        <td style="color:var(--gold)">${parseFloat(d.price).toFixed(2)} BYN</td>
        <td>${d.active ? '<span class="badge badge-ready">Активно</span>' : '<span class="badge badge-cancelled">Скрыто</span>'}</td>
        <td><div style="display:flex;gap:0.4rem">
          <button class="btn-outline-sm" onclick="editDish(${d.id})">✏️ Изменить</button>
          <button class="btn-outline-sm" style="border-color:rgba(200,80,80,0.4);color:#e89090" onclick="deleteDish(${d.id},'${d.name.replace(/'/g,"\\'")}')">🗑</button>
        </div></td>
      </tr>`).join('')}</tbody>
    </table>`;
}

async function uploadDishImg(input, dishId) {
  if (!input.files[0]) return;
  const fd = new FormData();
  fd.append('image', input.files[0]);
  fd.append('type', 'dish');
  fd.append('id', dishId);
  try {
    const r = await fetch('api/upload_image.php', { method:'POST', credentials:'include', body: fd });
    const res = await r.json();
    if (res.success) {
      const el = document.getElementById('dish-img-' + dishId);
      if (el) { el.outerHTML = `<img id="dish-img-${dishId}" src="${res.url}?t=${Date.now()}" style="width:56px;height:42px;object-fit:cover;border-radius:4px;border:1px solid var(--line)">`; }
      showToast('Фото загружено!');
    } else alert(res.error || 'Ошибка загрузки');
  } catch(e) { alert('Ошибка соединения'); }
}

function editDish(id) {
  const d = adminDishesCache.find(x => x.id == id);
  if (!d) return;
  const html = `
    <div class="modal-overlay" id="edit-dish-modal" style="display:flex">
      <div class="modal-box" style="max-width:520px;width:95%;max-height:90vh;overflow-y:auto">
        <button class="modal-close" onclick="closeModal('edit-dish-modal');document.getElementById('edit-dish-modal').remove()">×</button>
        <h3 style="margin-bottom:1rem;color:var(--gold)">Редактировать блюдо</h3>
        <div style="display:flex;flex-direction:column;gap:0.7rem">
          <input id="ed-name" class="field" value="${escHtml(d.name)}" placeholder="Название *">
          <select id="ed-cat" class="field">
            ${['Горячее','Закуски','Салаты','Супы','Десерты','Напитки','Детское','Вегетарианское'].map(c => `<option value="${c}" ${d.category===c?'selected':''}>${c}</option>`).join('')}
          </select>
          <input id="ed-price" class="field" type="number" step="0.01" value="${d.price}" placeholder="Цена BYN *">
          <textarea id="ed-desc" class="field" rows="2" placeholder="Описание">${escHtml(d.description||'')}</textarea>
          <textarea id="ed-ingr" class="field" rows="2" placeholder="Ингредиенты">${escHtml(d.ingredients||'')}</textarea>
          <input id="ed-allerg" class="field" value="${escHtml(d.allergens||'')}" placeholder="Аллергены">
          <textarea id="ed-cook" class="field" rows="2" placeholder="Способ приготовления">${escHtml(d.cooking_method||'')}</textarea>
          <label style="font-size:0.85rem;color:var(--text2)">Фото (загрузить файл):
            <input type="file" accept="image/*" style="margin-top:0.3rem;display:block;width:100%" onchange="uploadDishImgInEdit(this,${d.id})">
          </label>
          <input id="ed-img" class="field" value="${escHtml(d.image_url||'')}" placeholder="Или URL фото (https://... или images/dishes/...)">
          <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.9rem;color:var(--text2)">
            <input type="checkbox" id="ed-active" ${d.active?'checked':''}> Активно (отображается на сайте)
          </label>
          <button class="btn-gold" onclick="saveEditDish(${d.id})">Сохранить изменения</button>
        </div>
      </div>
    </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

async function uploadDishImgInEdit(input, dishId) {
  if (!input.files[0]) return;
  const fd = new FormData();
  fd.append('image', input.files[0]);
  fd.append('type', 'dish');
  fd.append('id', dishId);
  try {
    const r = await fetch('api/upload_image.php', { method:'POST', credentials:'include', body: fd });
    const res = await r.json();
    if (res.success) {
      const imgField = document.getElementById('ed-img');
      if (imgField) imgField.value = res.url;
      showToast('Фото загружено! Нажмите «Сохранить изменения».');
    } else alert(res.error || 'Ошибка загрузки');
  } catch(e) { alert('Ошибка соединения'); }
}

async function saveEditDish(id) {
  const data = {
    id,
    name: document.getElementById('ed-name').value.trim(),
    category: document.getElementById('ed-cat').value,
    price: document.getElementById('ed-price').value,
    description: document.getElementById('ed-desc').value.trim(),
    ingredients: document.getElementById('ed-ingr').value.trim(),
    allergens: document.getElementById('ed-allerg').value.trim(),
    cooking_method: document.getElementById('ed-cook').value.trim(),
    image_url: document.getElementById('ed-img').value.trim(),
    active: document.getElementById('ed-active').checked ? 1 : 0,
  };
  if (!data.name || !data.price) { alert('Укажите название и цену'); return; }
  const res = await api('update_dish.php', data);
  if (res.success) {
    const m = document.getElementById('edit-dish-modal');
    if (m) m.remove();
    loadAdminDishes();
    showToast('Блюдо обновлено!');
  } else alert(res.error || 'Ошибка');
}

async function adminAddDish() {
  const name  = document.getElementById('nd-name').value.trim();
  const cat   = document.getElementById('nd-cat').value;
  const price = document.getElementById('nd-price').value;
  const desc  = document.getElementById('nd-desc').value.trim();
  const ingr  = document.getElementById('nd-ingr').value.trim();
  const allerg= document.getElementById('nd-allerg').value.trim();
  const cook  = document.getElementById('nd-cook').value.trim();
  const img   = document.getElementById('nd-img').value.trim();
  if (!name || !price) { alert('Укажите название и цену'); return; }
  const res = await api('add_dish.php', { name, category: cat, price, description: desc, ingredients: ingr, allergens: allerg, cooking_method: cook, image_url: img });
  if (res.success) {
    // После добавления — загрузить фото если выбрали файл
    const fileInput = document.getElementById('nd-file-img');
    if (fileInput && fileInput.files[0]) {
      const fd = new FormData();
      fd.append('image', fileInput.files[0]);
      fd.append('type', 'dish');
      fd.append('id', res.id);
      try {
        const r2 = await fetch('api/upload_image.php', { method:'POST', credentials:'include', body: fd });
        await r2.json();
      } catch(e) {}
    }
    ['nd-name','nd-price','nd-desc','nd-ingr','nd-allerg','nd-cook','nd-img'].forEach(id => { const el = document.getElementById(id); if(el) el.value=''; });
    if (fileInput) fileInput.value = '';
    const p = document.getElementById('nd-img-prev'); if (p) p.style.display = 'none';
    loadAdminDishes();
    showToast('Блюдо добавлено!');
  } else alert(res.error || 'Ошибка');
}

async function deleteDish(id, name) {
  if (!confirm(`Удалить "${name}"?`)) return;
  const res = await api('delete_dish.php', { id });
  if (res.success) { loadAdminDishes(); showToast('Блюдо удалено'); }
  else alert(res.error || 'Ошибка');
}

/* ═══════════════════════════════════ STAFF ════════════════════════════════════ */
let adminStaffCache = [];

async function loadAdminStaff() {
  const res = await api('get_staff.php');
  adminStaffCache = res.success && res.staff ? res.staff : [];
  document.getElementById('staff-table').innerHTML = `
    <table class="data-table">
      <thead><tr><th>Фото</th><th>ФИО</th><th>Должность</th><th>Телефон</th><th>Ставка</th><th>Действия</th></tr></thead>
      <tbody>${adminStaffCache.map(s => `<tr id="staff-row-${s.id}">
        <td>
          <div style="position:relative;display:inline-block">
            ${s.photo_url ? `<img id="staff-img-${s.id}" src="${escHtml(s.photo_url)}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--line)">` : `<div id="staff-img-${s.id}" style="width:44px;height:44px;border-radius:50%;background:var(--card);border:1px dashed var(--line);display:flex;align-items:center;justify-content:center;font-size:1.4rem">👤</div>`}
            <label title="Загрузить фото" style="position:absolute;bottom:-4px;right:-4px;background:var(--gold);border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:0.7rem;color:#000">
              📷<input type="file" accept="image/*" style="display:none" onchange="uploadStaffImg(this,${s.id})">
            </label>
          </div>
        </td>
        <td>${escHtml(s.name)}</td>
        <td style="color:var(--gold)">${escHtml(s.position||'—')}</td>
        <td>${escHtml(s.phone||'—')}</td>
        <td>${s.rate_per_hour ? s.rate_per_hour + ' BYN/ч' : '—'}</td>
        <td><div style="display:flex;gap:0.4rem">
          <button class="btn-outline-sm" onclick="editStaff(${s.id})">✏️</button>
          <button class="btn-outline-sm" style="border-color:rgba(200,80,80,0.4);color:#e89090" onclick="deleteStaff(${s.id},'${s.name.replace(/'/g,"\\'")}')">🗑</button>
        </div></td>
      </tr>`).join('')}</tbody>
    </table>`;
}

async function uploadStaffImg(input, staffId) {
  if (!input.files[0]) return;
  const fd = new FormData();
  fd.append('image', input.files[0]);
  fd.append('type', 'staff');
  fd.append('id', staffId);
  try {
    const r = await fetch('api/upload_image.php', { method:'POST', credentials:'include', body: fd });
    const res = await r.json();
    if (res.success) {
      const el = document.getElementById('staff-img-' + staffId);
      if (el) { el.outerHTML = `<img id="staff-img-${staffId}" src="${res.url}?t=${Date.now()}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;object-position:top;border:2px solid var(--line)">`; }
      showToast('Фото загружено!');
    } else alert(res.error || 'Ошибка загрузки');
  } catch(e) { alert('Ошибка соединения'); }
}

function editStaff(id) {
  const s = adminStaffCache.find(x => x.id == id);
  if (!s) return;
  const html = `
    <div class="modal-overlay" id="edit-staff-modal" style="display:flex">
      <div class="modal-box" style="max-width:480px;width:95%;max-height:90vh;overflow-y:auto">
        <button class="modal-close" onclick="document.getElementById('edit-staff-modal').remove()">×</button>
        <h3 style="margin-bottom:1rem;color:var(--gold)">Редактировать сотрудника</h3>
        <div style="display:flex;flex-direction:column;gap:0.7rem">
          <input id="es-name" class="field" value="${escHtml(s.name)}" placeholder="ФИО *">
          <input id="es-pos" class="field" value="${escHtml(s.position||'')}" placeholder="Должность">
          <input id="es-phone" class="field" value="${escHtml(s.phone||'')}" placeholder="Телефон">
          <input id="es-rate" class="field" type="number" step="0.01" value="${s.rate_per_hour||''}" placeholder="Ставка BYN/ч">
          <textarea id="es-bio" class="field" rows="3" placeholder="Биография">${escHtml(s.bio||'')}</textarea>
          <label style="font-size:0.85rem;color:var(--text2)">Загрузить новое фото:
            <input type="file" accept="image/*" style="margin-top:0.3rem;display:block;width:100%" onchange="uploadStaffImgInEdit(this,${s.id})">
          </label>
          <input id="es-photo" class="field" value="${escHtml(s.photo_url||'')}" placeholder="Или URL фото">
          <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.9rem;color:var(--text2)">
            <input type="checkbox" id="es-active" ${s.active?'checked':''}> Активен
          </label>
          <button class="btn-gold" onclick="saveEditStaff(${s.id})">Сохранить</button>
        </div>
      </div>
    </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

async function uploadStaffImgInEdit(input, staffId) {
  if (!input.files[0]) return;
  const fd = new FormData();
  fd.append('image', input.files[0]);
  fd.append('type', 'staff');
  fd.append('id', staffId);
  try {
    const r = await fetch('api/upload_image.php', { method:'POST', credentials:'include', body: fd });
    const res = await r.json();
    if (res.success) {
      const photoField = document.getElementById('es-photo');
      if (photoField) photoField.value = res.url;
      showToast('Фото загружено! Нажмите «Сохранить».');
    } else alert(res.error || 'Ошибка загрузки');
  } catch(e) { alert('Ошибка соединения'); }
}

async function saveEditStaff(id) {
  const data = {
    id,
    name: document.getElementById('es-name').value.trim(),
    position: document.getElementById('es-pos').value.trim(),
    phone: document.getElementById('es-phone').value.trim(),
    rate_per_hour: document.getElementById('es-rate').value || null,
    bio: document.getElementById('es-bio').value.trim(),
    photo_url: document.getElementById('es-photo').value.trim(),
    active: document.getElementById('es-active').checked ? 1 : 0,
  };
  if (!data.name) { alert('Укажите ФИО'); return; }
  const res = await api('update_staff.php', data);
  if (res.success) {
    const m = document.getElementById('edit-staff-modal');
    if (m) m.remove();
    loadAdminStaff();
    showToast('Данные сотрудника обновлены!');
  } else alert(res.error || 'Ошибка');
}

async function adminAddStaff() {
  const name  = document.getElementById('ns-name').value.trim();
  const pos   = document.getElementById('ns-pos').value.trim();
  const phone = document.getElementById('ns-phone').value.trim();
  const rate  = document.getElementById('ns-rate').value;
  const bio   = document.getElementById('ns-bio').value.trim();
  const photo = document.getElementById('ns-photo').value.trim();
  if (!name) { alert('Укажите ФИО'); return; }
  const res = await api('add_staff.php', { name, position: pos, phone, rate_per_hour: rate, bio, photo_url: photo });
  if (res.success) {
    // загрузить фото файлом если есть
    const fileInput = document.getElementById('ns-file-photo');
    if (fileInput && fileInput.files[0]) {
      const fd = new FormData();
      fd.append('image', fileInput.files[0]);
      fd.append('type', 'staff');
      fd.append('id', res.id);
      try {
        const r2 = await fetch('api/upload_image.php', { method:'POST', credentials:'include', body: fd });
        await r2.json();
      } catch(e) {}
    }
    ['ns-name','ns-pos','ns-phone','ns-rate','ns-bio','ns-photo'].forEach(id => { const el = document.getElementById(id); if(el) el.value=''; });
    if (fileInput) fileInput.value = '';
    loadAdminStaff();
    showToast('Сотрудник добавлен!');
  } else alert(res.error || 'Ошибка');
}

async function deleteStaff(id, name) {
  if (!confirm(`Удалить сотрудника "${name}"?`)) return;
  const res = await api('delete_staff.php', { id });
  if (res.success) { loadAdminStaff(); showToast('Сотрудник удалён'); }
  else alert(res.error || 'Ошибка');
}

/* SUPPLIERS */
async function loadAdminSuppliers() {
  const res = await api('get_suppliers.php');
  const list = res.success && res.suppliers ? res.suppliers : [];
  document.getElementById('suppliers-table').innerHTML = `
    <table class="data-table">
      <thead><tr><th>Компания</th><th>Категория</th><th>Контакт</th><th>Телефон</th><th>Email</th></tr></thead>
      <tbody>${list.map(s => `<tr><td>${escHtml(s.name)}</td><td>${escHtml(s.category||'—')}</td><td>${escHtml(s.contact_person||'—')}</td><td>${escHtml(s.phone||'—')}</td><td>${escHtml(s.email||'—')}</td></tr>`).join('')}</tbody>
    </table>`;
}
async function adminAddSupplier() {
  const data = { name: document.getElementById('nsp-name').value.trim(), category: document.getElementById('nsp-cat').value.trim(), contact_person: document.getElementById('nsp-contact').value.trim(), phone: document.getElementById('nsp-phone').value.trim(), email: document.getElementById('nsp-email').value.trim() };
  if (!data.name) { alert('Укажите название'); return; }
  const res = await api('add_supplier.php', data);
  if (res.success) { loadAdminSuppliers(); ['nsp-name','nsp-cat','nsp-contact','nsp-phone','nsp-email'].forEach(id => document.getElementById(id).value = ''); showToast('Поставщик добавлен!'); }
  else alert(res.error || 'Ошибка');
}

/* STOCK */
async function loadAdminStock() {
  const res = await api('get_stock.php');
  const list = res.success && res.stock ? res.stock : [];
  document.getElementById('stock-table').innerHTML = `
    <table class="data-table">
      <thead><tr><th>Позиция</th><th>Количество</th><th>Единица</th><th>Мин. остаток</th><th>Статус</th></tr></thead>
      <tbody>${list.map(s => { const low = parseFloat(s.quantity) <= parseFloat(s.min_quantity||0); return `<tr><td>${escHtml(s.name)}</td><td style="${low?'color:#e89090':''}">${s.quantity}</td><td>${escHtml(s.unit||'—')}</td><td>${s.min_quantity||'—'}</td><td>${low?'<span class="badge badge-cancelled">Мало</span>':'<span class="badge badge-ready">ОК</span>'}</td></tr>`; }).join('')}</tbody>
    </table>`;
}
async function adminAddStock() {
  const data = { name: document.getElementById('nst-name').value.trim(), quantity: document.getElementById('nst-qty').value, unit: document.getElementById('nst-unit').value.trim(), min_quantity: document.getElementById('nst-min').value, supplier_id: document.getElementById('nst-sup').value || null };
  if (!data.name) { alert('Укажите название'); return; }
  const res = await api('add_stock.php', data);
  if (res.success) { loadAdminStock(); ['nst-name','nst-qty','nst-unit','nst-min','nst-sup'].forEach(id => document.getElementById(id).value = ''); showToast('Позиция добавлена!'); }
  else alert(res.error || 'Ошибка');
}

/* CLIENTS */
async function loadAdminClients() {
  const res = await api('get_clients.php');
  const list = res.success && res.clients ? res.clients : [];
  document.getElementById('clients-table').innerHTML = `
    <table class="data-table">
      <thead><tr><th>Имя</th><th>Email</th><th>Телефон</th><th>Адрес</th></tr></thead>
      <tbody>${list.map(c => `<tr><td>${escHtml(c.name)}</td><td>${escHtml(c.email)}</td><td>${escHtml(c.phone||'—')}</td><td>${escHtml(c.address||'—')}</td></tr>`).join('')}</tbody>
    </table>`;
}

/* USERS */
async function loadAdminUsers() {
  const res = await api('get_users.php');
  const list = res.success && res.users ? res.users : [];
  document.getElementById('users-table').innerHTML = `
    <table class="data-table">
      <thead><tr><th>Имя</th><th>Email</th><th>Телефон</th><th>Роль</th><th>Дата регистрации</th><th>Действия</th></tr></thead>
      <tbody>${list.map(u => `<tr>
        <td>${escHtml(u.name)}</td><td>${escHtml(u.email)}</td><td>${escHtml(u.phone||'—')}</td>
        <td><span class="badge ${u.role==='admin'?'badge-cooking':u.role==='cook'?'badge-ready':u.role==='driver'?'badge-delivering':'badge-new'}">${roleLabel(u.role)}</span></td>
        <td style="font-size:0.8rem;color:var(--text3)">${u.created_at ? u.created_at.slice(0,10) : '—'}</td>
        <td><button class="btn-outline-sm" style="border-color:rgba(200,80,80,0.4);color:#e89090" onclick="deleteUser(${u.id},'${u.name.replace(/'/g,"\\'")}')">🗑 Удалить</button></td>
      </tr>`).join('')}</tbody>
    </table>`;
}

async function deleteUser(id, name) {
  if (!confirm(`Удалить пользователя "${name}"? Все его заказы будут сохранены.`)) return;
  const res = await api('delete_user.php', { id });
  if (res.success) { loadAdminUsers(); showToast('Пользователь удалён'); }
  else alert(res.error || 'Ошибка');
}

/* TOAST */
function showToast(msg) {
  const t = document.createElement('div');
  t.textContent = msg;
  Object.assign(t.style, { position:'fixed', bottom:'2rem', right:'2rem', background:'var(--gold)', color:'#000', padding:'0.75rem 1.5rem', borderRadius:'4px', fontFamily:'Jost,sans-serif', fontSize:'0.9rem', zIndex:'9999', boxShadow:'0 4px 20px rgba(0,0,0,0.4)', transition:'opacity 0.4s' });
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity='0'; setTimeout(() => t.remove(), 400); }, 3000);
}
