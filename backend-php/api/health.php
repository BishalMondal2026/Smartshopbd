<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

try {
    require_once __DIR__ . '/../config/database.php';
    
    echo json_encode([
        'status' => 'OK',
        'message' => 'SmartShopBD PHP API is running',
        'timestamp' => date('c'),
        'database' => 'Connected'
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'ERROR',
        'message' => 'SmartShopBD PHP API is running but database connection failed',
        'timestamp' => date('c'),
        'database' => 'Disconnected',
        'error' => $e->getMessage()
    ]);
}
?> 