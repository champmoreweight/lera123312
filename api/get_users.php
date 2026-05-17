<?php
require_once __DIR__ . '/db.php';
$db = getDB();
$stmt = $db->query('SELECT id, name, email, phone, role FROM users ORDER BY role, name');
jsonResponse(['success' => true, 'users' => $stmt->fetchAll()]);
