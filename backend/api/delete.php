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
    // Oila a'zosining mavjudligini tekshirish
    $sql = "SELECT * FROM oila_azolari WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id]);
    $aza = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$aza) {
        sendResponse(['xato' => true, 'xabar' => 'Oila a\'zosi topilmadi'], 404);
    }
    
    // Avval bu kishini boshqa a'zolardan bog'liqliklarini olib tashlash
    $pdo->beginTransaction();
    
    // Bu kishi ota bo'lgan holatlarni NULL qilish
    $sql = "UPDATE oila_azolari SET ota_id = NULL WHERE ota_id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id]);
    
    // Bu kishi ona bo'lgan holatlarni NULL qilish
    $sql = "UPDATE oila_azolari SET ona_id = NULL WHERE ona_id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id]);
    
    // Bu kishi turmush o'rtog'i bo'lgan holatlarni NULL qilish
    $sql = "UPDATE oila_azolari SET turmush_ortogi_id = NULL WHERE turmush_ortogi_id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id]);
    
    // Rasmni o'chirish (agar mavjud bo'lsa)
    $rasm_ochirildi = false;
    if ($aza['rasm_url'] && file_exists('../' . $aza['rasm_url'])) {
        if (unlink('../' . $aza['rasm_url'])) {
            $rasm_ochirildi = true;
        }
    }
    
    // Oila a'zosini o'chirish
    $sql = "DELETE FROM oila_azolari WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id]);
    
    $pdo->commit();
    
    sendResponse([
        'muvaffaqiyat' => true,
        'xabar' => 'Oila a\'zosi muvaffaqiyatli o\'chirildi',
        'ochirilgan_malumot' => $aza,
        'rasm_ochirildi' => $rasm_ochirildi
    ]);
    
} catch(PDOException $e) {
    $pdo->rollback();
    sendResponse(['xato' => true, 'xabar' => 'Ma\'lumot o\'chirishda xatolik: ' . $e->getMessage()], 500);
}
?>