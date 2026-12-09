<?php
// Database configuration
$host = 'srv2196.hstgr.io';
$username = 'u428963794_smartshopbd';
$password = 'bBishal@123';
$database = 'u428963794_smartshopbd';
$port = 3306; // Default MySQL port
try {
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$database;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
} 