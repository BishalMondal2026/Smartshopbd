<?php
class SecurityManager {
    private $pdo;
    private $maxAttempts = 5;
    private $blockDuration = 12; // hours
    
    public function __construct($pdo) {
        $this->pdo = $pdo;
    }
    
    /**
     * Get client IP address
     */
    private function getClientIP() {
        $ipKeys = ['HTTP_X_FORWARDED_FOR', 'HTTP_X_REAL_IP', 'HTTP_CLIENT_IP', 'REMOTE_ADDR'];
        
        foreach ($ipKeys as $key) {
            if (array_key_exists($key, $_SERVER) === true) {
                foreach (explode(',', $_SERVER[$key]) as $ip) {
                    $ip = trim($ip);
                    if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) !== false) {
                        return $ip;
                    }
                }
            }
        }
        
        return $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    }
    
    /**
     * Check if IP is currently blocked
     */
    public function isIPBlocked() {
        $ip = $this->getClientIP();
        
        // Clean up expired blocks first
        $this->cleanupExpiredBlocks();
        
        $stmt = $this->pdo->prepare("
            SELECT block_end, reason 
            FROM ip_blocks 
            WHERE ip_address = ? AND block_end > NOW()
        ");
        $stmt->execute([$ip]);
        $block = $stmt->fetch();
        
        if ($block) {
            $timeRemaining = strtotime($block['block_end']) - time();
            $hoursRemaining = floor($timeRemaining / 3600);
            $minutesRemaining = floor(($timeRemaining % 3600) / 60);
            
            return [
                'blocked' => true,
                'reason' => $block['reason'],
                'time_remaining' => $timeRemaining,
                'hours_remaining' => $hoursRemaining,
                'minutes_remaining' => $minutesRemaining,
                'block_end' => $block['block_end']
            ];
        }
        
        return ['blocked' => false];
    }
    
    /**
     * Record a failed login attempt
     */
    public function recordFailedAttempt($username) {
        $ip = $this->getClientIP();
        $userAgent = $_SERVER['HTTP_USER_AGENT'] ?? '';
        
        $stmt = $this->pdo->prepare("
            INSERT INTO failed_login_attempts (ip_address, username, user_agent) 
            VALUES (?, ?, ?)
        ");
        $stmt->execute([$ip, $username, $userAgent]);
        
        // Check if we should block this IP
        $this->checkAndBlockIP($ip);
    }
    
    /**
     * Check if IP should be blocked and block it if necessary
     */
    private function checkAndBlockIP($ip) {
        // Count recent failed attempts (last 1 hour)
        $stmt = $this->pdo->prepare("
            SELECT COUNT(*) as attempt_count 
            FROM failed_login_attempts 
            WHERE ip_address = ? 
            AND attempt_time > DATE_SUB(NOW(), INTERVAL 1 HOUR)
        ");
        $stmt->execute([$ip]);
        $result = $stmt->fetch();
        
        if ($result['attempt_count'] >= $this->maxAttempts) {
            // Block the IP for 12 hours
            $blockEnd = date('Y-m-d H:i:s', strtotime("+{$this->blockDuration} hours"));
            
            $stmt = $this->pdo->prepare("
                INSERT INTO ip_blocks (ip_address, block_end, reason) 
                VALUES (?, ?, ?) 
                ON DUPLICATE KEY UPDATE 
                block_start = CURRENT_TIMESTAMP, 
                block_end = VALUES(block_end), 
                reason = VALUES(reason)
            ");
            $stmt->execute([$ip, $blockEnd, "Too many failed login attempts ({$this->maxAttempts}+ in 1 hour)"]);
            
            // Log the block
            error_log("IP {$ip} blocked for {$this->blockDuration} hours due to {$result['attempt_count']} failed login attempts");
        }
    }
    
    /**
     * Clear failed attempts for successful login
     */
    public function clearFailedAttempts($username) {
        $ip = $this->getClientIP();
        
        $stmt = $this->pdo->prepare("
            DELETE FROM failed_login_attempts 
            WHERE ip_address = ? AND username = ?
        ");
        $stmt->execute([$ip, $username]);
    }
    
    /**
     * Get failed attempts count for current IP
     */
    public function getFailedAttemptsCount() {
        $ip = $this->getClientIP();
        
        $stmt = $this->pdo->prepare("
            SELECT COUNT(*) as count 
            FROM failed_login_attempts 
            WHERE ip_address = ? 
            AND attempt_time > DATE_SUB(NOW(), INTERVAL 1 HOUR)
        ");
        $stmt->execute([$ip]);
        $result = $stmt->fetch();
        
        return $result['count'];
    }
    
    /**
     * Clean up expired blocks
     */
    private function cleanupExpiredBlocks() {
        $stmt = $this->pdo->prepare("DELETE FROM ip_blocks WHERE block_end < NOW()");
        $stmt->execute();
    }
    
    /**
     * Get remaining attempts before block
     */
    public function getRemainingAttempts() {
        $currentCount = $this->getFailedAttemptsCount();
        return max(0, $this->maxAttempts - $currentCount);
    }
}
?> 