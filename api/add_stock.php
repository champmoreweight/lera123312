<?php
require_once __DIR__ . '/db.php';
$b = getBody();
$db = getDB();
$stmt = $db->prepare('INSERT INTO stock (name,quantity,unit,min_quantity,supplier_id) VALUES (?,?,?,?,?)');
$stmt->execute([trim($b['name']??''),floatval($b['quantity']??0),trim($b['unit']??'кг'),floatval($b['min_quantity']??0),$b['supplier_id']?intval($b['supplier_id']):null]);
jsonResponse(['success'=>true,'id'=>$db->lastInsertId()]);
