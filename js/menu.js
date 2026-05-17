/* menu.js */
let allDishes = [];
let currentCat = 'all';

const DEMO = [
  {id:1,name:'Телятина по-милански',category:'Горячее',description:'Нежная телятина в панировке с каперсами, руколой и ломтиком лимона. Тонкий слой хрустящей корочки скрывает сочное мясо внутри.',price:'38.00',allergens:'Глютен, Яйца',ingredients:'Телятина, панировочные сухари, яйца, лимон, каперсы, рукола, оливковое масло',cooking_method:'Обжаривается на оливковом масле, подаётся немедленно.',image_url:''},
  {id:2,name:'Утиная грудка',category:'Горячее',description:'Грудка средней прожарки с вишнёвым соусом и трюфельным пюре. Кожа хрустящая, мясо розовое и нежное.',price:'52.00',allergens:'Лактоза',ingredients:'Утиная грудка, вишня, трюфельное масло, картофель, лук-шалот, красное вино',cooking_method:'Томится при низкой температуре, затем обжаривается до хрустящей корочки.',image_url:''},
  {id:3,name:'Лосось Гравлакс',category:'Закуски',description:'Скандинавская классика. Слабосолёный лосось с укропом, горчичным соусом Дижон и ломтиками ржаного хлеба.',price:'34.00',allergens:'Морепродукты, Глютен',ingredients:'Норвежский лосось, укроп, соль, сахар, горчица Дижон, ржаной хлеб',cooking_method:'Маринуется 24 часа в смеси соли, сахара и укропа.',image_url:''},
  {id:4,name:'Карпаччо из говядины',category:'Закуски',description:'Тончайшие слайсы сырой говяжьей вырезки с трюфельным маслом, пармезаном и листьями рукколы.',price:'28.00',allergens:'Лактоза',ingredients:'Говяжья вырезка, трюфельное масло, пармезан, рукола, каперсы, лимон',cooking_method:'Подаётся в сыром виде, нарезка делается вручную.',image_url:''},
  {id:5,name:'Фуа-гра с инжиром',category:'Закуски',description:'Гусиная фуа-гра на бриоши с конфитюром из инжира и бальзамической глазурью. Сливочный, глубокий вкус.',price:'58.00',allergens:'Глютен, Лактоза',ingredients:'Фуа-гра, бриошь, инжир, бальзамик, розмарин',cooking_method:'Обжаривается на сухой сковороде 30 секунд с каждой стороны.',image_url:''},
  {id:6,name:'Салат Нисуаз',category:'Салаты',description:'Классический французский салат с тунцом, перепелиными яйцами, помидорами черри, оливками Каламата и анчоусами.',price:'22.00',allergens:'Морепродукты, Яйца',ingredients:'Тунец, перепелиные яйца, томаты черри, оливки, анчоусы, стручковая фасоль, салат',cooking_method:'Все компоненты готовятся отдельно и собираются перед подачей.',image_url:''},
  {id:7,name:'Цезарь с лангустинами',category:'Салаты',description:'Романо, хрустящие гренки, пармезан, соус Цезарь и обжаренные лангустины. Классика в элитном исполнении.',price:'32.00',allergens:'Морепродукты, Глютен, Лактоза',ingredients:'Романо, лангустины, пармезан, гренки, соус цезарь, лимон',cooking_method:'Лангустины обжариваются на сливочном масле с чесноком.',image_url:''},
  {id:8,name:'Крем-суп из трюфелей',category:'Супы',description:'Насыщенный крем-суп из лесных грибов с трюфельным маслом, взбитыми сливками и чипсами из пармезана.',price:'26.00',allergens:'Лактоза',ingredients:'Белые грибы, трюфельное масло, сливки, пармезан, тимьян',cooking_method:'Варится 40 минут, затем пробивается блендером до гладкой текстуры.',image_url:''},
  {id:9,name:'Консоме двойного бульона',category:'Супы',description:'Абсолютно прозрачный говяжий бульон с куриными кнелями, зеленью и золотым оттенком.',price:'20.00',allergens:'',ingredients:'Говядина, курица, морковь, сельдерей, лук, зелень',cooking_method:'Варится 6 часов, затем осветляется яичным белком.',image_url:''},
  {id:10,name:'Шоколадный фондан',category:'Десерты',description:'Тёмный шоколад 72%, жидкая шоколадная начинка, шарик ванильного мороженого и посыпка морской соли.',price:'18.00',allergens:'Глютен, Лактоза, Яйца',ingredients:'Шоколад 72%, масло, сахар, яйца, мука, ваниль',cooking_method:'Выпекается 8 минут при 200°C. Сердцевина должна оставаться жидкой.',image_url:''},
  {id:11,name:'Крем-брюле с ванилью',category:'Десерты',description:'Классический французский десерт с ванилью Бурбон, карамельной корочкой и свежими ягодами.',price:'15.00',allergens:'Лактоза, Яйца',ingredients:'Сливки, яичные желтки, сахар, стручок ванили Бурбон',cooking_method:'Запекается на водяной бане, охлаждается 4 часа. Карамелизируется горелкой.',image_url:''},
  {id:12,name:'Имбирный лимонад',category:'Напитки',description:'Свежий имбирь, лимон, мёд, мята и газированная вода. Освежающий и тонизирующий авторский напиток.',price:'8.00',allergens:'',ingredients:'Имбирь, лимон, мёд, мята, газированная вода',image_url:''},
  {id:13,name:'Горячий шоколад Valrhona',category:'Напитки',description:'Горячий шоколад из бельгийского какао Valrhona с трюфельной пеной и щепоткой морской соли.',price:'10.00',allergens:'Лактоза',ingredients:'Шоколад Valrhona, молоко, сливки, соль',image_url:''},
  {id:14,name:'Куриные тендеры для детей',category:'Детское',description:'Запечённые куриные тендеры без острого, с картофельным пюре и соусом из помидоров. Любимое детское блюдо.',price:'16.00',allergens:'Глютен',ingredients:'Куриное филе, панировка, картофель, помидоры',image_url:''},
  {id:15,name:'Детские блинчики',category:'Детское',description:'Тонкие блинчики с клубничным джемом, взбитыми сливками и свежими ягодами.',price:'12.00',allergens:'Глютен, Лактоза, Яйца',ingredients:'Мука, молоко, яйца, клубника, сливки',image_url:''},
  {id:16,name:'Ризотто с грибами',category:'Вегетарианское',description:'Кремовое ризотто с лесными грибами, трюфельным маслом, пармезаном и свежим тимьяном.',price:'24.00',allergens:'Лактоза',ingredients:'Рис арборио, белые грибы, трюфельное масло, пармезан, белое вино',cooking_method:'Готовится 20 минут с постепенным добавлением бульона.',image_url:''},
  {id:17,name:'Овощная лазанья',category:'Вегетарианское',description:'Слои пасты с баклажаном, цуккини, томатами, соусом бешамель и расплавленным пармезаном.',price:'22.00',allergens:'Глютен, Лактоза',ingredients:'Листы лазаньи, баклажан, цуккини, томаты, бешамель, пармезан',image_url:''},
];

