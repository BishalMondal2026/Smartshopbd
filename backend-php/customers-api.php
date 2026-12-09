<?php
// Direct customers API endpoint
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

require_once 'config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            // Check if customers table exists
            $stmt = $pdo->query("SHOW TABLES LIKE 'customers'");
            if ($stmt->rowCount() == 0) {
                // Return empty array if table doesn't exist
                echo json_encode([]);
                break;
            }
            
            // Check if orders table exists
            $stmt = $pdo->query("SHOW TABLES LIKE 'orders'");
            $ordersTableExists = $stmt->rowCount() > 0;
            
            if ($ordersTableExists) {
                // Get all customers with order statistics
                $stmt = $pdo->query("
                    SELECT c.*, 
                           COUNT(o.id) as order_count,
                           COALESCE(SUM(o.total), 0) as total_spent
                    FROM customers c
                    LEFT JOIN orders o ON c.id = o.customer_id
                    GROUP BY c.id
                    ORDER BY c.created_at DESC
                ");
            } else {
                // Get customers without order statistics if orders table doesn't exist
                $stmt = $pdo->query("
                    SELECT c.*, 
                           0 as order_count,
                           0 as total_spent
                    FROM customers c
                    ORDER BY c.created_at DESC
                ");
            }
            
            $customers = $stmt->fetchAll();
            echo json_encode($customers);
            break;
            
        case 'DELETE':
            // Delete customer
            $id = basename($_SERVER['REQUEST_URI']);
            
            $pdo->beginTransaction();
            try {
                // Check if orders table exists before trying to delete related data
                $stmt = $pdo->query("SHOW TABLES LIKE 'orders'");
                if ($stmt->rowCount() > 0) {
                    // Delete related orders first
                    $stmt = $pdo->prepare("DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE customer_id = ?)");
                    $stmt->execute([$id]);
                    
                    $stmt = $pdo->prepare("DELETE FROM orders WHERE customer_id = ?");
                    $stmt->execute([$id]);
                }
                
                // Delete customer
                $stmt = $pdo->prepare("DELETE FROM customers WHERE id = ?");
                $stmt->execute([$id]);
                
                $pdo->commit();
                echo json_encode(['message' => 'Customer deleted successfully']);
            } catch (Exception $e) {
                $pdo->rollback();
                throw $e;
            }
            break;
            
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?> 