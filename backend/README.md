# Oila Shajarasi Backend API

Bu loyiha oila shajarasi ma'lumotlarini boshqarish uchun PHP va MySQL da yozilgan REST API hisoblanadi.

## API Endpoints

### 1. Oila a'zosini yaratish
```
POST /api/create.php
Content-Type: application/json

{
    "ismi": "Ahmad",
    "familiyasi": "Karimov",
    "tugilgan_sanasi": "1985-03-15",
    "jinsi": "erkak"
}
```

### 2. Oila a'zolarini olish
```
GET /api/read.php                # Barcha a'zolar
GET /api/read.php?id=1          # Bitta a'zo
```

### 3. Oila a'zosini yangilash
```
PUT /api/update.php?id=1
Content-Type: application/json

{
    "ota_id": 2,
    "ona_id": 3,
    "turmush_ortogi_id": 4,
    "vafot_sanasi": "2020-12-25",
    "rasm_url": "uploads/rasm_123.jpg"
}
```

### 4. Oila a'zosini o'chirish
```
DELETE /api/delete.php?id=1
```

### 5. Rasm yuklash
```
POST /api/upload.php
Content-Type: multipart/form-data

Form-data: 
- rasm = [fayl]
- aza_id = 1 (ixtiyoriy - agar berilsa, rasm avtomatik ravishda oila a'zosiga bog'lanadi)
```

**Eski rasm avtomatik o'chiriladi:** Agar `aza_id` berilsa va bu oila a'zosida oldin rasm bo'lgan bo'lsa, eski rasm avtomatik ravishda o'chiriladi.

### 6. Rasmni o'chirish (oila a'zosini o'chirmasdan)
```
DELETE /api/delete_image.php?id=1
```

Bu endpoint faqat rasmni o'chiradi, oila a'zosini emas.

### 7. Statistika olish
```
GET /api/statistics.php
```

### 8. Qidiruv
```
GET /api/search.php?q=ahmad
```

## Rasm boshqaruvi

### Rasm yuklash va yangilash
- Yangi rasm yuklanganda, agar `aza_id` berilsa, eski rasm avtomatik o'chiriladi
- Rasm URL si database ga avtomatik saqlanadi
- Rasm fayli `uploads/` papkasida saqlanadi

### Rasm o'chirish
- Oila a'zosi o'chirilganda, uning rasm fayli ham o'chiriladi
- `delete_image.php` orqali faqat rasmni o'chirish mumkin
- `update.php` da `rasm_url` ni `null` qilganda ham rasm fayli o'chiriladi

## Database Struktura

### oila_azolari jadvali:
- `id` - Asosiy kalit
- `ismi` - Ismi (majburiy)
- `familiyasi` - Familiyasi (majburiy)
- `tugilgan_sanasi` - Tug'ilgan sanasi YYYY-MM-DD formatida (majburiy)
- `jinsi` - Jinsi: 'erkak' yoki 'ayol' (majburiy)
- `ota_id` - Otasining ID si
- `ona_id` - Onasining ID si
- `turmush_ortogi_id` - Turmush o'rtog'ining ID si
- `vafot_sanasi` - Vafot sanasi YYYY-MM-DD formatida
- `rasm_url` - Rasm URL manzili
- `yaratilgan_sana` - Yaratilgan sana
- `yangilangan_sana` - Yangilangan sana

## Ishlatish

1. `config.php` faylida database ma'lumotlarini o'zgartiring
2. Web server orqali loyihani ishga tushiring
3. API endpoint lardan foydalaning

## Xatoliklar

Barcha API javoblari JSON formatida qaytariladi:
```json
{
    "xato": false,
    "muvaffaqiyat": true,
    "xabar": "Muvaffaqiyatli bajarildi",
    "malumot": {...}
}
```

Xatolik holatida:
```json
{
    "xato": true,
    "xabar": "Xatolik tavsifi"
}
```

## Rasm yuklash misoli (React Native)

```javascript
// Rasm yuklash va oila a'zosiga bog'lash
const formData = new FormData();
formData.append('rasm', imageFile);
formData.append('aza_id', familyMemberId);

const response = await fetch('your-api-url/api/upload.php', {
  method: 'POST',
  body: formData
});

const result = await response.json();
// result.aza_yangilash.yangilangan - true bo'lsa, rasm bog'landi
// result.aza_yangilash.eski_rasm_ochirildi - eski rasm o'chirilgan bo'lsa true
```

## Rasm o'chirish misoli

```javascript
// Faqat rasmni o'chirish
const response = await fetch(`your-api-url/api/delete_image.php?id=${familyMemberId}`, {
  method: 'DELETE'
});

const result = await response.json();
// result.rasm_ochirildi - rasm fayli o'chirilgan bo'lsa true
```