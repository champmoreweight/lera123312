<?php
require_once __DIR__ . '/db.php';
if (session_status() === PHP_SESSION_NONE) session_start();

if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
    errorResponse('Доступ запрещён', 403);
}

$b  = getBody();
$id = intval($b['id'] ?? 0);
if (!$id) errorResponse('ID не указан');

$db = getDB();
$db->prepare('DELETE FROM staff WHERE id=?')->execute([$id]);
jsonResponse(['success' => true]);
