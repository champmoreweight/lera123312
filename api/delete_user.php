<?php
require_once __DIR__ . '/config.php';

if (session_status() === PHP_SESSION_NONE) session_start();

if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
    errorResponse('Доступ запрещён', 403);
}

$body = file_get_contents('php://input');
$b    = json_decode($body, true) ?? [];
$id   = intval($b['id'] ?? 0);

if (!$id) errorResponse('Неверный ID');

require_once __DIR__ . '/db.php';
$db = getDB();

// Не дать удалить самого себя
if ($id === (int)$_SESSION['user']['id']) {
    errorResponse('Нельзя удалить собственный аккаунт');
}

$db->prepare('DELETE FROM users WHERE id = ?')->execute([$id]);
jsonResponse(['success' => true]);
