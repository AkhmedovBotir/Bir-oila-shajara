<?php
require_once '../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(['xato' => true, 'xabar' => 'Faqat POST so\'rovlari qabul qilinadi'], 405);
}

if (!isset($_FILES['rasm']) || $_FILES['rasm']['error'] !== UPLOAD_ERR_OK) {
    sendResponse(['xato' => true, 'xabar' => 'Rasm yuklashda xatolik'], 400);
}

$file = $_FILES['rasm'];
$upload_dir = '../uploads/';

// Papka yaratish
if (!file_exists($upload_dir)) {
    mkdir($upload_dir, 0755, true);
}

// Fayl turini tekshirish
$allowed_types = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
$file_info = finfo_open(FILEINFO_MIME_TYPE);
$file_type = finfo_file($file_info, $file['tmp_name']);
finfo_close($file_info);

if (!in_array($file_type, $allowed_types)) {
    sendResponse(['xato' => true, 'xabar' => 'Faqat JPEG, PNG, GIF, WebP formatlaridagi rasmlar qabul qilinadi'], 400);
}

// Fayl hajmini tekshirish (5MB)
$max_size = 5 * 1024 * 1024;
if ($file['size'] > $max_size) {
    sendResponse(['xato' => true, 'xabar' => 'Fayl hajmi 5MB dan oshmasligi kerak'], 400);
}

// Noyob fayl nomini yaratish
$extension = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = 'rasm_' . time() . '_' . uniqid() . '.' . $extension;
$filepath = $upload_dir . $filename;

// Faylni saqlash
if (move_uploaded_file($file['tmp_name'], $filepath)) {
    $file_url = 'uploads/' . $filename;
    
    // Agar oila a'zosi ID si berilgan bo'lsa, uni yangilash
    $aza_id = isset($_POST['aza_id']) ? (int)$_POST['aza_id'] : null;
    $update_result = null;
    $eski_rasm_ochirildi = false;
    
    if ($aza_id) {
        try {
            // Oila a'zosining mavjudligini va eski rasmni tekshirish
            $sql = "SELECT id, rasm_url FROM oila_azolari WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$aza_id]);
            $aza = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($aza) {
                // Eski rasmni o'chirish
                if ($aza['rasm_url'] && file_exists('../' . $aza['rasm_url'])) {
                    if (unlink('../' . $aza['rasm_url'])) {
                        $eski_rasm_ochirildi = true;
                    }
                }
                
                // Rasm URL sini yangilash
                $sql = "UPDATE oila_azolari SET rasm_url = ? WHERE id = ?";
                $stmt = $pdo->prepare($sql);
                $stmt->execute([$file_url, $aza_id]);
                
                $update_result = [
                    'aza_id' => $aza_id,
                    'yangilangan' => true,
                    'eski_rasm_ochirildi' => $eski_rasm_ochirildi
                ];
            } else {
                $update_result = [
                    'aza_id' => $aza_id,
                    'yangilangan' => false,
                    'xabar' => 'Oila a\'zosi topilmadi'
                ];
            }
        } catch(PDOException $e) {
            $update_result = [
                'aza_id' => $aza_id,
                'yangilangan' => false,
                'xabar' => 'Database yangilashda xatolik: ' . $e->getMessage()
            ];
        }
    }
    
    $response = [
        'muvaffaqiyat' => true,
        'xabar' => 'Rasm muvaffaqiyatli yuklandi',
        'fayl_url' => $file_url,
        'fayl_nomi' => $filename
    ];
    
    if ($update_result) {
        $response['aza_yangilash'] = $update_result;
    }
    
    sendResponse($response);
} else {
    sendResponse(['xato' => true, 'xabar' => 'Faylni saqlashda xatolik'], 500);
}
?>