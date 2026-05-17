<?php
require_once __DIR__ . '/db.php';
$body    = getBody();
$role    = $body['role'] ?? 'client';
$user_id = intval($body['user_id'] ?? 0);
$db      = getDB();

switch ($role) {
    case 'admin':
        $stmt = $db->query('SELECT * FROM orders ORDER BY date DESC LIMIT 100');
        break;
    case 'cook':
        $stmt = $db->query("SELECT * FROM orders WHERE status IN ('new','cooking') ORDER BY date ASC");
        break;
    case 'driver':
        $stmt = $db->query("SELECT * FROM orders WHERE delivery_needed=1 AND status IN ('ready','delivering') ORDER BY date ASC");
        break;
    case 'client':
    default:
        $stmt = $db->prepare('SELECT * FROM orders WHERE client_id = ? ORDER BY date DESC');
        $stmt->execute([$user_id]);
        break;
}

$orders = $stmt->fetchAll();
jsonResponse(['success' => true, 'orders' => $orders]);
