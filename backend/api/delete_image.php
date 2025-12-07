<?php
require_once '../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    sendResponse(['xato' => true, 'xabar' => 'Faqat DELETE so\'rovlari qabul qilinadi'], 405);
}

if (!isset($_GET['id'])) {
    sendResponse(['xato' => true, 'xabar' => 'ID parametri kerak'], 400);
}

$id = (int)$_GET['id'];

try {
    // Oila a'zosining mavjudligini va rasmni tekshirish
    $sql = "SELECT id, rasm_url FROM oila_azolari WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id]);
    $aza = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$aza) {
        sendResponse(['xato' => true, 'xabar' => 'Oila a\'zosi topilmadi'], 404);
    }
    
    if (!$aza['rasm_url']) {
        sendResponse(['xato' => true, 'xabar' => 'Bu oila a\'zosida rasm mavjud emas'], 400);
    }
    
    // Rasm faylini o'chirish
    $rasm_ochirildi = false;
    if (file_exists('../' . $aza['rasm_url'])) {
        if (unlink('../' . $aza['rasm_url'])) {
            $rasm_ochirildi = true;
        }
    }
    
    // Database dan rasm_url ni NULL qilish
    $sql = "UPDATE oila_azolari SET rasm_url = NULL WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id]);
    
    sendResponse([
        'muvaffaqiyat' => true,
        'xabar' => 'Rasm muvaffaqiyatli o\'chirildi',
        'aza_id' => $id,
        'rasm_ochirildi' => $rasm_ochirildi,
        'eski_rasm_url' => $aza['rasm_url']
    ]);
    
} catch(PDOException $e) {
    sendResponse(['xato' => true, 'xabar' => 'Rasm o\'chirishda xatolik: ' . $e->getMessage()], 500);
}
?> 