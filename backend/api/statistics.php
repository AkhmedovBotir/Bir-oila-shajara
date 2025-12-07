<?php
require_once '../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(['xato' => true, 'xabar' => 'Faqat GET so\'rovlari qabul qilinadi'], 405);
}

try {
    $statistikalar = [];
    
    // Jami oila a'zolari soni
    $sql = "SELECT COUNT(*) as jami_soni FROM oila_azolari";
    $stmt = $pdo->query($sql);
    $statistikalar['jami_oila_azolari'] = $stmt->fetch(PDO::FETCH_ASSOC)['jami_soni'];
    
    // Jinsi bo'yicha statistika
    $sql = "SELECT jinsi, COUNT(*) as soni FROM oila_azolari GROUP BY jinsi";
    $stmt = $pdo->query($sql);
    $jinsi_statistika = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $statistikalar['jinsi_boyicha'] = [];
    foreach ($jinsi_statistika as $stat) {
        $statistikalar['jinsi_boyicha'][$stat['jinsi']] = (int)$stat['soni'];
    }
    
    // Tirik va vafot etganlar statistikasi
    $sql = "SELECT 
            COUNT(CASE WHEN vafot_sanasi IS NULL THEN 1 END) as tirik_soni,
            COUNT(CASE WHEN vafot_sanasi IS NOT NULL THEN 1 END) as vafot_etgan_soni
            FROM oila_azolari";
    $stmt = $pdo->query($sql);
    $hayot_statistika = $stmt->fetch(PDO::FETCH_ASSOC);
    $statistikalar['hayot_boyicha'] = [
        'tirik' => (int)$hayot_statistika['tirik_soni'],
        'vafot_etgan' => (int)$hayot_statistika['vafot_etgan_soni']
    ];
    
    // Turmush qurganlar statistikasi
    $sql = "SELECT COUNT(*) as turmush_qurgan_soni FROM oila_azolari WHERE turmush_ortogi_id IS NOT NULL";
    $stmt = $pdo->query($sql);
    $statistikalar['turmush_qurgan_soni'] = $stmt->fetch(PDO::FETCH_ASSOC)['turmush_qurgan_soni'];
    
    // Farzandli ota-onalar statistikasi
    $sql = "SELECT 
            COUNT(DISTINCT ota_id) as otalik_qilganlar,
            COUNT(DISTINCT ona_id) as onalik_qilganlar
            FROM oila_azolari 
            WHERE ota_id IS NOT NULL OR ona_id IS NOT NULL";
    $stmt = $pdo->query($sql);
    $ota_ona_stat = $stmt->fetch(PDO::FETCH_ASSOC);
    $statistikalar['ota_ona_statistika'] = [
        'otalik_qilganlar' => (int)$ota_ona_stat['otalik_qilganlar'],
        'onalik_qilganlar' => (int)$ota_ona_stat['onalik_qilganlar']
    ];
    
    sendResponse([
        'muvaffaqiyat' => true,
        'statistikalar' => $statistikalar
    ]);
    
} catch(PDOException $e) {
    sendResponse(['xato' => true, 'xabar' => 'Statistika olishda xatolik: ' . $e->getMessage()], 500);
}
?>