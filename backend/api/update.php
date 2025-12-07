<?php
require_once '../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    sendResponse(['xato' => true, 'xabar' => 'Faqat PUT so\'rovlari qabul qilinadi'], 405);
}

if (!isset($_GET['id'])) {
    sendResponse(['xato' => true, 'xabar' => 'ID parametri kerak'], 400);
}

$id = (int)$_GET['id'];
$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    sendResponse(['xato' => true, 'xabar' => 'Noto\'g\'ri JSON format'], 400);
}

try {
    // Oila a'zosining mavjudligini tekshirish
    $sql = "SELECT * FROM oila_azolari WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id]);
    $mavjud_aza = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$mavjud_aza) {
        sendResponse(['xato' => true, 'xabar' => 'Oila a\'zosi topilmadi'], 404);
    }
    
    // Yangilanadigan maydonlar
    $yangilanadigan_maydonlar = [];
    $qiymatlar = [];
    
    if (isset($input['ismi'])) {
        $yangilanadigan_maydonlar[] = "ismi = ?";
        $qiymatlar[] = trim($input['ismi']);
    }
    
    if (isset($input['familiyasi'])) {
        $yangilanadigan_maydonlar[] = "familiyasi = ?";
        $qiymatlar[] = trim($input['familiyasi']);
    }
    
    if (isset($input['tugilgan_sanasi'])) {
        $tugilgan_sanasi = $input['tugilgan_sanasi'];
        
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
        
        $yangilanadigan_maydonlar[] = "tugilgan_sanasi = ?";
        $qiymatlar[] = $tugilgan_sanasi;
    }
    
    if (isset($input['jinsi'])) {
        if (!in_array($input['jinsi'], ['erkak', 'ayol'])) {
            sendResponse(['xato' => true, 'xabar' => 'Jinsi faqat "erkak" yoki "ayol" bo\'lishi kerak'], 400);
        }
        $yangilanadigan_maydonlar[] = "jinsi = ?";
        $qiymatlar[] = $input['jinsi'];
    }
    
    if (isset($input['ota_id'])) {
        $ota_id = $input['ota_id'] ? (int)$input['ota_id'] : null;
        if ($ota_id && $ota_id === $id) {
            sendResponse(['xato' => true, 'xabar' => 'O\'zi o\'zining otasi bo\'la olmaydi'], 400);
        }
        if ($ota_id) {
            // Otaning mavjudligi va erkak ekanligini tekshirish
            $sql = "SELECT jinsi FROM oila_azolari WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$ota_id]);
            $ota = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!$ota || $ota['jinsi'] !== 'erkak') {
                sendResponse(['xato' => true, 'xabar' => 'Ota erkak jinsli oila a\'zosi bo\'lishi kerak'], 400);
            }
        }
        $yangilanadigan_maydonlar[] = "ota_id = ?";
        $qiymatlar[] = $ota_id;
    }
    
    if (isset($input['ona_id'])) {
        $ona_id = $input['ona_id'] ? (int)$input['ona_id'] : null;
        if ($ona_id && $ona_id === $id) {
            sendResponse(['xato' => true, 'xabar' => 'O\'zi o\'zining onasi bo\'la olmaydi'], 400);
        }
        if ($ona_id) {
            // Onaning mavjudligi va ayol ekanligini tekshirish
            $sql = "SELECT jinsi FROM oila_azolari WHERE id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$ona_id]);
            $ona = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!$ona || $ona['jinsi'] !== 'ayol') {
                sendResponse(['xato' => true, 'xabar' => 'Ona ayol jinsli oila a\'zosi bo\'lishi kerak'], 400);
            }
        }
        $yangilanadigan_maydonlar[] = "ona_id = ?";
        $qiymatlar[] = $ona_id;
    }
    
    if (isset($input['turmush_ortogi_id'])) {
        $turmush_ortogi_id = $input['turmush_ortogi_id'] ? (int)$input['turmush_ortogi_id'] : null;
        if ($turmush_ortogi_id && $turmush_ortogi_id === $id) {
            sendResponse(['xato' => true, 'xabar' => 'O\'zi o\'zining turmush o\'rtog\'i bo\'la olmaydi'], 400);
        }
        $yangilanadigan_maydonlar[] = "turmush_ortogi_id = ?";
        $qiymatlar[] = $turmush_ortogi_id;
    }
    
    if (isset($input['vafot_sanasi'])) {
        $vafot_sanasi = $input['vafot_sanasi'] ?: null;
        
        if ($vafot_sanasi) {
            if (!DateTime::createFromFormat('Y-m-d', $vafot_sanasi)) {
                sendResponse(['xato' => true, 'xabar' => 'Vafot sanasi YYYY-MM-DD formatida bo\'lishi kerak'], 400);
            }
            
            $vafot_sana_obj = new DateTime($vafot_sanasi);
            $tugilgan_sana_obj = new DateTime($mavjud_aza['tugilgan_sanasi']);
            
            if ($vafot_sana_obj <= $tugilgan_sana_obj) {
                sendResponse(['xato' => true, 'xabar' => 'Vafot sanasi tug\'ilgan sanasidan katta bo\'lishi kerak'], 400);
            }
        }
        
        $yangilanadigan_maydonlar[] = "vafot_sanasi = ?";
        $qiymatlar[] = $vafot_sanasi;
    }
    
    if (isset($input['rasm_url'])) {
        // Eski rasmni o'chirish
        $eski_rasm_ochirildi = false;
        if ($mavjud_aza['rasm_url'] && file_exists('../' . $mavjud_aza['rasm_url'])) {
            if (unlink('../' . $mavjud_aza['rasm_url'])) {
                $eski_rasm_ochirildi = true;
            }
        }
        
        $yangilanadigan_maydonlar[] = "rasm_url = ?";
        $qiymatlar[] = $input['rasm_url'] ?: null;
    }
    
    if (empty($yangilanadigan_maydonlar)) {
        sendResponse(['xato' => true, 'xabar' => 'Yangilanadigan hech qanday maydon topilmadi'], 400);
    }
    
    $qiymatlar[] = $id;
    
    $sql = "UPDATE oila_azolari SET " . implode(', ', $yangilanadigan_maydonlar) . " WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($qiymatlar);
    
    // Yangilangan ma'lumotni qaytarish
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
    $yangilangan_aza = $stmt->fetch(PDO::FETCH_ASSOC);
    
    $response = [
        'muvaffaqiyat' => true,
        'xabar' => 'Oila a\'zosi muvaffaqiyatli yangilandi',
        'malumot' => $yangilangan_aza
    ];
    
    // Agar rasm yangilangan bo'lsa, eski rasm o'chirilganligini qo'shish
    if (isset($input['rasm_url']) && isset($eski_rasm_ochirildi)) {
        $response['eski_rasm_ochirildi'] = $eski_rasm_ochirildi;
    }
    
    sendResponse($response);
    
} catch(PDOException $e) {
    sendResponse(['xato' => true, 'xabar' => 'Ma\'lumot yangilashda xatolik: ' . $e->getMessage()], 500);
}
?>