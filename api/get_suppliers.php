<?php
require_once __DIR__ . '/db.php';
$db = getDB();
$stmt = $db->query('SELECT * FROM suppliers ORDER BY name');
jsonResponse(['success' => true, 'suppliers' => $stmt->fetchAll()]);
