<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once 'config/database.php';

try {
    // Check if tables exist
    $tables = ['orders', 'customers', 'order_items'];
    $tableStatus = [];
    
    foreach ($tables as $table) {
        $stmt = $pdo->query("SHOW TABLES LIKE '$table'");
        $tableStatus[$table] = $stmt->rowCount() > 0;
    }
    
    echo json_encode([
        'tables_exist' => $tableStatus,
        'message' => 'Database check completed'
    ]);
    
} catch (Exception $e) {
    echo json_encode([
        'error' => 'Database error: ' . $e->getMessage()
    ]);
}
?> 