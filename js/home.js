/* home.js */
async function loadHomeDishes() {
  const res = await api('get_dishes.php');
  const dishes = (res.success && res.dishes) ? res.dishes : DEMO_DISHES;
  const grid = document.getElementById('home-dishes-grid');
  if (!grid) return;
  const show = dishes.slice(0, 3);
  grid.innerHTML = show.map(d => `
    <div class="preview-card fade-in" onclick="openDishModal(${JSON.stringify(d).replace(/"/g,'&quot;')})">
      ${imgOrPlaceholder(d.image_url, categoryEmoji(d.category), 200)}
      <div class="card-body">
        <div class="card-cat">${d.category}</div>
        <div class="card-name">${d.name}</div>
        <div class="card-desc">${d.description || ''}</div>
        <div class="card-footer">
          <div class="card-price">${parseFloat(d.price).toFixed(2)} BYN</div>
        </div>
        ${d.allergens ? `<div class="card-allergens" style="margin-top:0.6rem">${d.allergens.split(',').map(a=>`<span class="allergen-pill">${a.trim()}</span>`).join('')}</div>` : ''}
      </div>
    </div>`).join('');
  initFadeIn();
}

async function loadHomeStaff() {
  const res = await api('get_staff.php');
  const staff = (res.success && res.staff) ? res.staff : DEMO_STAFF;
  const grid = document.getElementById('home-staff-grid');
  if (!grid) return;
  const show = staff.slice(0, 3);
  grid.innerHTML = show.map(s => `
    <div class="staff-card fade-in">
      ${s.photo_url ? `<img class="staff-photo" src="${s.photo_url}" alt="${s.name}" onerror="this.outerHTML='<div class=\\'staff-photo-placeholder\\'></div>'" loading="lazy">` : `<div class="staff-photo-placeholder"></div>`}
      <div class="staff-body">
        <div class="staff-position">${s.position}</div>
        <div class="staff-name">${s.name}</div>
        <div class="staff-bio">${s.bio || ''}</div>
      </div>
    </div>`).join('');
  initFadeIn();
}

function openDishModal(d) {
  const c = document.getElementById('dish-modal-content');
  if (!c) return;
  c.innerHTML = `
    ${imgOrPlaceholder(d.image_url, categoryEmoji(d.category), 280)}
    <div class="dish-detail-body">
      <div class="dish-detail-cat">${d.category}</div>
      <div class="dish-detail-name">${d.name}</div>
      <div class="dish-detail-desc">${d.description || ''}</div>
      ${d.ingredients ? `<div class="dish-detail-section"><h4>Состав</h4><p>${d.ingredients}</p></div>` : ''}
      ${d.allergens ? `<div class="dish-detail-section"><h4>Аллергены</h4><p>${d.allergens}</p></div>` : ''}
      ${d.cooking_method ? `<div class="dish-detail-section"><h4>Способ приготовления</h4><p>${d.cooking_method}</p></div>` : ''}
      <div class="dish-detail-footer">
        <div class="dish-detail-price">${parseFloat(d.price).toFixed(2)} BYN</div>
        <button class="btn-gold" onclick="handleAddToCart(${d.id},'${d.name.replace(/'/g,"\\'")}',${d.price});closeModal('dish-modal')">Добавить в заказ</button>
      </div>
    </div>`;
  openModal('dish-modal');
}

function handleAddToCart(id, name, price) {
  if (!currentUser) { openModal('auth-modal'); return; }
  addToCart(id, name, price);
  window.location.href = 'order.html';
}

function categoryEmoji(cat) {
  const map = { 'Горячее':'','Закуски':'','Салаты':'','Супы':'','Десерты':'','Напитки':'','Детское':'','Вегетарианское':'' };
  return map[cat] || '';
}

document.addEventListener('DOMContentLoaded', () => {
  loadHomeDishes();
  loadHomeStaff();
});

const DEMO_DISHES = [
  {id:1,name:'Телятина по-милански',category:'Горячее',description:'Нежная телятина в панировке с каперсами, руколой и ломтиком лимона. Подаётся с трюфельным картофельным пюре.',price:'38.00',allergens:'Глютен, Яйца',ingredients:'Телятина, панировочные сухари, яйца, лимон, каперсы, рукола',image_url:''},
  {id:2,name:'Утиная грудка',category:'Горячее',description:'Утиная грудка средней прожарки с вишнёвым соусом. Подаётся с трюфельным пюре и карамелизованными луком-шалот.',price:'52.00',allergens:'Лактоза',ingredients:'Утиная грудка, вишня, трюфельное масло, картофель',image_url:''},
  {id:3,name:'Лосось Гравлакс',category:'Закуски',description:'Слабосолёный лосось скандинавского приготовления с укропом, горчичным соусом и крейкерами из ржаного хлеба.',price:'34.00',allergens:'Морепродукты, Глютен',ingredients:'Лосось, укроп, соль, сахар, горчица',image_url:''},
];
const DEMO_STAFF = [
  {id:1,name:'Александр Морозов',position:'Шеф-повар',bio:'20 лет опыта в ресторанной кухне. Стажировался во Франции и Италии.',photo_url:''},
  {id:2,name:'Мария Ковалёва',position:'Су-шеф',bio:'Специалист по европейской и азиатской кухне. Победитель кулинарных конкурсов.',photo_url:''},
  {id:3,name:'Дмитрий Соколов',position:'Сомелье',bio:'Сертифицированный сомелье с коллекцией более 500 вин.',photo_url:''},
];
