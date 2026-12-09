<?php
// Simple debug file to test basic PHP functionality
echo "<h1>PHP Debug Information</h1>";
echo "<p><strong>PHP Version:</strong> " . PHP_VERSION . "</p>";
echo "<p><strong>Server Software:</strong> " . ($_SERVER['SERVER_SOFTWARE'] ?? 'Unknown') . "</p>";
echo "<p><strong>Request URI:</strong> " . $_SERVER['REQUEST_URI'] . "</p>";
echo "<p><strong>Request Method:</strong> " . $_SERVER['REQUEST_METHOD'] . "</p>";
echo "<p><strong>Document Root:</strong> " . $_SERVER['DOCUMENT_ROOT'] . "</p>";
echo "<p><strong>Script Name:</strong> " . $_SERVER['SCRIPT_NAME'] . "</p>";

// Test database connection
echo "<h2>Database Connection Test</h2>";
try {
    require_once 'config/database.php';
    echo "<p style='color: green;'>✅ Database connection successful!</p>";
    
    // Test if admin_users table exists
    $stmt = $pdo->query("SHOW TABLES LIKE 'admin_users'");
    if ($stmt->rowCount() > 0) {
        echo "<p style='color: green;'>✅ admin_users table exists!</p>";
        
        // Check admin user
        $stmt = $pdo->prepare("SELECT username, email FROM admin_users WHERE username = ?");
        $stmt->execute(['bishal']);
        $admin = $stmt->fetch();
        
        if ($admin) {
            echo "<p style='color: green;'>✅ Admin user 'bishal' exists!</p>";
        } else {
            echo "<p style='color: orange;'>⚠️ Admin user 'bishal' not found. Run setup-admin.php</p>";
        }
    } else {
        echo "<p style='color: red;'>❌ admin_users table not found!</p>";
    }
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Database connection failed: " . $e->getMessage() . "</p>";
}

// Test file structure
echo "<h2>File Structure Test</h2>";
$files_to_check = [
    'config/database.php',
    'api/auth/login.php',
    'api/health.php',
    'api/products/index.php',
    'api/categories/index.php',
    'api/orders/index.php',
    'api/orders/customers.php',
    'setup-admin.php',
    'index.php',
    '.htaccess'
];

foreach ($files_to_check as $file) {
    if (file_exists($file)) {
        echo "<p style='color: green;'>✅ $file exists</p>";
    } else {
        echo "<p style='color: red;'>❌ $file missing</p>";
    }
}

// Test API endpoints
echo "<h2>API Endpoint Test</h2>";
echo "<p><a href='api/health' target='_blank'>Test Health Endpoint</a></p>";
echo "<p><a href='api/test' target='_blank'>Test API Endpoint</a></p>";
echo "<p><a href='setup-admin.php' target='_blank'>Run Admin Setup</a></p>";
?> 