<?php
require_once 'config/database.php';
require_once 'includes/SecurityManager.php';

echo "<h1>🔓 IP Unblock Tool</h1>";

try {
    $securityManager = new SecurityManager($pdo);
    
    // Get client IP
    $ipKeys = ['HTTP_X_FORWARDED_FOR', 'HTTP_X_REAL_IP', 'HTTP_CLIENT_IP', 'REMOTE_ADDR'];
    $clientIP = '0.0.0.0';
    
    foreach ($ipKeys as $key) {
        if (array_key_exists($key, $_SERVER) === true) {
            foreach (explode(',', $_SERVER[$key]) as $ip) {
                $ip = trim($ip);
                if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) !== false) {
                    $clientIP = $ip;
                    break 2;
                }
            }
        }
    }
    
    if (array_key_exists('REMOTE_ADDR', $_SERVER)) {
        $clientIP = $_SERVER['REMOTE_ADDR'];
    }
    
    echo "<h2>📊 Current Status</h2>";
    echo "<p><strong>Your IP Address:</strong> {$clientIP}</p>";
    
    // Check if IP is blocked
    $blockStatus = $securityManager->isIPBlocked();
    if ($blockStatus['blocked']) {
        echo "<p style='color: red;'>❌ Your IP is currently blocked</p>";
        echo "<p><strong>Reason:</strong> {$blockStatus['reason']}</p>";
        echo "<p><strong>Time remaining:</strong> {$blockStatus['hours_remaining']}h {$blockStatus['minutes_remaining']}m</p>";
        
        if (isset($_GET['unblock'])) {
            // Unblock the IP
            $stmt = $pdo->prepare("DELETE FROM ip_blocks WHERE ip_address = ?");
            $stmt->execute([$clientIP]);
            
            // Also clear failed attempts
            $stmt = $pdo->prepare("DELETE FROM failed_login_attempts WHERE ip_address = ?");
            $stmt->execute([$clientIP]);
            
            echo "<p style='color: green;'>✅ Your IP has been unblocked!</p>";
            echo "<p>You can now try logging in again.</p>";
            echo "<p><a href='unblock-ip.php'>Refresh to verify</a></p>";
        } else {
            echo "<h3>🔧 Unblock Options</h3>";
            echo "<p><a href='unblock-ip.php?unblock=1' style='background: #dc2626; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>Unblock My IP</a></p>";
            echo "<p><em>This will remove the block and clear all failed attempts for your IP.</em></p>";
        }
    } else {
        echo "<p style='color: green;'>✅ Your IP is not blocked</p>";
        
        // Show failed attempts count
        $failedCount = $securityManager->getFailedAttemptsCount();
        $remainingAttempts = $securityManager->getRemainingAttempts();
        
        echo "<p><strong>Failed attempts (last hour):</strong> {$failedCount}</p>";
        echo "<p><strong>Remaining attempts before block:</strong> {$remainingAttempts}</p>";
        
        if ($failedCount > 0) {
            echo "<h3>🧹 Clear Failed Attempts</h3>";
            if (isset($_GET['clear'])) {
                $stmt = $pdo->prepare("DELETE FROM failed_login_attempts WHERE ip_address = ?");
                $stmt->execute([$clientIP]);
                echo "<p style='color: green;'>✅ Failed attempts cleared!</p>";
                echo "<p><a href='unblock-ip.php'>Refresh to verify</a></p>";
            } else {
                echo "<p><a href='unblock-ip.php?clear=1' style='background: #059669; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;'>Clear Failed Attempts</a></p>";
            }
        }
    }
    
    echo "<h2>📋 All Blocked IPs</h2>";
    $stmt = $pdo->query("SELECT ip_address, block_start, block_end, reason FROM ip_blocks WHERE block_end > NOW() ORDER BY block_start DESC");
    $blocks = $stmt->fetchAll();
    
    if (count($blocks) > 0) {
        echo "<table border='1' style='border-collapse: collapse; width: 100%;'>";
        echo "<tr><th>IP Address</th><th>Block Start</th><th>Block End</th><th>Reason</th></tr>";
        foreach ($blocks as $block) {
            $isCurrentIP = ($block['ip_address'] === $clientIP) ? " style='background: #fef3c7;'" : "";
            echo "<tr{$isCurrentIP}>";
            echo "<td>{$block['ip_address']}</td>";
            echo "<td>{$block['block_start']}</td>";
            echo "<td>{$block['block_end']}</td>";
            echo "<td>{$block['reason']}</td>";
            echo "</tr>";
        }
        echo "</table>";
    } else {
        echo "<p>No IPs are currently blocked.</p>";
    }
    
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Error: " . $e->getMessage() . "</p>";
}
?> 