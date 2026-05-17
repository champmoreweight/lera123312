<?php
require_once __DIR__ . '/db.php';
$b = getBody();
$db = getDB();

$stmt = $db->prepare('
  INSERT INTO orders (
    client_id, client_name, phone, email,
    delivery_address, delivery_needed, driver_id,
    event_type, guests_count, event_date, event_time,
    total, status, payment_method, card_last4,
    staff_cooks, staff_waiters, staff_hosts, staff_sommeliers,
    allergies, special_requests, date
  ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,NOW())
');
$stmt->execute([
  intval($b['client_id']??0) ?: null, trim($b['client_name']??''), trim($b['phone']??''), trim($b['email']??''),
  trim($b['delivery_address']??''), intval($b['delivery_needed']??0), isset($b['driver_id'])&&$b['driver_id']?intval($b['driver_id']):null,
  trim($b['event_type']??''), intval($b['guests_count']??0),
  $b['event_date']?:null, $b['event_time']?:null,
  floatval($b['total']??0), 'new', $b['payment_method']??'cash', trim($b['card_last4']??''),
  intval($b['staff_cooks']??0), intval($b['staff_waiters']??0), intval($b['staff_hosts']??0), intval($b['staff_sommeliers']??0),
  trim($b['allergies']??''), trim($b['special_requests']??'')
]);
$oid = $db->lastInsertId();

$iStmt = $db->prepare('INSERT INTO order_items (order_id,dish_id,quantity,price_at_time) VALUES (?,?,?,?)');
foreach (($b['items']??[]) as $item) {
  $iStmt->execute([$oid, intval($item['dish_id']), intval($item['quantity']), floatval($item['price_at_time'])]);
}

jsonResponse(['success'=>true,'order_id'=>$oid]);
