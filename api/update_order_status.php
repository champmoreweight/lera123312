<?php
require_once __DIR__ . '/db.php';
$body     = getBody();
$order_id = intval($body['order_id'] ?? 0);
$status   = trim($body['status'] ?? '');
$allowed  = ['new','cooking','ready','delivering','done','cancelled'];

if (!$order_id || !in_array($status, $allowed)) {
    errorResponse('Некорректные данные');
}
$db = getDB();
$db->prepare('UPDATE orders SET status = ? WHERE id = ?')->execute([$status, $order_id]);
jsonResponse(['success' => true]);
