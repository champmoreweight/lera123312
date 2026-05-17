<?php
require_once __DIR__ . '/db.php';
$db = getDB();
$stmt = $db->query('SELECT * FROM staff ORDER BY name');
jsonResponse(['success' => true, 'staff' => $stmt->fetchAll()]);
