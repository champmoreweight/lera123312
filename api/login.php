<?php
require_once __DIR__ . '/config.php';

// session_start ПОСЛЕ config (CORS headers уже отправлены)
if (session_status() === PHP_SESSION_NONE) session_start();

$body     = file_get_contents('php://input');
$data     = json_decode($body, true) ?? [];
$email    = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (!$email || !$password) {
    errorResponse('Введите email и пароль');
}

require_once __DIR__ . '/db.php';
$db   = getDB();
$stmt = $db->prepare('SELECT id, name, email, phone, role, password_hash FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    errorResponse('Неверный email или пароль');
}

// Регенерируем session ID после успешного входа (безопасность)
session_regenerate_id(true);

unset($user['password_hash']);
$_SESSION['user'] = $user;

jsonResponse(['success' => true, 'user' => $user]);
