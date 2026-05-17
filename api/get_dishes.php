<?php
require_once __DIR__ . '/db.php';
$db    = getDB();
$stmt  = $db->query('SELECT * FROM dishes ORDER BY category, name');
$dishes = $stmt->fetchAll();
jsonResponse(['success' => true, 'dishes' => $dishes]);
