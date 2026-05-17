<?php
require_once __DIR__ . '/config.php';

if (session_status() === PHP_SESSION_NONE) session_start();

$body  = file_get_contents('php://input');
$b     = json_decode($body, true) ?? [];
$name  = trim($b['name'] ?? '');
$phone = trim($b['phone'] ?? '');
$email = trim($b['email'] ?? '');
$pass  = $b['password'] ?? '';
$role  = $b['role'] ?? 'client';

if (!$name || !$email || !$pass) {
    errorResponse('Заполните обязательные поля');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    errorResponse('Некорректный email');
}
if (strlen($pass) < 6) {
    errorResponse('Пароль минимум 6 символов');
}

// Разрешённые роли при регистрации через форму
$allowed_roles = ['client', 'cook', 'driver'];
if (!in_array($role, $allowed_roles)) {
    $role = 'client';
}

require_once __DIR__ . '/db.php';
$db = getDB();

// Проверка дубликата
$chk = $db->prepare('SELECT id FROM users WHERE email = ?');
$chk->execute([$email]);
if ($chk->fetch()) {
    errorResponse('Этот email уже используется');
}

$hash = password_hash($pass, PASSWORD_DEFAULT);
$ins  = $db->prepare('INSERT INTO users (name, phone, email, password_hash, role) VALUES (?, ?, ?, ?, ?)');
$ins->execute([$name, $phone, $email, $hash, $role]);
$userId = (int)$db->lastInsertId();

// Создать запись клиента
if ($role === 'client') {
    $cl = $db->prepare('INSERT INTO clients (user_id) VALUES (?)');
    $cl->execute([$userId]);
}

session_regenerate_id(true);

$newUser = ['id' => $userId, 'name' => $name, 'email' => $email, 'phone' => $phone, 'role' => $role];
$_SESSION['user'] = $newUser;

jsonResponse(['success' => true, 'user' => $newUser]);
