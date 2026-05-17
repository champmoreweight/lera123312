<?php
require_once __DIR__ . '/config.php';

if (session_status() === PHP_SESSION_NONE) session_start();

// Только для администраторов
if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
    errorResponse('Доступ запрещён', 403);
}

$type = $_POST['type'] ?? '';
$id   = intval($_POST['id'] ?? 0);

if (!in_array($type, ['dish', 'staff']) || $id <= 0) {
    errorResponse('Неверные параметры');
}

if (empty($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    $errMap = [1=>'Файл слишком большой (php.ini)',2=>'Файл слишком большой',3=>'Частичная загрузка',4=>'Файл не выбран'];
    $errCode = $_FILES['image']['error'] ?? 4;
    errorResponse('Ошибка загрузки: ' . ($errMap[$errCode] ?? 'Неизвестная ошибка'));
}

$file    = $_FILES['image'];
$ext     = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
$allowed = ['jpg','jpeg','png','webp','gif'];

if (!in_array($ext, $allowed)) {
    errorResponse('Разрешены только: jpg, jpeg, png, webp, gif');
}
if ($file['size'] > 5 * 1024 * 1024) {
    errorResponse('Файл слишком большой (максимум 5 МБ)');
}
// Проверка что это действительно изображение
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime  = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);
if (!in_array($mime, ['image/jpeg','image/png','image/webp','image/gif'])) {
    errorResponse('Недопустимый тип файла');
}

// Папки относительно корня сайта (api/ на уровень выше)
$baseDir = __DIR__ . '/../';
$dir     = $baseDir . ($type === 'dish' ? 'images/dishes/' : 'images/staff/');
$fname   = $type . '_' . $id . '_' . time() . '.' . $ext;
$dest    = $dir . $fname;
$url     = 'images/' . ($type === 'dish' ? 'dishes' : 'staff') . '/' . $fname;

if (!is_dir($dir)) {
    if (!mkdir($dir, 0755, true)) {
        errorResponse('Не удалось создать директорию для изображений');
    }
}

if (!move_uploaded_file($file['tmp_name'], $dest)) {
    errorResponse('Ошибка сохранения файла. Проверьте права на папку images/');
}

// Обновляем URL в БД
require_once __DIR__ . '/db.php';
$db    = getDB();
$field = ($type === 'dish') ? 'image_url' : 'photo_url';
$table = ($type === 'dish') ? 'dishes' : 'staff';
$db->prepare("UPDATE {$table} SET {$field} = ? WHERE id = ?")->execute([$url, $id]);

jsonResponse(['success' => true, 'url' => $url]);
