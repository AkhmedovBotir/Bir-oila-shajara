<?php
require_once '../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(['xato' => true, 'xabar' => 'Faqat GET so\'rovlari qabul qilinadi'], 405);
}

try {
    // Bitta oila a'zosini olish
    if (isset($_GET['id'])) {
        $id = (int)$_GET['id'];
        
        $sql = "SELECT oa.*, 
                ota.ismi as ota_ismi, ota.familiyasi as ota_familiyasi,
                ona.ismi as ona_ismi, ona.familiyasi as ona_familiyasi,
                turmush.ismi as turmush_ortogi_ismi, turmush.familiyasi as turmush_ortogi_familiyasi
                FROM oila_azolari oa
                LEFT JOIN oila_azolari ota ON oa.ota_id = ota.id
                LEFT JOIN oila_azolari ona ON oa.ona_id = ona.id
                LEFT JOIN oila_azolari turmush ON oa.turmush_ortogi_id = turmush.id
                WHERE oa.id = ?";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$id]);
        $aza = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$aza) {
            sendResponse(['xato' => true, 'xabar' => 'Oila a\'zosi topilmadi'], 404);
        }
        
        sendResponse(['muvaffaqiyat' => true, 'malumot' => $aza]);
    }
    
    // Barcha oila a'zolarini olish
    $sql = "SELECT oa.*, 
            ota.ismi as ota_ismi, ota.familiyasi as ota_familiyasi,
            ona.ismi as ona_ismi, ona.familiyasi as ona_familiyasi,
            turmush.ismi as turmush_ortogi_ismi, turmush.familiyasi as turmush_ortogi_familiyasi
            FROM oila_azolari oa
            LEFT JOIN oila_azolari ota ON oa.ota_id = ota.id
            LEFT JOIN oila_azolari ona ON oa.ona_id = ona.id
            LEFT JOIN oila_azolari turmush ON oa.turmush_ortogi_id = turmush.id
            ORDER BY oa.familiyasi, oa.ismi";
    
    $stmt = $pdo->query($sql);
    $azolar = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    sendResponse([
        'muvaffaqiyat' => true,
        'soni' => count($azolar),
        'malumot' => $azolar
    ]);
    
} catch(PDOException $e) {
    sendResponse(['xato' => true, 'xabar' => 'Ma\'lumot olishda xatolik: ' . $e->getMessage()], 500);
}
?>