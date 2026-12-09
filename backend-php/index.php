<?php
// Enable CORS for all origins
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// Get the request path
$request_uri = $_SERVER['REQUEST_URI'];
$path = parse_url($request_uri, PHP_URL_PATH);

// Remove the base path if it exists
$base_path = '/smartshopbd/backend/api';
if (strpos($path, $base_path) === 0) {
    $path = substr($path, strlen($base_path));
}

// Also try without the /smartshopbd/backend part
if (strpos($path, '/backend/api') === 0) {
    $path = substr($path, 12); // Remove '/backend/api'
}

// Also try without the /api part
if (strpos($path, '/api') === 0) {
    $path = substr($path, 4); // Remove '/api'
}

// Remove leading slash
$path = ltrim($path, '/');

// Route the request
switch ($path) {
    case 'health':
        require_once 'api/health.php';
        break;
    case 'auth':
        require_once 'api/auth.php';
        break;
    case 'products':
        require_once 'api/products.php';
        break;
    case 'categories':
        require_once 'api/categories.php';
        break;
    case 'orders':
        require_once 'api/orders.php';
        break;
    case 'orders/customers/all':
        require_once 'api/customers.php';
        break;
    case 'check-tables':
        require_once 'check-tables.php';
        break;
    case 'test':
        require_once 'test-api.php';
        break;
    default:
        // Check if it's a product ID
        if (preg_match('/^products\/(\d+)$/', $path, $matches)) {
            $_GET['id'] = $matches[1];
            require_once 'api/products.php';
            break;
        }
        // Check if it's a category ID
        if (preg_match('/^categories\/(\d+)$/', $path, $matches)) {
            $_GET['id'] = $matches[1];
            require_once 'api/categories.php';
            break;
        }
        // Check if it's an order ID
        if (preg_match('/^orders\/(\d+)$/', $path, $matches)) {
            $_GET['id'] = $matches[1];
            require_once 'api/orders.php';
            break;
        }
        // Check if it's a customer ID
        if (preg_match('/^orders\/customers\/(\d+)$/', $path, $matches)) {
            $_GET['id'] = $matches[1];
            require_once 'api/orders/customers.php';
            break;
        }
        // 404 Not Found
        http_response_code(404);
        echo json_encode([
            'error' => 'Endpoint not found',
            'path' => $path,
            'available_endpoints' => [
                'GET /api/health' => 'Health check',
                'POST /api/auth/login' => 'Admin login',
                'GET /api/products' => 'Get all products',
                'GET /api/categories' => 'Get all categories',
                'GET /api/orders' => 'Get all orders',
                'GET /api/orders/customers/all' => 'Get all customers'
            ]
        ]);
        break;
}
?> 