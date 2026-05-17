<?php
require_once __DIR__ . '/db.php';
$db = getDB();
$stmt = $db->query('SELECT * FROM stock ORDER BY name');
jsonResponse(['success' => true, 'stock' => $stmt->fetchAll()]);
