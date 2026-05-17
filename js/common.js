/* common.js — авторизация через PHP-сессии, корзина, утилиты */

const API = 'api/';

/* ── STATE ── */
let currentUser = null;
let cart = JSON.parse(localStorage.getItem('cart') || '{}');
let _sessionChecked = false;
let _sessionCallbacks = [];

/* ── API ── */
async function api(endpoint, data = null) {
  try {
    const r = await fetch(API + endpoint, {
      method: data !== null ? 'POST' : 'GET',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: data !== null ? JSON.stringify(data) : undefined
    });
    if (!r.ok) {
      const txt = await r.text();
      try { return JSON.parse(txt); } catch(e) { return { success: false, error: 'Ошибка сервера: ' + r.status }; }
    }
    return await r.json();
  } catch (e) { return { success: false, error: 'Ошибка соединения' }; }
}

/* ── CART ── */
function saveCart() { localStorage.setItem('cart', JSON.stringify(cart)); }
function addToCart(dishId, dishName, price, qty = 1) {
  if (!cart[dishId]) cart[dishId] = { name: dishName, price: parseFloat(price), qty: 0 };
  cart[dishId].qty += qty;
  if (cart[dishId].qty <= 0) delete cart[dishId];
  saveCart(); updateCartUI();
}
function setCartQty(dishId, qty) {
  if (!cart[dishId]) return;
  cart[dishId].qty = qty;
  if (cart[dishId].qty <= 0) delete cart[dishId];
  saveCart(); updateCartUI();
}
function cartTotal() { return Object.values(cart).reduce((s, i) => s + i.price * i.qty, 0); }
function cartCount() { return Object.values(cart).reduce((s, i) => s + i.qty, 0); }
function updateCartUI() {
  const badge = document.getElementById('cart-badge');
  if (badge) { const c = cartCount(); badge.textContent = c; badge.style.display = c > 0 ? 'flex' : 'none'; }
  if (typeof renderOrderSidebar === 'function') renderOrderSidebar();
  if (typeof refreshMenuCards === 'function') refreshMenuCards();
}

/* ── AUTH ── */
function setUser(u) {
  currentUser = u;
  applyUserToNav();
}

async function logout() {
  await api('logout.php', {});
  currentUser = null;
  applyUserToNav();
  window.location.href = 'index.html';
}

function applyUserToNav() {
  const authBtn = document.getElementById('nav-auth-btn');
  const userBlock = document.getElementById('nav-user-block');
  const usernameEl = document.getElementById('nav-username');
  if (!authBtn) return;
  if (currentUser) {
    authBtn.style.display = 'none';
    userBlock.style.display = 'flex';
    if (usernameEl) usernameEl.textContent = currentUser.name;
    const al = document.getElementById('nav-admin-link');
    if (al) al.style.display = currentUser.role === 'admin' ? 'inline' : 'none';
  } else {
    authBtn.style.display = 'inline-block';
    userBlock.style.display = 'none';
  }
}

/* Возвращает Promise, который резолвится после проверки сессии */
function restoreSession() {
  return api('check_session.php').then(res => {
    if (res.success && res.user) {
      setUser(res.user);
    } else {
      currentUser = null;
      applyUserToNav();
    }
    _sessionChecked = true;
    _sessionCallbacks.forEach(fn => fn(currentUser));
    _sessionCallbacks = [];
  });
}

/* Гарантирует выполнение callback после проверки сессии */
function afterSession(fn) {
  if (_sessionChecked) { fn(currentUser); }
  else { _sessionCallbacks.push(fn); }
}

