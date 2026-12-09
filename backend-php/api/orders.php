<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            // Get all orders with customer and items
            $stmt = $pdo->query("SELECT o.*, c.first_name, c.last_name, c.email, c.phone, c.address, c.city, c.postal_code
                                  FROM orders o
                                  LEFT JOIN customers c ON o.customer_id = c.id
                                  ORDER BY o.created_at DESC");
            $orders = $stmt->fetchAll();
            foreach ($orders as &$order) {
                $orderId = $order['id'];
                $itemStmt = $pdo->prepare("SELECT * FROM order_items WHERE order_id = ?");
                $itemStmt->execute([$orderId]);
                $order['items'] = $itemStmt->fetchAll();
            }
            echo json_encode($orders);
            break;
        case 'POST':
            // Create new order
            $input = json_decode(file_get_contents('php://input'), true);
            if (!isset($input['customer']) || !isset($input['items']) || !isset($input['total']) || !isset($input['shipping_cost']) || !isset($input['payment_method'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Missing required fields']);
                break;
            }
            // Insert customer if not exists (by email)
            $customer = $input['customer'];
            $stmt = $pdo->prepare("SELECT id FROM customers WHERE email = ?");
            $stmt->execute([$customer['email']]);
            $customerId = $stmt->fetchColumn();
            if (!$customerId) {
                $stmt = $pdo->prepare("INSERT INTO customers (first_name, last_name, email, phone, address, city, postal_code, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())");
                $stmt->execute([
                    $customer['first_name'],
                    $customer['last_name'],
                    $customer['email'],
                    $customer['phone'],
                    $customer['address'],
                    $customer['city'],
                    $customer['postal_code']
                ]);
                $customerId = $pdo->lastInsertId();
            }
            // Insert order
            $stmt = $pdo->prepare("INSERT INTO orders (order_number, customer_id, total, shipping_cost, payment_method, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())");
            $stmt->execute([
                $input['order_number'] ?? ('ORD-' . time()),
                $customerId,
                $input['total'],
                $input['shipping_cost'],
                $input['payment_method'],
                'pending'
            ]);
            $orderId = $pdo->lastInsertId();
            // Insert order items
            foreach ($input['items'] as $item) {
                $stmt = $pdo->prepare("INSERT INTO order_items (order_id, product_code, product_name, quantity, price, created_at) VALUES (?, ?, ?, ?, ?, NOW())");
                $stmt->execute([
                    $orderId,
                    $item['product_code'],
                    $item['product_name'],
                    $item['quantity'],
                    $item['price']
                ]);
            }
            // Return the created order
            $stmt = $pdo->prepare("SELECT * FROM orders WHERE id = ?");
            $stmt->execute([$orderId]);
            $order = $stmt->fetch();
            echo json_encode($order);
            break;
        case 'PUT':
            // Update order status
            $input = json_decode(file_get_contents('php://input'), true);
            $parts = explode('/', trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/'));
            $id = end($parts);
            if (!isset($input['status'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Missing status']);
                break;
            }
            $stmt = $pdo->prepare("UPDATE orders SET status = ?, updated_at = NOW() WHERE id = ?");
            $stmt->execute([$input['status'], $id]);
            echo json_encode(['message' => 'Order status updated successfully']);
            break;
        case 'DELETE':
            // Delete order and its items
            $parts = explode('/', trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/'));
            $id = end($parts);
            $stmt = $pdo->prepare("DELETE FROM order_items WHERE order_id = ?");
            $stmt->execute([$id]);
            $stmt = $pdo->prepare("DELETE FROM orders WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(['message' => 'Order deleted successfully']);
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