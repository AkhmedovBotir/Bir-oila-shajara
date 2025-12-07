<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

$servername = "localhost";
$username = "mixmall_shajara";
$password = "%Rfg_MP9OhZ.(9oX";
$dbname = "mixmall_shajara";

try {
    $pdo = new PDO("mysql:host=$servername;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Database yaratish
    $pdo->exec("CREATE DATABASE IF NOT EXISTS $dbname CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $pdo->exec("USE $dbname");
    
    // Jadval yaratish
    $sql = "CREATE TABLE IF NOT EXISTS oila_azolari (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ismi VARCHAR(100) NOT NULL,
        familiyasi VARCHAR(100) NOT NULL,
        tugilgan_sanasi DATE NOT NULL,
        jinsi ENUM('erkak', 'ayol') NOT NULL,
        ota_id INT NULL,
        ona_id INT NULL,
        turmush_ortogi_id INT NULL,
        vafot_sanasi DATE NULL,
        rasm_url VARCHAR(500) NULL,
        yaratilgan_sana TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        yangilangan_sana TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_ota (ota_id),
        INDEX idx_ona (ona_id),
        INDEX idx_turmush_ortogi (turmush_ortogi_id),
        FOREIGN KEY (ota_id) REFERENCES oila_azolari(id) ON DELETE SET NULL,
        FOREIGN KEY (ona_id) REFERENCES oila_azolari(id) ON DELETE SET NULL,
        FOREIGN KEY (turmush_ortogi_id) REFERENCES oila_azolari(id) ON DELETE SET NULL
    ) ENGINE=InnoDB";
    
    $pdo->exec($sql);
    
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'xato' => true,
        'xabar' => 'Database ulanishida xatolik: ' . $e->getMessage()
    ]);
    exit;
}

function sendResponse($data, $status_code = 200) {
    http_response_code($status_code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function validateRequired($data, $required_fields) {
    foreach ($required_fields as $field) {
        if (!isset($data[$field]) || empty(trim($data[$field]))) {
            sendResponse([
                'xato' => true,
                'xabar' => "'{$field}' maydoni majburiy"
            ], 400);
        }
    }
}
?>