/* ── MODALS ── */
function openModal(id) { const m = document.getElementById(id); if (m) m.style.display = 'flex'; }
function closeModal(id) { const m = document.getElementById(id); if (m) m.style.display = 'none'; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal-overlay').forEach(m => m.style.display = 'none'); });
document.addEventListener('click', e => { if (e.target.classList.contains('modal-overlay')) e.target.style.display = 'none'; });

/* ── AUTH TABS ── */
function switchTab(btn, tabId) {
  document.querySelectorAll('.modal-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  ['tab-login','tab-reg'].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = id === tabId ? 'flex' : 'none'; });
  setAuthMsg('');
}
let selectedRole = 'client';
function selectRole(el) { document.querySelectorAll('.role-opt').forEach(o => o.classList.remove('active')); el.classList.add('active'); selectedRole = el.dataset.role; }
function setAuthMsg(msg, ok = false) { const el = document.getElementById('auth-msg'); if (el) { el.textContent = msg; el.style.color = ok ? '#90c890' : '#e89090'; } }

async function doLogin() {
  const email = (document.getElementById('l-email')?.value || '').trim();
  const pass = document.getElementById('l-pass')?.value || '';
  if (!email || !pass) { setAuthMsg('Введите email и пароль'); return; }
  const btn = document.querySelector('#tab-login .btn-gold');
  if (btn) { btn.disabled = true; btn.textContent = 'Вход...'; }
  const res = await api('login.php', { email, password: pass });
  if (btn) { btn.disabled = false; btn.textContent = 'Войти'; }
  if (res.success) {
    setUser(res.user);
    closeModal('auth-modal');
    redirectAfterAuth();
  } else {
    setAuthMsg(res.error || 'Неверный email или пароль');
  }
}

async function doRegister() {
  const name = (document.getElementById('r-name')?.value || '').trim();
  const last = (document.getElementById('r-last')?.value || '').trim();
  const phone = (document.getElementById('r-phone')?.value || '').trim();
  const email = (document.getElementById('r-email')?.value || '').trim();
  const pass = document.getElementById('r-pass')?.value || '';
  if (!name || !email || !pass) { setAuthMsg('Заполните обязательные поля (*)'); return; }
  if (pass.length < 6) { setAuthMsg('Пароль минимум 6 символов'); return; }
  const btn = document.querySelector('#tab-reg .btn-gold');
  if (btn) { btn.disabled = true; btn.textContent = 'Регистрация...'; }
  const res = await api('register.php', { name: name + (last ? ' ' + last : ''), phone, email, password: pass, role: selectedRole });
  if (btn) { btn.disabled = false; btn.textContent = 'Зарегистрироваться'; }
  if (res.success) {
    setUser(res.user);
    closeModal('auth-modal');
    setAuthMsg('Добро пожаловать!', true);
    redirectAfterAuth();
  } else {
    setAuthMsg(res.error || 'Ошибка регистрации');
  }
}

function redirectAfterAuth() {
  if (!currentUser) return;
  if (currentUser.role === 'admin') { window.location.href = 'admin.html'; return; }
  window.location.href = 'cabinet.html';
}

/* ── NAV BURGER ── */
function toggleMenu() { document.getElementById('nav-links')?.classList.toggle('open'); }

/* ── NAV SCROLL ── */
window.addEventListener('scroll', () => { const nav = document.getElementById('nav'); if (nav) nav.classList.toggle('scrolled', window.scrollY > 40); });

/* ── FADE IN ── */
function initFadeIn() {
  const els = document.querySelectorAll('.fade-in');
  const obs = new IntersectionObserver(entries => { entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } }); }, { threshold: 0.12 });
  els.forEach(el => obs.observe(el));
}

/* ── HELPERS ── */
function statusBadge(s) {
  const map = { new:'Новый', cooking:'Готовится', ready:'Готово', delivering:'В пути', done:'Выполнен', cancelled:'Отменён' };
  return `<span class="badge badge-${s}">${map[s] || s}</span>`;
}
function roleLabel(r) { return { admin:'Администратор', client:'Клиент', cook:'Повар', driver:'Водитель' }[r] || r; }
function imgOrPlaceholder(url, emoji = '', h = 190) {
  if (url && url.trim()) return `<img class="card-img" src="${url}" alt="" style="height:${h}px" onerror="this.outerHTML='<div class=\\'card-img-placeholder\\' style=\\'height:${h}px\\'>${emoji}</div>'" loading="lazy">`;
  return `<div class="card-img-placeholder" style="height:${h}px">${emoji}</div>`;
}
function escHtml(s) { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }

/* INIT */
document.addEventListener('DOMContentLoaded', () => {
  restoreSession().then(() => { initFadeIn(); });
});
