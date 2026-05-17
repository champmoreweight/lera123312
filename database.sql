-- ============================================================
--  MAISON ÉLITE — database.sql v3.0
--  Могилёв, 2026
--  MySQL 5.7+ / MariaDB
-- ============================================================
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `catering_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `catering_db`;

-- USERS
CREATE TABLE IF NOT EXISTS `users` (
  `id`            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name`          VARCHAR(150) NOT NULL,
  `email`         VARCHAR(150) NOT NULL UNIQUE,
  `phone`         VARCHAR(30) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role`          ENUM('admin','client','cook','driver') NOT NULL DEFAULT 'client',
  `created_at`    DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CLIENTS
CREATE TABLE IF NOT EXISTS `clients` (
  `id`      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL UNIQUE,
  `address` VARCHAR(300) DEFAULT NULL,
  `notes`   TEXT DEFAULT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- DISHES (расширенная)
CREATE TABLE IF NOT EXISTS `dishes` (
  `id`             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name`           VARCHAR(200) NOT NULL,
  `category`       VARCHAR(80) NOT NULL,
  `price`          DECIMAL(10,2) NOT NULL,
  `description`    TEXT DEFAULT NULL,
  `ingredients`    TEXT DEFAULT NULL,
  `allergens`      VARCHAR(300) DEFAULT NULL,
  `cooking_method` TEXT DEFAULT NULL,
  `image_url`      VARCHAR(500) DEFAULT NULL,
  `active`         TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order`     SMALLINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ORDERS (расширенная)
CREATE TABLE IF NOT EXISTS `orders` (
  `id`               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `client_id`        INT UNSIGNED DEFAULT NULL,
  `client_name`      VARCHAR(150) DEFAULT NULL,
  `phone`            VARCHAR(30) DEFAULT NULL,
  `email`            VARCHAR(150) DEFAULT NULL,
  `date`             DATETIME DEFAULT CURRENT_TIMESTAMP,
  `event_date`       DATE DEFAULT NULL,
  `event_time`       TIME DEFAULT NULL,
  `event_type`       VARCHAR(100) DEFAULT NULL,
  `guests_count`     SMALLINT DEFAULT 0,
  `delivery_address` VARCHAR(300) NOT NULL,
  `delivery_needed`  TINYINT(1) NOT NULL DEFAULT 0,
  `driver_id`        INT UNSIGNED DEFAULT NULL,
  `total`            DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `status`           ENUM('new','cooking','ready','delivering','done','cancelled') NOT NULL DEFAULT 'new',
  `payment_method`   ENUM('cash','card','transfer') NOT NULL DEFAULT 'cash',
  `card_last4`       VARCHAR(4) DEFAULT NULL,
  `staff_cooks`      TINYINT UNSIGNED DEFAULT 1,
  `staff_waiters`    TINYINT UNSIGNED DEFAULT 2,
  `staff_hosts`      TINYINT UNSIGNED DEFAULT 0,
  `staff_sommeliers` TINYINT UNSIGNED DEFAULT 0,
  `allergies`        VARCHAR(200) DEFAULT NULL,
  `special_requests` TEXT DEFAULT NULL,
  FOREIGN KEY (`client_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ORDER ITEMS
