<?php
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
            // Get all products with category names
            $stmt = $pdo->query("
                SELECT p.*, c.name as category_name 
                FROM products p 
                LEFT JOIN categories c ON p.category_id = c.id 
                ORDER BY p.name
            ");
            $products = $stmt->fetchAll();
            echo json_encode($products);
            break;
            
        case 'POST':
            // Create new product
            $input = json_decode(file_get_contents('php://input'), true);
            
            $stmt = $pdo->prepare("
                INSERT INTO products (name, price, image_url, category_id, description, stock, product_code) 
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            
            $stmt->execute([
                $input['name'],
                $input['price'],
                $input['image_url'],
                $input['category_id'],
                $input['description'],
                $input['stock'],
                $input['product_code']
            ]);
            
            $productId = $pdo->lastInsertId();
            
            // Get the created product
            $stmt = $pdo->prepare("
                SELECT p.*, c.name as category_name 
                FROM products p 
                LEFT JOIN categories c ON p.category_id = c.id 
                WHERE p.id = ?
            ");
            $stmt->execute([$productId]);
            $product = $stmt->fetch();
            
            echo json_encode($product);
            break;
            
        case 'PUT':
            // Update product
            $input = json_decode(file_get_contents('php://input'), true);
            $id = isset($_GET['id']) ? intval($_GET['id']) : null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['error' => 'Missing product id']);
                break;
            }
            $stmt = $pdo->prepare("
                UPDATE products 
                SET name = ?, price = ?, image_url = ?, category_id = ?, description = ?, stock = ?, product_code = ?
                WHERE id = ?
            ");
            $stmt->execute([
                $input['name'],
                $input['price'],
                $input['image_url'],
                $input['category_id'],
                $input['description'],
                $input['stock'],
                $input['product_code'],
                $id
            ]);
            echo json_encode(['message' => 'Product updated successfully']);
            break;
            
        case 'DELETE':
            // Delete product
            $id = basename($_SERVER['REQUEST_URI']);
            
            $stmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
            $stmt->execute([$id]);
            
            echo json_encode(['message' => 'Product deleted successfully']);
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