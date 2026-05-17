<?php
require_once __DIR__ . '/db.php';
$b = getBody();
$name = trim($b['name'] ?? '');
if (!$name) errorResponse('Укажите ФИО');
$db = getDB();
$stmt = $db->prepare('INSERT INTO staff (name,position,phone,rate_per_hour,bio,photo_url) VALUES (?,?,?,?,?,?)');
$stmt->execute([$name,trim($b['position']??''),trim($b['phone']??''),($b['rate_per_hour']??null)?floatval($b['rate_per_hour']):null,trim($b['bio']??''),trim($b['photo_url']??'')]);
jsonResponse(['success'=>true,'id'=>$db->lastInsertId()]);
