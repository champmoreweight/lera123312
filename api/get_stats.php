<?php
require_once __DIR__ . '/db.php';
$db = getDB();

$orders  = $db->query('SELECT COUNT(*) as cnt, COALESCE(SUM(total),0) as rev FROM orders')->fetch();
$clients = $db->query('SELECT COUNT(*) as cnt FROM users WHERE role="client"')->fetch();
$dishes  = $db->query('SELECT COUNT(*) as cnt FROM dishes')->fetch();

jsonResponse([
    'success' => true,
    'stats'   => [
        'orders'  => intval($orders['cnt']),
        'revenue' => floatval($orders['rev']),
        'clients' => intval($clients['cnt']),
        'dishes'  => intval($dishes['cnt']),
    ]
]);
