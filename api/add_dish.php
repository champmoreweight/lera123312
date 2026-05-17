<?php
require_once __DIR__ . '/db.php';
$b = getBody();
$name = trim($b['name'] ?? '');
$cat  = trim($b['category'] ?? '');
$price = floatval($b['price'] ?? 0);
if (!$name || !$cat || $price <= 0) errorResponse('Укажите название, категорию и цену');
$db = getDB();
$stmt = $db->prepare('INSERT INTO dishes (name,category,price,description,ingredients,allergens,cooking_method,image_url) VALUES (?,?,?,?,?,?,?,?)');
$stmt->execute([$name,$cat,$price,trim($b['description']??''),trim($b['ingredients']??''),trim($b['allergens']??''),trim($b['cooking_method']??''),trim($b['image_url']??'')]);
jsonResponse(['success'=>true,'id'=>$db->lastInsertId()]);
