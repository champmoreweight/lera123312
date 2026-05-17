/* staff.js */
const DEMO_STAFF = [
  {id:1,name:'Александр Морозов',position:'Шеф-повар',bio:'20 лет опыта в ресторанной кухне Беларуси, России и Франции. Специализация — классическая французская и европейская кухня. Стажировался в мишленовских ресторанах Парижа.',photo_url:'',rate_per_hour:25,phone:'+375 29 100-00-01'},
  {id:2,name:'Мария Ковалёва',position:'Су-шеф',bio:'Специалист по европейской и азиатской кухне. Победитель Belarus Culinary Cup 2023. Автор авторского меню десертов.',photo_url:'',rate_per_hour:18,phone:'+375 29 100-00-02'},
  {id:3,name:'Дмитрий Соколов',position:'Сомелье',bio:'Сертифицированный сомелье WSET Level 3. Коллекция более 500 вин из 20 стран. Подберёт идеальное вино к вашему меню.',photo_url:'',rate_per_hour:20,phone:'+375 29 100-00-03'},
  {id:4,name:'Ольга Петрова',position:'Официант',bio:'5 лет опыта обслуживания VIP-мероприятий. Знание этикета и протокола. Свободный английский и польский.',photo_url:'',rate_per_hour:12,phone:'+375 29 100-00-04'},
  {id:5,name:'Николай Ведущий',position:'Ведущий мероприятий',bio:'Провёл более 200 корпоративных и свадебных мероприятий. Харизматичный, пунктуальный, профессиональный.',photo_url:'',rate_per_hour:40,phone:'+375 29 100-00-05'},
  {id:6,name:'Сергей Быков',position:'Водитель-курьер',bio:'Аккуратная доставка горячих блюд по всему Минску. Собственный термоавтомобиль. 8 лет за рулём.',photo_url:'',rate_per_hour:10,phone:'+375 29 100-00-06'},
];

let allStaff = [];
let currentPos = 'all';

function posEmoji(pos) {
  return '';
}

async function loadStaff() {
  const res = await api('get_staff.php');
  allStaff = (res.success && res.staff && res.staff.length) ? res.staff : DEMO_STAFF;
  buildPosTabs();
  renderStaff();
}

function buildPosTabs() {
  const positions = ['all', ...new Set(allStaff.map(s => s.position))];
  document.getElementById('pos-tabs').innerHTML = positions.map(p =>
    `<button class="filter-tab${p === currentPos ? ' active' : ''}" data-pos="${p}" onclick="filterStaff(this)">${p === 'all' ? 'Все' : p}</button>`
  ).join('');
}

function filterStaff(btn) {
  document.querySelectorAll('#pos-tabs .filter-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentPos = btn.dataset.pos;
  renderStaff();
}

function renderStaff() {
  const filtered = currentPos === 'all' ? allStaff : allStaff.filter(s => s.position === currentPos);
  const grid = document.getElementById('staff-grid');
  grid.innerHTML = filtered.map(s => `
    <div class="staff-card fade-in" onclick="openStaffModal(${s.id})" style="cursor:pointer">
      ${s.photo_url
        ? `<img class="staff-photo" src="${s.photo_url}" alt="${s.name}" onerror="this.outerHTML='<div class=\\'staff-photo-placeholder\\'>${posEmoji(s.position)}</div>'" loading="lazy">`
        : `<div class="staff-photo-placeholder">${posEmoji(s.position)}</div>`}
      <div class="staff-body">
        <div class="staff-position">${s.position}</div>
        <div class="staff-name">${s.name}</div>
        <div class="staff-bio">${(s.bio || '').slice(0, 90)}${(s.bio || '').length > 90 ? '...' : ''}</div>
        <div style="margin-top:0.8rem"><button class="btn-outline-gold" style="font-size:0.72rem;padding:0.35rem 1rem">Подробнее</button></div>
      </div>
    </div>`).join('');
  initFadeIn();
}

function openStaffModal(id) {
  const s = allStaff.find(x => String(x.id) === String(id));
  if (!s) return;
  document.getElementById('staff-modal-content').innerHTML = `
    <div style="position:relative">
      ${s.photo_url
        ? `<img style="width:100%;height:260px;object-fit:cover;object-position:top" src="${s.photo_url}" onerror="this.outerHTML='<div style=\\'height:200px;background:var(--bg3);display:flex;align-items:center;justify-content:center;font-size:5rem\\'>${posEmoji(s.position)}</div>'">`
        : `<div style="height:200px;background:var(--bg3);display:flex;align-items:center;justify-content:center;font-size:5rem">${posEmoji(s.position)}</div>`}
    </div>
    <div style="padding:1.8rem 2rem">
      <div class="staff-position">${s.position}</div>
      <div class="staff-name" style="font-size:1.6rem;margin-bottom:1rem">${s.name}</div>
      <div class="gold-rule" style="margin:0 0 1rem"></div>
      <p style="color:var(--text2);font-style:italic;line-height:1.75;margin-bottom:1.2rem">${s.bio || ''}</p>
      ${s.phone ? `<p style="font-size:0.85rem;color:var(--text3)"> ${s.phone}</p>` : ''}
      ${s.rate_per_hour ? `<p style="font-size:0.85rem;color:var(--text3);margin-top:0.3rem"> Ставка: ${s.rate_per_hour} BYN/час</p>` : ''}
    </div>`;
  openModal('staff-modal');
}

document.addEventListener('DOMContentLoaded', loadStaff);
