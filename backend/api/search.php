<?php
require_once '../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(['xato' => true, 'xabar' => 'Faqat GET so\'rovlari qabul qilinadi'], 405);
}

if (!isset($_GET['q']) || empty(trim($_GET['q']))) {
    sendResponse(['xato' => true, 'xabar' => 'Qidiruv so\'zi kerak'], 400);
}

$qidiruv_sozi = trim($_GET['q']);

try {
    $sql = "SELECT oa.*, 
            ota.ismi as ota_ismi, ota.familiyasi as ota_familiyasi,
            ona.ismi as ona_ismi, ona.familiyasi as ona_familiyasi,
            turmush.ismi as turmush_ortogi_ismi, turmush.familiyasi as turmush_ortogi_familiyasi
            FROM oila_azolari oa
            LEFT JOIN oila_azolari ota ON oa.ota_id = ota.id
            LEFT JOIN oila_azolari ona ON oa.ona_id = ona.id
            LEFT JOIN oila_azolari turmush ON oa.turmush_ortogi_id = turmush.id
            WHERE oa.ismi LIKE ? OR oa.familiyasi LIKE ? 
            OR CONCAT(oa.ismi, ' ', oa.familiyasi) LIKE ?
            ORDER BY oa.familiyasi, oa.ismi";
    
    $qidiruv_parametr = "%{$qidiruv_sozi}%";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$qidiruv_parametr, $qidiruv_parametr, $qidiruv_parametr]);
    $natijalar = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    sendResponse([
        'muvaffaqiyat' => true,
        'qidiruv_sozi' => $qidiruv_sozi,
        'topilgan_soni' => count($natijalar),
        'natijalar' => $natijalar
    ]);
    
} catch(PDOException $e) {
    sendResponse(['xato' => true, 'xabar' => 'Qidiruvda xatolik: ' . $e->getMessage()], 500);
}
?>