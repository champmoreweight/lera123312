<?php
require_once __DIR__ . '/config.php';

if (session_status() === PHP_SESSION_NONE) session_start();

if (isset($_SESSION['user']) && is_array($_SESSION['user'])) {
    jsonResponse(['success' => true, 'user' => $_SESSION['user']]);
} else {
    jsonResponse(['success' => false, 'user' => null]);
}
