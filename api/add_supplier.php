<?php
require_once __DIR__ . '/db.php';
$body = getBody();
$db   = getDB();
$stmt = $db->prepare('INSERT INTO suppliers (name, contact_person, phone, email, category) VALUES (?,?,?,?,?)');
$stmt->execute([
    trim($body['name'] ?? ''),
    trim($body['contact_person'] ?? ''),
    trim($body['phone'] ?? ''),
    trim($body['email'] ?? ''),
    trim($body['category'] ?? '')
]);
jsonResponse(['success' => true, 'id' => $db->lastInsertId()]);
