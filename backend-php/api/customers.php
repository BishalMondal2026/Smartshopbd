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
$id = isset($_GET['id']) ? intval($_GET['id']) : null;

try {
    switch ($method) {
        case 'GET':
            if ($id) {
                $stmt = $pdo->prepare("SELECT * FROM customers WHERE id = ?");
                $stmt->execute([$id]);
                $customer = $stmt->fetch();
                if ($customer) {
                    echo json_encode($customer);
                } else {
                    http_response_code(404);
                    echo json_encode(['error' => 'Customer not found']);
                }
            } else {
                $stmt = $pdo->query("SELECT * FROM customers ORDER BY created_at DESC");
                $customers = $stmt->fetchAll();
                echo json_encode($customers);
            }
            break;
        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true);
            if (!isset($input['first_name'], $input['last_name'], $input['email'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Missing required fields']);
                break;
            }
            $stmt = $pdo->prepare("INSERT INTO customers (first_name, last_name, email, phone, address, city, postal_code, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())");
            $stmt->execute([
                $input['first_name'],
                $input['last_name'],
                $input['email'],
                $input['phone'] ?? '',
                $input['address'] ?? '',
                $input['city'] ?? '',
                $input['postal_code'] ?? ''
            ]);
            $customerId = $pdo->lastInsertId();
            $stmt = $pdo->prepare("SELECT * FROM customers WHERE id = ?");
            $stmt->execute([$customerId]);
            $customer = $stmt->fetch();
            echo json_encode($customer);
            break;
        case 'PUT':
            if (!$id) {
                http_response_code(400);
                echo json_encode(['error' => 'Missing customer id']);
                break;
            }
            $input = json_decode(file_get_contents('php://input'), true);
            $stmt = $pdo->prepare("UPDATE customers SET first_name = ?, last_name = ?, email = ?, phone = ?, address = ?, city = ?, postal_code = ?, updated_at = NOW() WHERE id = ?");
            $stmt->execute([
                $input['first_name'] ?? '',
                $input['last_name'] ?? '',
                $input['email'] ?? '',
                $input['phone'] ?? '',
                $input['address'] ?? '',
                $input['city'] ?? '',
                $input['postal_code'] ?? '',
                $id
            ]);
            echo json_encode(['message' => 'Customer updated successfully']);
            break;
        case 'DELETE':
            if (!$id) {
                http_response_code(400);
                echo json_encode(['error' => 'Missing customer id']);
                break;
            }
            $stmt = $pdo->prepare("DELETE FROM customers WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(['message' => 'Customer deleted successfully']);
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