<?php
// Утилита для создания хеша пароля
// Открой в браузере: http://localhost/catering_final/api/hash.php?p=твой_пароль
header('Content-Type: text/plain; charset=utf-8');
$p = $_GET['p'] ?? 'password';
echo password_hash($p, PASSWORD_DEFAULT);
