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
$stmt = $db->prepare('UPDATE dishes SET name=?, category=?, price=?, description=?, ingredients=?, allergens=?, cooking_method=?, image_url=?, active=? WHERE id=?');
$stmt->execute([
    trim($b['name'] ?? ''),
    trim($b['category'] ?? ''),
    floatval($b['price'] ?? 0),
    trim($b['description'] ?? ''),
    trim($b['ingredients'] ?? ''),
    trim($b['allergens'] ?? ''),
    trim($b['cooking_method'] ?? ''),
    trim($b['image_url'] ?? ''),
    intval($b['active'] ?? 1),
    $id
]);
jsonResponse(['success' => true]);
