<?php
require_once __DIR__ . '/db.php';
$body = getBody();
$id = intval($body['id'] ?? 0);
if (!$id) errorResponse('Не указан ID');
$db = getDB();
$db->prepare('DELETE FROM dishes WHERE id = ?')->execute([$id]);
jsonResponse(['success' => true]);
