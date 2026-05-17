<?php /* get_clients.php */
require_once __DIR__ . '/db.php';
$db = getDB();
$stmt = $db->query('SELECT u.id, u.name, u.email, u.phone, c.address, c.notes FROM users u LEFT JOIN clients c ON c.user_id=u.id WHERE u.role="client" ORDER BY u.name');
jsonResponse(['success' => true, 'clients' => $stmt->fetchAll()]);
