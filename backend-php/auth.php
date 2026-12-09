<?php
// Direct auth endpoint for handling /auth/login
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// Get the request path to determine which auth action
$request_uri = $_SERVER['REQUEST_URI'];
$path = parse_url($request_uri, PHP_URL_PATH);

// Remove the base path if it exists
$base_path = '/backend/api';
if (strpos($path, $base_path) === 0) {
    $path = substr($path, strlen($base_path));
}

// Also try without the /backend part
if (strpos($path, '/api') === 0) {
    $path = substr($path, 4); // Remove '/api'
}

// Remove leading slash
$path = ltrim($path, '/');

// Route auth requests
switch ($path) {
    case 'auth/login':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);
            echo json_encode([
                'error' => 'Method not allowed',
                'received_method' => $_SERVER['REQUEST_METHOD'],
                'expected_method' => 'POST'
            ]);
            exit;
        }
        
        require_once 'config/database.php';
        require_once 'includes/SecurityManager.php';
        
        // Initialize security manager
        $securityManager = new SecurityManager($pdo);
        
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!isset($input['username']) || !isset($input['password'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Username and password are required']);
                exit;
            }
            
            $username = $input['username'];
            $password = $input['password'];
            
            // Check if IP is blocked
            $blockStatus = $securityManager->isIPBlocked();
            if ($blockStatus['blocked']) {
                http_response_code(429); // Too Many Requests
                echo json_encode([
                    'error' => 'Access temporarily blocked',
                    'reason' => $blockStatus['reason'],
                    'hours_remaining' => $blockStatus['hours_remaining'],
                    'minutes_remaining' => $blockStatus['minutes_remaining'],
                    'block_end' => $blockStatus['block_end']
                ]);
                exit;
            }
            
            // Get admin user from database
            $stmt = $pdo->prepare("SELECT * FROM admin_users WHERE username = ?");
            $stmt->execute([$username]);
            $admin = $stmt->fetch();
            
            if (!$admin) {
                // Record failed attempt
                $securityManager->recordFailedAttempt($username);
                $remainingAttempts = $securityManager->getRemainingAttempts();
                
                http_response_code(401);
                echo json_encode([
                    'error' => 'Invalid credentials',
                    'remaining_attempts' => $remainingAttempts,
                    'max_attempts' => 5
                ]);
                exit;
            }
            
            // Verify password
            if (!password_verify($password, $admin['password_hash'])) {
                // Record failed attempt
                $securityManager->recordFailedAttempt($username);
                $remainingAttempts = $securityManager->getRemainingAttempts();
                
                http_response_code(401);
                echo json_encode([
                    'error' => 'Invalid credentials',
                    'remaining_attempts' => $remainingAttempts,
                    'max_attempts' => 5
                ]);
                exit;
            }
            
            // Login successful - clear failed attempts
            $securityManager->clearFailedAttempts($username);
            
            // Generate JWT-like token (simple implementation)
            $token = bin2hex(random_bytes(32));
            
            echo json_encode([
                'token' => $token,
                'user' => [
                    'id' => $admin['id'],
                    'username' => $admin['username'],
                    'email' => $admin['email']
                ],
                'security' => [
                    'failed_attempts_cleared' => true
                ]
            ]);
            
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Login failed: ' . $e->getMessage()]);
        }
        break;
        
    default:
        http_response_code(404);
        echo json_encode([
            'error' => 'Auth endpoint not found',
            'path' => $path,
            'available_auth_endpoints' => [
                'POST /api/auth/login' => 'Admin login'
            ]
        ]);
        break;
}
?> 