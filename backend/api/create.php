<?php
require_once '../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(['xato' => true, 'xabar' => 'Faqat POST so\'rovlari qabul qilinadi'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    sendResponse(['xato' => true, 'xabar' => 'Noto\'g\'ri JSON format'], 400);
}

// Majburiy maydonlarni tekshirish
validateRequired($input, ['ismi', 'familiyasi', 'tugilgan_sanasi', 'jinsi']);

$ismi = trim($input['ismi']);
$familiyasi = trim($input['familiyasi']);
$tugilgan_sanasi = $input['tugilgan_sanasi'];
$jinsi = $input['jinsi'];

// Jinsi validatsiyasi
if (!in_array($jinsi, ['erkak', 'ayol'])) {
    sendResponse(['xato' => true, 'xabar' => 'Jinsi faqat "erkak" yoki "ayol" bo\'lishi kerak'], 400);
}

// Tug'ilgan sanani tekshirish
if (!DateTime::createFromFormat('Y-m-d', $tugilgan_sanasi)) {
    sendResponse(['xato' => true, 'xabar' => 'Tug\'ilgan sanasi YYYY-MM-DD formatida bo\'lishi kerak'], 400);
}

$tugilgan_sana_obj = new DateTime($tugilgan_sanasi);
$bugungi_sana = new DateTime();
$min_sana = new DateTime('1800-01-01');

if ($tugilgan_sana_obj > $bugungi_sana) {
    sendResponse(['xato' => true, 'xabar' => 'Tug\'ilgan sanasi bugungi sanadan katta bo\'la olmaydi'], 400);
}

if ($tugilgan_sana_obj < $min_sana) {
    sendResponse(['xato' => true, 'xabar' => 'Tug\'ilgan sanasi 1800-01-01 dan kichik bo\'la olmaydi'], 400);
}

try {
    $sql = "INSERT INTO oila_azolari (ismi, familiyasi, tugilgan_sanasi, jinsi) VALUES (?, ?, ?, ?)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$ismi, $familiyasi, $tugilgan_sanasi, $jinsi]);
    
    $yangi_id = $pdo->lastInsertId();
    
    // Yaratilgan ma'lumotni qaytarish
    $sql = "SELECT * FROM oila_azolari WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$yangi_id]);
    $yangi_aza = $stmt->fetch(PDO::FETCH_ASSOC);
    
    sendResponse([
        'muvaffaqiyat' => true,
        'xabar' => 'Oila a\'zosi muvaffaqiyatli qo\'shildi',
        'malumot' => $yangi_aza
    ], 201);
    
} catch(PDOException $e) {
    sendResponse(['xato' => true, 'xabar' => 'Ma\'lumot qo\'shishda xatolik: ' . $e->getMessage()], 500);
}
?>