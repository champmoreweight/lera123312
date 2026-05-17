<?php
/* config.php — настройки подключения к MySQL */

// PHP-ошибки скрываем из вывода (они ломают JSON)
error_reporting(0);
ini_set('display_errors', '0');

// Настройки сессии (до session_start!)
ini_set('session.cookie_httponly', 1);
ini_set('session.use_strict_mode', 1);
ini_set('session.cookie_samesite', 'Lax');

define('DB_HOST',    'localhost');
define('DB_NAME',    'catering_db');
define('DB_USER',    'root');
define('DB_PASS',    '');          // OpenServer / XAMPP / Denver по умолчанию
define('DB_CHARSET', 'utf8mb4');

// CORS — разрешаем запросы с фронта (нужно для OpenServer)
$origin = $_SERVER['HTTP_ORIGIN'] ?? '*';
header('Access-Control-Allow-Origin: ' . $origin);
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

// Pre-flight OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

function jsonResponse($data) {
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit();
}

function errorResponse($msg, $code = 400) {
    http_response_code($code);
    jsonResponse(['success' => false, 'error' => $msg]);
}