CREATE TABLE IF NOT EXISTS `order_items` (
  `id`            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id`      INT UNSIGNED NOT NULL,
  `dish_id`       INT UNSIGNED NOT NULL,
  `quantity`      SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `price_at_time` DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`dish_id`) REFERENCES `dishes`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- STAFF (расширенная с фото и биографией)
CREATE TABLE IF NOT EXISTS `staff` (
  `id`            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name`          VARCHAR(150) NOT NULL,
  `position`      VARCHAR(100) DEFAULT NULL,
  `bio`           TEXT DEFAULT NULL,
  `phone`         VARCHAR(30) DEFAULT NULL,
  `rate_per_hour` DECIMAL(8,2) DEFAULT NULL,
  `photo_url`     VARCHAR(500) DEFAULT NULL,
  `active`        TINYINT(1) DEFAULT 1,
  `sort_order`    SMALLINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SUPPLIERS
CREATE TABLE IF NOT EXISTS `suppliers` (
  `id`             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name`           VARCHAR(150) NOT NULL,
  `contact_person` VARCHAR(100) DEFAULT NULL,
  `phone`          VARCHAR(30) DEFAULT NULL,
  `email`          VARCHAR(150) DEFAULT NULL,
  `category`       VARCHAR(100) DEFAULT NULL,
  `notes`          TEXT DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- STOCK
CREATE TABLE IF NOT EXISTS `stock` (
  `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name`        VARCHAR(150) NOT NULL,
  `quantity`    DECIMAL(10,3) NOT NULL DEFAULT 0,
  `unit`        VARCHAR(20) DEFAULT 'кг',
  `min_quantity` DECIMAL(10,3) DEFAULT 0,
  `supplier_id` INT UNSIGNED DEFAULT NULL,
  `updated_at`  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- ТЕСТОВЫЕ ДАННЫЕ
-- ============================================================

-- Пользователи (пароль для всех: password)
INSERT INTO `users` (`name`,`email`,`phone`,`password_hash`,`role`) VALUES
('Администратор',   'admin@maison.by',   '+375291000001', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('Александр Морозов','cook@maison.by',   '+375291000002', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'cook'),
('Сергей Быков',    'driver@maison.by',  '+375291000003', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'driver'),
('Мария Клиент',    'client@maison.by',  '+375291000004', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'client'),
('Ирина Петрова',   'irina@example.by',  '+375291000005', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'client');

INSERT INTO `clients` (`user_id`,`address`) VALUES
(4, 'Могилёв, пр. Мира, 50, кв.10'),
(5, 'Могилёв, ул. Ленина, 12, кв.5');

-- Персонал
INSERT INTO `staff` (`name`,`position`,`bio`,`phone`,`rate_per_hour`,`photo_url`,`sort_order`) VALUES
('Александр Морозов','Шеф-повар','20 лет опыта. Стажировался в мишленовских ресторанах Парижа и Рима. Специализация — классическая европейская кухня.','+375291100001',25.00,'images/staff/staff_1.webp',1),
('Мария Ковалёва','Су-шеф','Победитель Belarus Culinary Cup 2023. Специалист по европейской и азиатской кухне. Автор авторского десертного меню.','+375291100002',18.00,'images/staff/staff_2.webp',2),
('Дмитрий Соколов','Сомелье','WSET Level 3. Коллекция более 500 вин из 20 стран. Подберёт идеальный напиток к любому блюду и мероприятию.','+375291100003',20.00,'images/staff/staff_3.webp',3),
('Ольга Петрова','Официант','5 лет опыта обслуживания VIP-мероприятий. Знание международного этикета. Английский и польский — свободно.','+375291100004',12.00,'images/staff/staff_4.webp',4),
('Николай Ведущий','Ведущий мероприятий','Провёл более 200 корпоративных и свадебных мероприятий. Харизматичный, пунктуальный, всегда в центре внимания.','+375291100005',40.00,'images/staff/staff_5.webp',5),
('Сергей Быков','Водитель-курьер','Аккуратная доставка горячих блюд по всему Могилёву и области. Термо-автомобиль. Знание города на отлично.','+375291100006',10.00,'images/staff/staff_6.jpg',6),
('Анна Шоколатье','Кондитер','Специалист по французским десертам. Мастер шоколадных изделий ручной работы. Обучалась в École Lenôtre, Париж.','+375291100007',22.00,'images/staff/staff_7.jpg',7);

-- Блюда
INSERT INTO `dishes` (`name`,`category`,`price`,`description`,`ingredients`,`allergens`,`cooking_method`,`image_url`,`sort_order`) VALUES
-- Горячее
('Телятина по-милански','Горячее',38.00,
 'Нежная телятина в хрустящей панировке с каперсами, руколой и ломтиком лимона. Классика итальянской кухни в исполнении нашего шефа.',
 'Телятина, панировочные сухари, яйца, лимон, каперсы, рукола, оливковое масло Extra Virgin',
 'Глютен, Яйца','Отбивается до толщины 5 мм, панируется в двойной панировке, обжаривается на оливковом масле до золотистой корочки.',
 'images/dishes/dish_1.jpg',1),

('Утиная грудка с вишнёвым соусом','Горячее',52.00,
 'Утиная грудка средней прожарки. Кожа хрустящая, мясо розовое и нежное. Вишнёвый соус с нотками красного вина и трюфельное пюре.',
 'Утиная грудка, вишня, красное вино, трюфельное масло, картофель, лук-шалот, тимьян',
 'Лактоза','Sous-vide 2 часа при 58°C, затем обжарка кожи на сухой сковороде до хруста.',
 'images/dishes/dish_2.jpg',2),

('Рибай на кости','Горячее',78.00,
 'Стейк рибай на кости весом 450г, прожарка Medium. Подаётся с соусом Беарнез, запечёнными томатами и картофелем Шато.',
 'Говяжий рибай, масло, чеснок, розмарин, томаты, картофель, яичные желтки, эстрагон',
 'Лактоза, Яйца','Выдерживается при комнатной температуре 1 час, запекается в духовке, затем обжигается горелкой.',
 '',3),

('Лосось гриль с соусом муслин','Горячее',44.00,
 'Норвежский лосось на гриле с шафрановым соусом муслин, спаржей и икрой тобико.',
 'Лосось, сливки, шафран, спаржа, тобико, лимон, укроп',
 'Морепродукты, Лактоза','Маринуется 30 минут в лимоне и укропе, готовится на гриле 4 минуты с каждой стороны.',
 '',4),

-- Закуски
('Карпаччо из говядины','Закуски',28.00,
 'Тончайшие слайсы говяжьей вырезки с трюфельным маслом, пармезаном, листьями рукколы и бальзамической глазурью.',
 'Говяжья вырезка, трюфельное масло, пармезан, рукола, каперсы, лимон, бальзамик',
 'Лактоза','Вырезка замораживается до -18°C, нарезается ломтерезкой до 1 мм.',
 '',5),

('Фуа-гра с инжиром','Закуски',58.00,
 'Гусиная фуа-гра на поджаренной бриоши с конфитюром из инжира, бальзамической глазурью и щепоткой морской соли Флёр де Сель.',
 'Фуа-гра, бриошь, инжир, бальзамик, розмарин, морская соль',
 'Глютен, Лактоза','Обжаривается на сухой сковороде 25 секунд с каждой стороны. Подаётся немедленно.',
 '',6),

('Тартар из тунца','Закуски',34.00,
 'Свежий тунец мелкой рубки с авокадо, соусом понзу, кунжутом, имбирём и чипсами из водорослей нори.',
 'Тунец, авокадо, соус понзу, кунжут, имбирь, лайм, нори',
 'Морепродукты, Соя','Ингредиенты режутся вручную ножом непосредственно перед подачей.',
 '',7),

-- Салаты
('Салат Нисуаз классический','Салаты',22.00,
 'Французская классика: тунец, перепелиные яйца, помидоры черри, оливки Каламата, анчоусы, стручковая фасоль, листья салата.',
 'Тунец, перепелиные яйца, томаты черри, оливки Каламата, анчоусы, стручковая фасоль, салат Баттер',
 'Морепродукты, Яйца','Все компоненты бланшируются и готовятся отдельно, собираются непосредственно перед подачей.',
 '',8),

('Цезарь с лангустинами','Салаты',32.00,
 'Романо, хрустящие чесночные гренки, пармезан, авторский соус Цезарь и обжаренные в масле лангустины.',
 'Романо, лангустины, пармезан, гренки, яичный желток, анчоусы, чеснок, лимон',
 'Морепродукты, Глютен, Лактоза, Яйца','Лангустины обжариваются в сливочном масле с чесноком и тимьяном.',
 '',9),

-- Супы
('Крем-суп из белых грибов с трюфелем','Супы',26.00,
 'Насыщенный крем-суп из белых грибов с каплей трюфельного масла, взбитыми сливками и чипсами из пармезана.',
 'Белые грибы, трюфельное масло, сливки, пармезан, тимьян, лук, чеснок',
 'Лактоза','Варится 45 минут, затем пробивается блендером до абсолютно гладкой консистенции.',
 '',10),

('Консоме двойного бульона','Супы',20.00,
 'Абсолютно прозрачный говяжий бульон двойной концентрации с куриными кнелями, морковью Жюльен и зеленью.',
 'Говяжьи кости, курица, морковь, сельдерей, лук, яичный белок, зелень',
 '','Варится 8 часов, затем осветляется яичным белком по классической технологии. Абсолютно прозрачный.',
 '',11),

('Биск из лангустинов','Супы',32.00,
 'Бархатистый французский крем-суп из панцирей лангустинов с коньяком, сливками и кусочками морских гребешков.',
 'Лангустины, морские гребешки, коньяк, сливки, томатная паста, шалфей',
 'Морепродукты, Лактоза','Панцири обжариваются с коньяком, варятся 2 часа, процеживаются и пробиваются.',
 '',12),

-- Десерты
('Шоколадный фондан Valrhona','Десерты',18.00,
 'Тёмный шоколад Valrhona 72%, жидкая шоколадная начинка, шарик мороженого из ванили Бурбон и щепотка морской соли.',
 'Шоколад Valrhona 72%, масло, сахар, яйца, мука, ваниль Бурбон',
 'Глютен, Лактоза, Яйца','Выпекается 8 минут при 200°C. Сердцевина должна оставаться жидкой.',
 '',13),

('Крем-брюле с ванилью Бурбон','Десерты',15.00,
 'Классический французский десерт. Нежный ванильный крем с хрустящей карамельной корочкой и свежими сезонными ягодами.',
 'Сливки 35%, яичные желтки, сахар, стручок ванили Бурбон, ягоды',
 'Лактоза, Яйца','Запекается на водяной бане 40 минут при 160°C. Охлаждается 4 часа. Карамелизируется горелкой.',
 '',14),

('Тарт Татен с яблоком','Десерты',16.00,
 'Перевёрнутый яблочный пирог по рецепту сестёр Татен. Карамелизованные яблоки, хрустящее слоёное тесто, шарик кальвадосного мороженого.',
 'Яблоки Голден, слоёное тесто, масло, сахар, корица, кальвадосное мороженое',
 'Глютен, Лактоза, Яйца','Яблоки карамелизуются на сковороде, накрываются тестом, запекаются и переворачиваются.',
 '',15),

-- Напитки
('Имбирный лимонад Maison','Напитки',8.00,
 'Авторский лимонад: свежий имбирь, лимон, акациевый мёд, мята, газированная вода. Подаётся со льдом.',
 'Имбирь, лимон, мёд акациевый, мята, газированная вода, лёд',
 '','Имбирь и лимон холодного отжима, настаиваются 12 часов.',
 '',16),

('Горячий шоколад Valrhona','Напитки',10.00,
 'Горячий шоколад из бельгийского какао Valrhona с трюфельной молочной пеной и щепоткой морской соли.',
 'Какао Valrhona, молоко, сливки, морская соль',
 'Лактоза','Шоколад растапливается на водяной бане, молоко вспенивается капучинатором.',
 '',17),

('Фруктовый пунш без алкоголя','Напитки',9.00,
 'Тропический микс: ананас, манго, маракуйя, лайм, мята, газированная вода. Яркий и освежающий.',
 'Ананас, манго, маракуйя, лайм, мята, сахарный сироп, газированная вода',
 '','Все фрукты свежего отжима, не консервированные.',
 '',18),

-- Детское
('Куриные тендеры','Детское',16.00,
 'Нежные куриные тендеры в хрустящей панировке, запечённые в духовке. С картофельным пюре и томатным соусом.',
 'Куриное филе, панировочные сухари, яйца, картофель, томаты',
 'Глютен, Яйца','Запекаются при 200°C без масла. Без острых специй.',
 '',19),

('Детские блинчики с ягодами','Детское',12.00,
 'Тонкие блинчики на топлёном масле с клубничным джемом, взбитыми сливками и свежими ягодами.',
 'Мука, молоко, яйца, масло, клубничный джем, сливки, ягоды',
 'Глютен, Лактоза, Яйца','Жарятся на топлёном масле.',
 '',20),

-- Вегетарианское
('Ризотто с белыми грибами','Вегетарианское',24.00,
 'Кремовое ризотто с лесными грибами, трюфельным маслом, пармезаном и хрустящими чипсами из пармезана.',
 'Рис арборио, белые грибы, трюфельное масло, пармезан, белое вино, лук, сливочное масло',
 'Лактоза','Готовится 20 минут с постепенным добавлением горячего бульона.',
 '',21),

('Овощная веллингтон','Вегетарианское',26.00,
 'Рулет из слоёного теста с запечёнными баклажанами, цуккини, вялеными томатами, шпинатом и рикоттой.',
 'Слоёное тесто, баклажан, цуккини, томаты, шпинат, рикотта, пармезан',
 'Глютен, Лактоза, Яйца','Овощи запекаются отдельно, оборачиваются тестом и запекаются 25 минут.',
 '',22);

-- Поставщики
INSERT INTO `suppliers` (`name`,`contact_person`,`phone`,`email`,`category`) VALUES
('Беларусь Мясо',   'Сергей Петров',  '+375171234501','meat@bymeat.by',    'Мясо, птица'),
('АкваФиш',         'Татьяна Рыбак',  '+375171234502','fish@aquafish.by',  'Рыба, морепродукты'),
('ЭкоОвощи',        'Владимир Зелень','+375171234503','eco@ovochi.by',     'Овощи, зелень, фрукты'),
('СладкийДом',      'Ирина Торт',     '+375171234504','sweet@dom.by',      'Десерты, выпечка, шоколад'),
('МолокоПро',       'Анна Сыр',       '+375171234505','milk@molokopro.by', 'Молочная продукция, сыры');

-- Склад
INSERT INTO `stock` (`name`,`quantity`,`unit`,`min_quantity`,`supplier_id`) VALUES
('Говяжья вырезка',   15.5,'кг',5.0,1),
('Утиная грудка',      8.0,'кг',3.0,1),
('Рибай на кости',    12.0,'кг',4.0,1),
('Лосось филе',       12.0,'кг',4.0,2),
('Тунец',              6.5,'кг',2.0,2),
('Лангустины',         4.0,'кг',1.5,2),
('Белые грибы',        3.0,'кг',1.0,3),
('Томаты черри',      20.0,'кг',5.0,3),
('Руккола',            5.0,'кг',2.0,3),
('Шоколад Valrhona',   4.0,'кг',1.0,4),
('Ваниль Бурбон',     50.0,'шт',10.0,4),
('Трюфельное масло',   2.0,'л',0.5,4),
('Пармезан',           8.0,'кг',2.0,5),
('Сливки 35%',        10.0,'л',3.0,5);

-- Тестовые заказы
INSERT INTO `orders` (`client_id`,`client_name`,`phone`,`email`,`delivery_address`,`delivery_needed`,`event_type`,`guests_count`,`total`,`status`,`payment_method`) VALUES
(4,'Мария Клиент','+375291000004','client@maison.by','Могилёв, пр. Мира, 50',1,'Корпоративный обед/ужин',20,520.00,'done','card'),
(4,'Мария Клиент','+375291000004','client@maison.by','Могилёв, ул. Ленина, 12',0,'Свадьба',80,1840.00,'done','transfer'),
(5,'Ирина Петрова','+375291000005','irina@example.by','Могилёв, ул. Дзержинского, 5',1,'День рождения',15,415.00,'new','cash');

INSERT INTO `order_items` (`order_id`,`dish_id`,`quantity`,`price_at_time`) VALUES
(1,1,5,38.00),(1,5,3,28.00),(1,13,4,18.00),(1,16,3,8.00),
(2,3,8,78.00),(2,6,12,58.00),(2,9,10,32.00),(2,14,8,15.00),
(3,4,5,44.00),(3,8,4,22.00),(3,15,3,16.00);

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- АККАУНТЫ (пароль: password)
--   admin@maison.by   — Администратор
--   cook@maison.by    — Повар
--   driver@maison.by  — Водитель
--   client@maison.by  — Клиент
-- ============================================================

-- ============================================================
-- КАК ДОБАВИТЬ КАРТИНКИ К БЛЮДАМ:
-- 1. Создайте папку images/dishes/ в корне сайта
-- 2. Поместите фото (jpg/png/webp) в эту папку
--    Пример: images/dishes/teliatina.jpg
-- 3. Через phpMyAdmin или панель администратора укажите путь:
--    UPDATE dishes SET image_url='images/dishes/teliatina.jpg' WHERE id=1;
-- 4. Или заполните поле image_url при добавлении блюда в админке
--
-- КАК ДОБАВИТЬ ФОТО ПЕРСОНАЛА:
-- 1. Создайте папку images/staff/ в корне сайта
-- 2. Поместите фото в эту папку
--    Пример: images/staff/morozov.jpg
-- 3. UPDATE staff SET photo_url='images/staff/morozov.jpg' WHERE id=1;
-- ============================================================
