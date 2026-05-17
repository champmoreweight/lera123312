<?php
require_once __DIR__ . '/db.php';
if (session_status() === PHP_SESSION_NONE) session_start();

if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
    errorResponse('Доступ запрещён', 403);
}

$b = getBody();
$id = intval($b['id'] ?? 0);
if (!$id) errorResponse('ID не указан');

$db = getDB();
$stmt = $db->prepare('UPDATE staff SET name=?, position=?, phone=?, rate_per_hour=?, bio=?, photo_url=?, active=? WHERE id=?');
$stmt->execute([
    trim($b['name'] ?? ''),
    trim($b['position'] ?? ''),
    trim($b['phone'] ?? ''),
    ($b['rate_per_hour'] ?? null) !== null && $b['rate_per_hour'] !== '' ? floatval($b['rate_per_hour']) : null,
    trim($b['bio'] ?? ''),
    trim($b['photo_url'] ?? ''),
    intval($b['active'] ?? 1),
    $id
]);
jsonResponse(['success' => true]);
