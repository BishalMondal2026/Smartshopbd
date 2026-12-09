<?php
require_once 'config/database.php';

try {
    echo "🔍 Checking admin user...\n";
    
    // Check if admin user exists
    $stmt = $pdo->prepare("SELECT * FROM admin_users WHERE username = ?");
    $stmt->execute(['bishal']);
    $admin = $stmt->fetch();
    
    if (!$admin) {
        echo "❌ Admin user not found. Creating...\n";
        
        // Create admin user with password: bishal123
        $passwordHash = password_hash('bishal123', PASSWORD_DEFAULT);
        
        $stmt = $pdo->prepare("INSERT INTO admin_users (username, password_hash, email) VALUES (?, ?, ?)");
        $stmt->execute(['bishal', $passwordHash, 'bishal@smartshopbd.com']);
        
        echo "✅ Admin user created successfully!\n";
        echo "Username: bishal\n";
        echo "Password: bishal123\n";
    } else {
        echo "✅ Admin user exists!\n";
        echo "Username: bishal\n";
        echo "Password: bishal123\n";
        
        // Update password to make sure it's correct
        $passwordHash = password_hash('bishal123', PASSWORD_DEFAULT);
        
        $stmt = $pdo->prepare("UPDATE admin_users SET password_hash = ? WHERE username = ?");
        $stmt->execute([$passwordHash, 'bishal']);
        
        echo "✅ Admin password updated!\n";
    }
    
    echo "\n🎉 Setup completed successfully!\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?> 