function categoryEmoji(cat) {
  const map = {};
  return '';
}

async function loadMenu() {
  const res = await api('get_dishes.php');
  allDishes = (res.success && res.dishes && res.dishes.length) ? res.dishes : DEMO;
  buildCategories();
  renderMenu();
}

function buildCategories() {
  const cats = ['all', ...new Set(allDishes.map(d => d.category))];
  const tabs = document.getElementById('filter-tabs');
  tabs.innerHTML = cats.map(c => `
    <button class="filter-tab${c === currentCat ? ' active' : ''}" data-cat="${c}" onclick="setCategory(this)">
      ${c === 'all' ? 'Все' : c}
    </button>`).join('');
}

function setCategory(btn) {
  document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentCat = btn.dataset.cat;
  filterMenu();
}

function filterMenu() {
  const q = (document.getElementById('search-input')?.value || '').toLowerCase();
  const filtered = allDishes.filter(d => {
    const matchCat = currentCat === 'all' || d.category === currentCat;
    const matchQ = !q || d.name.toLowerCase().includes(q) || (d.description || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });
  renderDishes(filtered);
}

function renderMenu() { filterMenu(); }

function renderDishes(dishes) {
  const grid = document.getElementById('menu-grid');
  if (!dishes.length) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:4rem;color:var(--text3);font-style:italic">Блюда не найдены</div>';
    return;
  }
  grid.innerHTML = dishes.map(d => {
    const qty = cart[d.id] ? cart[d.id].qty : 0;
    return `
    <div class="menu-card fade-in" onclick="openDishDetail(${d.id})">
      ${qty > 0 ? `<div class="qty-badge">${qty}</div>` : ''}
      ${imgOrPlaceholder(d.image_url, categoryEmoji(d.category), 190)}
      <div class="card-body">
        <div class="card-cat">${d.category}</div>
        <div class="card-name">${d.name}</div>
        <div class="card-desc">${d.description || ''}</div>
        ${d.allergens ? `<div class="card-allergens" style="margin-bottom:0.8rem">${d.allergens.split(',').map(a=>`<span class="allergen-pill">${a.trim()}</span>`).join('')}</div>` : ''}
        <div class="card-footer">
          <div class="card-price">${parseFloat(d.price).toFixed(2)} BYN</div>
          <div class="card-actions" onclick="event.stopPropagation()">
            ${qty > 0
              ? `<div class="qty-ctrl">
                   <button class="qty-btn" onclick="changeQtyMenu(${d.id},-1)">−</button>
                   <span class="qty-num">${qty}</span>
                   <button class="qty-btn" onclick="changeQtyMenu(${d.id},1)">+</button>
                 </div>`
              : `<button class="btn-add-cart" onclick="addFromMenu(${d.id},'${d.name.replace(/'/g,"\\'")}',${d.price})">+ В заказ</button>`
            }
          </div>
        </div>
      </div>
    </div>`;
  }).join('');
  initFadeIn();
}

function refreshMenuCards() { filterMenu(); }

function addFromMenu(id, name, price) {
  if (!currentUser) { openModal('auth-modal'); return; }
  addToCart(id, name, price);
  filterMenu();
}

function changeQtyMenu(id, delta) {
  if (!cart[id]) return;
  setCartQty(id, cart[id].qty + delta);
  filterMenu();
}

function openDishDetail(id) {
  const d = allDishes.find(x => String(x.id) === String(id));
  if (!d) return;
  const qty = cart[d.id] ? cart[d.id].qty : 0;
  const content = document.getElementById('dish-modal-content');
  content.innerHTML = `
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
        <div style="display:flex;gap:0.8rem;align-items:center">
          ${qty > 0
            ? `<div class="qty-ctrl">
                 <button class="qty-btn" onclick="changeQtyMenu(${d.id},-1);openDishDetail(${d.id})">−</button>
                 <span class="qty-num">${qty}</span>
                 <button class="qty-btn" onclick="changeQtyMenu(${d.id},1);openDishDetail(${d.id})">+</button>
               </div>
               <a href="order.html" class="btn-gold">Оформить заказ</a>`
            : `<button class="btn-gold" onclick="addFromMenu(${d.id},'${d.name.replace(/'/g,"\\'")}',${d.price});closeModal('dish-modal')">Добавить в заказ</button>`
          }
        </div>
      </div>
    </div>`;
  openModal('dish-modal');
}

document.addEventListener('DOMContentLoaded', loadMenu);
