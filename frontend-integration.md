# Frontendni backendga ulash bo‘yicha qo‘llanma

«Zavoddan» backend API'si bilan ishlash qoidalari. Frontend (web, factory, admin — Next.js)
shu qoidalarga amal qiladi.

> Hujjat backend kodidan yozilgan (2026-12-14). Endpointlar va maydonlarning aniq ro‘yxati —
> Swagger'da: `http://localhost:3000/api/docs`. Hujjat va Swagger farq qilsa — Swagger to‘g‘ri.

---

## 1. Ulanish

| | Lokal | Prod (reja) |
|---|---|---|
| API | `http://localhost:3000/api/v1` | `https://api.zavoddan.uz/api/v1` |
| Swagger | `http://localhost:3000/api/docs` | prod'da o‘chiq |
| OpenAPI JSON | `http://localhost:3000/api/docs/openapi.json` | — |
| Rasmlar (MinIO) | `http://localhost:9000/zavoddan-public/...` | CDN |

Frontend ilovalarining manzili backend `.env`dagi `CORS_ORIGINS` ro‘yxatida bo‘lishi shart:

```
CORS_ORIGINS=http://localhost:3001,http://localhost:3002,http://localhost:3003
```

**Fayl yuklash uchun bucket CORS.** Brauzer rasmni to‘g‘ridan-to‘g‘ri MinIO/S3 ga `PUT` qiladi (4-bo‘lim),
shuning uchun bucket CORS'ida frontend manzillari uchun `PUT` metodi va `Content-Type` sarlavhasiga ruxsat
bo‘lishi kerak: lokalda `http://localhost:3001`–`3003`, prod'da `https://zavoddan.uz`,
`https://factory.zavoddan.uz`, `https://admin.zavoddan.uz`. Lokal MinIO odatda ruxsat beradi; prod'dagi
S3/CDN da buni DevOps sozlaydi. Brauzer konsolida `PUT` uchun CORS xatosi chiqsa — sababi shu.

Backendni lokal ishga tushirish:

```bash
npm run db:up            # Postgres, Redis, MinIO (Docker)
npm run migration:run
npm run seed:demo        # 15 ta demo mahsulot, bannerlar
npm run start:dev
```

---

## 2. Umumiy qoidalar

### 2.1. Pul — tiyinda
Barcha summalar **tiyinda, butun son**: `1850000` = 18 500 so‘m. Frontend summani hech qachon o‘zi
hisoblamaydi (chegirma, jami, tejash — hammasini backend beradi), faqat ko‘rsatadi:

```ts
export const formatMoney = (tiyin: number) =>
  new Intl.NumberFormat('uz-UZ').format(Math.round(tiyin / 100)) + " so'm";
```

So‘rovda summa yuborilsa ham tiyinda (masalan `factoryPrice: 1700000`, `price_max=2000000`).

### 2.2. Tillar — faqat uz va ru
Ma'lumotlar ikki tilda keladi: `nameUz` / `nameRu`, `descriptionUz` / `descriptionRu`.
Interfeys tiliga qarab tanlanadi. Foydalanuvchi tili: `GET /me` → `lang` (`uz` | `ru`).

### 2.3. Xatolar
Har qanday xato bir xil shaklda:

```json
{ "code": "OTP_INVALID", "message": "Kod noto‘g‘ri yoki muddati o‘tgan", "details": { "attemptsLeft": 2 } }
```

- `message` — foydalanuvchiga ko‘rsatish uchun (o‘zbekcha).
- `code` — mantiq uchun. Matnga emas, `code`ga tayaning.
- `details` — qo‘shimcha (validatsiya xatolari ro‘yxati, qaysi ruxsat kerak va h.k.).

Asosiy kodlar:

| HTTP | code | Ma'nosi / frontend nima qiladi |
|---|---|---|
| 400 | `VALIDATION_FAILED` | `details` — xato maydonlar ro‘yxati |
| 401 | `UNAUTHORIZED` | access token yo‘q/eskirgan → refresh qilib qayta urinish |
| 401 | `REFRESH_INVALID`, `REFRESH_REUSED` | sessiya tugagan → login sahifasi |
| 403 | `PERMISSION_DENIED` | admin'da ruxsat yo‘q; `details.required` — qaysi ruxsat |
| 403 | `USER_BLOCKED` | hisob bloklangan |
| 403 | `WRONG_CLIENT` | noto‘g‘ri ilova orqali kirilgan (masalan, xaridor sessiyasi bilan zavod paneli) |
| 404 | `NOT_FOUND` | topilmadi |
| 409 | `CONFLICT`, `INVALID_STATUS_TRANSITION` | holatga mos bo‘lmagan amal |
| 429 | `RATE_LIMITED`, `OTP_TOO_FREQUENT` | juda ko‘p so‘rov; `details.retryAfter` (soniya) |
| 500 | `INTERNAL_ERROR` | serverdagi xato |

Har bir bo‘lim o‘z kodlarini quyida keltiradi.

### 2.4. Ro‘yxatlar (pagination)
So‘rov: `?page=1&limit=20` (limit max 100). Javob:

```json
{ "items": [ ... ], "total": 134, "page": 1, "limit": 20 }
```

### 2.5. ID'lar va sanalar
- Barcha ID'lar — UUID (v7, vaqt bo‘yicha tartiblangan).
- Sanalar — ISO 8601, UTC (`2026-12-14T06:25:13.261Z`). Ko‘rsatishda Toshkent vaqti (UTC+5).
- Odamga qulay raqamlar: buyurtma `number: 1031`, jo‘natma `"1031-1"`.

### 2.6. Rate limit
Umumiy: daqiqada 120 so‘rov (IP bo‘yicha). Auth endpointlari: daqiqada 5 ta.
Javob sarlavhalarida: `x-ratelimit-limit`, `x-ratelimit-remaining`.

### 2.7. Tiplar (OpenAPI)
So‘rov tanalari va parametrlar Swagger'da to‘liq tiplangan — klientni generatsiya qiling:

```bash
npx openapi-typescript http://localhost:3000/api/docs/openapi.json -o src/schema.ts
```

> ⚠️ **Hozirgi cheklov:** ko‘pchilik endpointlarning **javob** tipi Swagger'da hali yo‘q
> (80 tadan 6 tasida bor). Shuning uchun javob tiplarini hozircha shu hujjatdagi namunalar
> asosida qo‘lda yozing. Backendga javob DTO'lari qo‘shilgach, generatsiya ularni ham beradi.

---

## 3. Autentifikatsiya

### 3.1. Kim qanday kiradi

| Ilova | `client` | Kirish |
|---|---|---|
| web | `web` | telefon + SMS kod |
| web `/tma` | `tma` | Telegram `initData` |
| factory | `factory` | telefon + SMS kod (raqam zavodga ulangan bo‘lishi shart) |
| admin | `admin` | telefon + SMS kod (raqam xodim sifatida qo‘shilgan bo‘lishi shart) |

Bitta odam bir nechta rolda bo‘lishi mumkin (zavod xodimi ham xaridor). Rol tokenda emas —
har so‘rovda backend bazadan tekshiradi.

### 3.2. Telefon + SMS kod

```http
POST /auth/otp/send
{ "phone": "+998901234567" }          // "901234567", "+998 90 123-45-67" ham qabul qilinadi

200 → { "expiresIn": 120, "retryAfter": 60 }
```

- Kod **4 xonali**, **2 daqiqa** amal qiladi, **3 ta** noto‘g‘ri urinishdan keyin yangisini so‘rash kerak.
- Bitta raqamga daqiqada 1 ta, kuniga 10 ta kod.
- Hozircha haqiqiy SMS yo‘q: dev'da kod backend logida, test rejimida — Telegram test chatida.

```http
POST /auth/otp/verify
{ "phone": "+998901234567", "code": "1234", "client": "web" }

200 → {
  "status": "ok",
  "accessToken": "eyJ...",
  "accessExpiresIn": 900,
  "refreshToken": "01a27...-....-....",
  "refreshExpiresAt": "2027-01-13T06:00:00.000Z",
  "user": { "id": "...", "phone": "+998901234567", "firstName": null, "lastName": null, "lang": "uz" }
}
```

Admin ham xuddi shu yo‘l bilan kiradi (`client: "admin"`), qo‘shimcha qadam yo‘q.

Xatolar: `OTP_INVALID` (`details.attemptsLeft`), `OTP_ATTEMPTS_EXCEEDED`, `OTP_TOO_FREQUENT`,
`OTP_DAILY_LIMIT`, `NOT_FACTORY_MEMBER` (factory), `NOT_STAFF` (admin), `USER_BLOCKED`.

Yangi raqam `web`/`tma` orqali kirsa — xaridor avtomatik yaratiladi. `factory` va `admin` orqali
faqat oldindan ulangan raqamlar kira oladi.

### 3.3. Telegram Mini App

```http
POST /auth/telegram
{ "initData": "<window.Telegram.WebApp.initData>" }
200 → { "status": "ok", ... }      // client avtomatik "tma"
```

`initData` 24 soatdan eski bo‘lsa yoki imzosi noto‘g‘ri bo‘lsa — `TELEGRAM_INIT_DATA_INVALID`.
Telegram orqali kirgan foydalanuvchida telefon bo‘lmasligi mumkin (`phone: null`).

### 3.4. Tokenlar

- **Access token** — 15 daqiqa. Har so‘rovda: `Authorization: Bearer <accessToken>`.
- **Refresh token** — 30 kun. Faqat yangi access token olish uchun.

```http
POST /auth/refresh
{ "refreshToken": "..." }
200 → { "accessToken": ..., "accessExpiresIn": 900, "refreshToken": "<YANGI>", "refreshExpiresAt": ... }
```

⚠️ **Har refresh YANGI refresh token qaytaradi, eskisi bekor bo‘ladi.** Eski token qayta
yuborilsa (`REFRESH_REUSED`) — backend buni o‘g‘irlik deb hisoblaydi va **butun sessiyani yopadi**.
Shuning uchun:

1. Bir vaqtda faqat **bitta** refresh so‘rovi ketsin (parallel 401'lar bitta umumiy Promise'ni kutsin).
2. Yangi refresh tokenni darhol saqlang.
3. 401 → refresh → so‘rovni **bir marta** qayta yuborish → yana 401 bo‘lsa login sahifasi.

```http
POST /auth/logout          (Authorization bilan)
204
```

Logout va bloklash darhol ishlaydi: backend har so‘rovda sessiyani tekshiradi.

### 3.5. Tokenni qayerda saqlash (Next.js)
Refresh token brauzer JavaScript'iga tushmasligi kerak:

- Login / refresh / logout **Next.js route handler** orqali o‘tadi (`app/api/auth/*`).
- Route handler backenddan kelgan `refreshToken`ni **httpOnly cookie**ga yozadi
  (`secure`, `sameSite: 'lax'`, `path: '/api/auth'`; `domain` ko‘rsatilMAYDI — shunda admin cookie'si
  boshqa subdomenlarga o‘tmaydi).
- Brauzerga faqat `accessToken` va `user` qaytadi; access token faqat xotirada saqlanadi.

### 3.6. Profil va rollar

```http
GET /me
200 → {
  "id": "...", "phone": "+998901234567", "firstName": "Ali", "lastName": null, "lang": "uz",
  "telegram": { "username": "ali_tg", "photoUrl": "..." } | null,
  "roles": {
    "buyer": true,
    "factory": { "id": "...", "name": "...", "slug": "...", "status": "active",
                 "canSubmitProducts": false,
                 "permissionRequestedAt": "2026-12-15T09:12:00.000Z" | null } | null,
    "staff": { "role": "admin" | "super_admin", "permissions": ["orders", "products"] } | null
  }
}
PATCH /me { "firstName"?, "lastName"?, "lang"? }
```

`roles.factory.canSubmitProducts` — zavod mahsulot kirita oladimi. `false` bo‘lsa «Mahsulot qo‘shish»
o‘rniga «Ruxsat so‘rash» tugmasini ko‘rsating (`POST /factory/permission-request`). So‘rov yuborilgan bo‘lsa
`permissionRequestedAt` to‘ladi → «So‘rov yuborilgan, admin javobini kuting». Admin huquqni yoqsa yoki
o‘chirsa `permissionRequestedAt` yana `null` bo‘ladi.

Admin ruxsat kodlari: `dashboard`, `orders`, `returns`, `refunds`, `factories`, `products`,
`payouts`, `buyers`, `catalog`, `content`, `support`. `super_admin` — hammasi.
Admin menyusini shu ro‘yxat bo‘yicha ko‘rsating (bu faqat qulaylik — haqiqiy tekshiruv backendda,
ruxsatsiz so‘rov `403 PERMISSION_DENIED` oladi).

---

## 4. Fayllar (rasm yuklash)

Fayl backend orqali emas, **to‘g‘ridan-to‘g‘ri S3'ga** yuklanadi. 3 qadam:

```http
1) POST /files/presign
   { "purpose": "product_image", "mime": "image/jpeg", "size": 524288 }
   200 → { "fileId": "...", "uploadUrl": "http://localhost:9000/...", "method": "PUT",
           "headers": { "Content-Type": "image/jpeg" }, "expiresIn": 300 }

2) PUT <uploadUrl>        (sarlavha: Content-Type — aynan presign'dagidek; tana: faylning o‘zi)

3) POST /files/{fileId}/complete
   200 → { "id": "...", "url": "...jpg", "sizes": { "320": "..._320.webp", "640": "...", "1280": "..." } }
```

So‘ng `fileId` kerakli joyga yuboriladi (`imageFileIds`, `imageFileId`).

| purpose | Kim yuklaydi | Turlar | Max |
|---|---|---|---|
| `product_image` | zavod | jpeg, png, webp | 10 MB |
| `factory_document` | zavod, admin | pdf, jpeg, png, webp | 10 MB |
| `banner` | admin | jpeg, png, webp | 10 MB |
| `category_icon` | admin | jpeg, png, webp | 2 MB |
| `review_photo`, `return_photo` | xaridor | jpeg, png, webp | 10 MB |

- `uploadUrl` 5 daqiqa amal qiladi. `size` aynan fayl hajmi bo‘lishi kerak — aks holda S3 rad etadi.
- WebP o‘lchamlar fonda bir necha soniyada tayyor bo‘ladi; tayyor bo‘lguncha `url` (asl rasm) ishlatiladi.
- Ko‘rsatishda: kartochka — `sizes["320"]`, mahsulot sahifasi — `sizes["640"]` / `sizes["1280"]`.

Rasm obyekti hamma joyda bir xil: `{ "id", "url", "sizes": { "320", "640", "1280" } }`.

---

## 5. Xaridor (web)

### 5.1. Bosh sahifa: hero slayder va bannerlar

Hero — **slayder (swiper)**: unda istalgancha slayd bo‘ladi, admin ularni qo‘shadi, o‘chiradi va tartibini
o‘zgartiradi. Frontend kelgan massivni **tartibi bo‘yicha** ko‘rsatadi (birinchisi — birinchi slayd).

```http
GET /banners?placement=home_hero        // home_hero (slayder) | home_side | catalog
200 → [ { "id", "title" | null, "subtitle" | null, "badge" | null, "placement", "sort",
          "link": { "type": "category" | "factory" | "product" | "url", "value": "toqimachilik" } | null,
          "image": { "url", "sizes": { "320", "640", "1280" } }, "startsAt", "endsAt" } ]
POST /banners/{id}/click                 // slayd bosilganda (statistika), 204
```

- Faqat hozir ko‘rinadigan slaydlar keladi (yashirin, muddati boshlanmagan yoki tugaganlari kelmaydi).
- **`title` bo‘sh bo‘lishi mumkin** — unda slayd faqat rasm, matnsiz ko‘rsatiladi.
- **`link: null`** — slayd bosilmaydi. `link.type: "category"` → `/catalog/{value}`, `"url"` → `value`ga o‘tish.
- Massiv bo‘sh bo‘lsa — hero blokini yashiring. 1 ta slayd bo‘lsa — avtomatik aylantirish va nuqtalar kerak emas.
- Rasm: kompyuterda `sizes["1280"]`, telefonda `sizes["640"]`.

### 5.2. Katalog

```http
GET /categories
200 → [ { "id", "slug", "nameUz", "nameRu", "icon": "url" | null, "sort",
          "children": [ ...shu shakl... ] } ]
```

```http
GET /products?q=&category=&factory=&price_min=&price_max=&in_stock=true&sort=&page=&limit=
```

| Parametr | |
|---|---|
| `q` | qidiruv; xato yozilsa ham topadi («shampn» → shampun) |
| `category` | slug yoki id; **ichki bo‘limlar ham kiradi** |
| `factory` | slug yoki id |
| `price_min`, `price_max` | tiyinda |
| `in_stock` | `true` — faqat mavjudlari |
| `sort` | `popular` (standart) · `new` · `price` · `-price` · `rating` |

```json
{ "items": [ {
    "id": "...", "slug": "kungaboqar-yogi", "nameUz": "...", "nameRu": "...",
    "variantId": "...",                 // eng arzon variant
    "salePrice": 1000000, "marketPrice": 1100000, "discountPercent": 9,
    "inStock": true, "rating": 4.8, "ratingCount": 214, "soldCount": 1284,
    "factory": { "id", "name", "slug" },
    "image": { "url", "sizes" } | null
  } ], "total": 15, "page": 1, "limit": 20 }
```

Kartochkadagi narx — **eng arzon variant** narxi. Bir nechta variantli mahsulotda «… so‘mdan» deb yozing.

### 5.3. Mahsulot

```http
GET /products/{slug}
200 → {
  "id", "slug", "nameUz", "nameRu", "descriptionUz", "descriptionRu", "attributes": { "Qadoq": "..." },
  "rating", "ratingCount", "soldCount",
  "factory": { "id", "name", "slug", "rating", "region" },
  "breadcrumb": [ { "id", "slug", "nameUz", "nameRu" } ],   // yuqoridan pastga
  "images": [ { "id", "url", "sizes" } ],
  "variants": [ { "id", "name": "1 l", "sku", "salePrice", "marketPrice", "discountPercent",
                  "available": 120, "weightG" } ],
  "priceHistory": [ { "variantId", "salePrice", "at" } ]     // so‘nggi 180 kun
}
```

Savatga **variant** qo‘shiladi (`variants[].id`), mahsulot emas.

Zavod do‘koni: `GET /factories/{slug}`, `GET /factories/{slug}/products` (filtrlar `/products` bilan bir xil).

### 5.4. Savat (mehmon ham ishlata oladi)

Kirmagan foydalanuvchi uchun savat `X-Cart-Token` sarlavhasi bilan aniqlanadi:

1. Birinchi `POST /cart/items` javobida `cartToken` keladi → localStorage'ga saqlang.
2. Keyingi barcha `/cart` so‘rovlarida `X-Cart-Token: <cartToken>` yuboring.
3. Foydalanuvchi kirgach: `POST /cart/merge { "cartToken": "..." }` → mehmon savati uning savatiga
   qo‘shiladi; localStorage'dagi tokenni o‘chiring.
4. Kirgan foydalanuvchi uchun `X-Cart-Token` kerak emas (Authorization yetarli).

```http
GET    /cart
POST   /cart/items              { "variantId", "qty"?: 1 }     // bor bo‘lsa miqdor qo‘shiladi
PATCH  /cart/items/{variantId}  { "qty"?, "isSelected"? }
DELETE /cart/items/{variantId}

200 → {
  "cartToken": "..." | null,
  "groups": [ {                                  // har zavod — alohida jo‘natma bo‘ladi
    "factory": { "id", "name" },
    "items": [ { "variantId", "productId", "slug", "nameUz", "nameRu", "variantName",
                 "qty", "isSelected", "salePrice", "marketPrice", "lineTotal", "available",
                 "problem": null | "out_of_stock" | "not_enough_stock" | "unavailable",
                 "image": { "url", "sizes" } | null } ]
  } ],
  "summary": { "selectedCount", "itemsTotal", "marketTotal", "savingsTotal", "deliveryTotal": 0, "grandTotal" }
}
```

- `problem` bo‘lsa — qatorni ogohlantirish bilan ko‘rsating; bunday savat bilan buyurtma berib bo‘lmaydi.
- Buyurtmaga faqat `isSelected: true` qatorlar kiradi.
- Yetkazib berish hozircha bepul (`deliveryTotal: 0`) — narxni zavod o‘zi to‘laydi.
- Limit: 100 xil mahsulot, har biridan 999 tagacha.

### 5.5. Rasmiylashtirish va buyurtma

Manzillar: `GET/POST /me/addresses`, `PATCH/DELETE /me/addresses/{id}`
(`region`, `district`, `street`, `house?`, `apartment?`, `landmark?`, `lat?`, `lng?`,
`recipientName`, `recipientPhone`, `isDefault?`).

```http
POST /checkout/preview      (Authorization)
200 → { "shipments": [ { "factory", "items", "itemsTotal" } ], "problems": [...],
        "canOrder": true, "summary": { ... } }
```

```http
POST /orders
Idempotency-Key: 3f8c2a1e-...          // MAJBURIY: har yangi buyurtma uchun crypto.randomUUID()
{ "addressId": "...", "paymentMethod": "cash" | "payme" | "click", "source"?: "web" | "tma", "comment"? }
201 → buyurtma (5.6-dagi shakl)
```

- **`Idempotency-Key`**: tugma ikki marta bosilsa yoki tarmoq uzilib qayta yuborilsa — o‘sha kalit
  bilan **o‘sha buyurtma** qaytadi, ikkinchisi yaratilmaydi. Kalitni «Buyurtma berish» bosilganda bir
  marta yarating va qayta urinishlarda o‘shani yuboring.
- Xatolar: `CART_EMPTY`, `CART_HAS_PROBLEMS` (`details.items` — qaysi mahsulot va nima muammo),
  `IDEMPOTENCY_KEY_REQUIRED`.
- Buyurtma yaratilgach tanlangan qatorlar savatdan o‘chadi.
- **Naqd** → buyurtma darhol `confirmed`. **Payme/Click** → `created`, 30 daqiqa ichida to‘lanmasa
  avtomatik bekor bo‘ladi (5.6.1).
- Payme yoki Click backendda sozlanmagan bo‘lsa (`.env` da kalit yo‘q) → `422 PAYMENT_METHOD_UNAVAILABLE`:
  «Bu to‘lov usuli hozircha ishlamayapti — boshqasini tanlang».

### 5.6. Buyurtmalarim

```http
GET /orders?status=&page=&limit=
200 → { "items": [ { "id", "number", "status", "paymentMethod", "paymentStatus", "grandTotal", "savingsTotal",
                     "createdAt", "shipments": [ { "id", "number", "status", "factory": "nomi" } ] } ], "total", ... }

GET /orders/{id}
200 → {
  "id", "number": 1031, "status", "source", "paymentMethod", "paymentStatus",
  "payment": { "id", "provider", "status", "amount", "expiresAt", "paidAt",
               "redirectUrl": "https://checkout.paycom.uz/..." | null },
  "totals": { "itemsTotal", "marketTotal", "savingsTotal", "deliveryTotal", "grandTotal" },
  "address": { ... }, "comment", "cancelReason", "createdAt",
  "canCancel": true,
  "shipments": [ { "id", "number": "1031-1", "status", "factory": { "id", "name", "slug" },
                   "itemsTotal", "deliveredAt", "cancelReason",
                   "items": [ { "id", "variantId", "name", "qty", "salePrice", "marketPrice", "lineTotal", "returnedQty" } ] } ],
  "history": [ { "entity": "order" | "1031-1", "from", "to", "by", "note", "at" } ]
}
POST /orders/{id}/cancel { "reason"? }       // faqat canCancel: true bo‘lsa
```

| Buyurtma holati | Ma'nosi |
|---|---|
| `created` | yaratildi, karta to‘lovi kutilmoqda |
| `confirmed` | naqd, tasdiqlangan |
| `paid` | karta orqali to‘langan |
| `in_progress` | kamida bitta zavod ishlayapti |
| `completed` | hammasi yetkazildi (bekor qilinganlardan tashqari) |
| `cancelled` | bekor qilindi |

| Jo‘natma holati | |
|---|---|
| `new` | zavod hali ko‘rmagan |
| `accepted` | zavod qabul qildi |
| `ready` | qadoqlandi |
| `shipped` | yo‘lda |
| `delivered` | yetkazildi |
| `cancelled` | bekor qilindi (`cancelReason`) |

Xaridor faqat **hech bir zavod qabul qilmaguncha** bekor qila oladi (`ORDER_NOT_CANCELLABLE`).

#### 5.6.1. Karta bilan to‘lov (Payme / Click)

```http
POST /orders  { ..., "paymentMethod": "payme" }
201 → { "id", "status": "created", "paymentStatus": "pending",
        "payment": { "provider": "payme", "status": "created", "amount": 3700000,
                     "expiresAt": "2026-12-15T10:30:00.000Z", "paidAt": null,
                     "redirectUrl": "https://checkout.paycom.uz/bT1...==" }, ... }

POST /orders/{id}/pay              // havolani qayta olish («To‘lash» tugmasi buyurtma sahifasida)
200 → { "url": "https://checkout.paycom.uz/...", "expiresAt": "2026-12-15T10:30:00.000Z" }
409 ORDER_NOT_PAYABLE              // to‘langan, bekor qilingan yoki muddati o‘tgan
```

Oqim:
1. Buyurtma yaratilgach `payment.redirectUrl` ga yo‘naltiring (`window.location.href = ...`;
   Telegram Mini App'da — `Telegram.WebApp.openLink(url)`).
2. Xaridor Payme/Click sahifasida to‘laydi. Pulni **provayder backendga o‘zi xabar qiladi** (webhook) —
   frontend hech narsa yubormaydi.
3. Provayder xaridorni `/orders/{id}` sahifasiga qaytaradi (web ilovada shu yo‘l bo‘lishi kerak).
   Sahifa `GET /orders/{id}` ni so‘raydi: `paymentStatus` hali `pending` bo‘lsa — «To‘lov tekshirilmoqda»
   ko‘rsating va 3–5 soniyada bir qayta so‘rang (1–2 daqiqagacha). Natija:
   - `status: "paid"`, `paymentStatus: "paid"` → «To‘lov qabul qilindi».
   - `status: "created"` va `payment.redirectUrl` bor → to‘lov o‘tmadi, «Qayta to‘lash» tugmasi
     (`redirectUrl` yoki `POST /orders/{id}/pay`).
   - `status: "cancelled"` → muddati o‘tdi yoki bekor qilindi.
4. `payment.expiresAt` gacha teskari sanoq ko‘rsatish mumkin (30 daqiqa). O‘tgach buyurtma avtomatik
   bekor bo‘ladi, zaxira bo‘shaydi.

| `payment.status` | Ma'nosi |
|---|---|
| `created` | to‘lov kutilmoqda |
| `pending` | xaridor provayder sahifasida to‘layapti (tranzaksiya ochilgan) |
| `paid` | to‘landi (`paidAt`) |
| `cancelled` | to‘lanmadi — muddati o‘tdi yoki buyurtma bekor qilindi |
| `refunded` | pul qaytarildi |

`redirectUrl` faqat to‘lash mumkin bo‘lganda keladi, boshqa holatda `null`. Zavodlar karta buyurtmasini
**faqat to‘langandan keyin** ko‘radi va 48 soatlik tayyorlash muddati shundan boshlanadi.

### 5.7. Boshqa

```http
GET    /me/favorites                      → [ { "variantId", "slug", "nameUz", "nameRu", "variantName",
                                                "salePrice", "marketPrice", "priceDropped", "available" } ]
POST   /me/favorites { "variantId" }
DELETE /me/favorites/{variantId}

POST /products/{productId}/subscribe-stock { "variantId" }     // «Kelganda xabar ber»
POST /product-requests { "query", "comment"?, "phone"? }        // «Shu mahsulot kerak»; mehmon uchun phone majburiy

GET   /me/notification-preferences  → [ { "type", "telegram", "sms", "inapp" } ]   // 9 tur
PATCH /me/notification-preferences { "items": [ { "type", "telegram", "sms", "inapp" } ] }
```

---

## 6. Zavod paneli (factory)

Barcha so‘rovlar `client: "factory"` sessiyasi bilan. `factory_id` backend tomonida aniqlanadi —
frontend uni yubormaydi.

### 6.1. Mahsulotlar

```http
GET /factory/products?status=&page=&limit=
GET /factory/products/{id}
POST /factory/products
{
  "categoryId": "...",                    // faqat oxirgi (ichki bo‘limi yo‘q) kategoriya
  "nameUz": "...", "nameRu": "...",       // ikkalasi majburiy
  "descriptionUz"?, "descriptionRu"?, "attributes"?: { "Hajm": "1 l" },
  "variants": [ { "name": "1 l", "factoryPrice": 1700000, "stockQty"?: 50, "sku"?, "barcode"?, "weightG"? } ],
  "imageFileIds"?: [ "...", "...", "..." ]
}
PATCH /factory/products/{id}        // xuddi shu maydonlar, hammasi ixtiyoriy
POST  /factory/products/{id}/submit    // «Adminga yuborish»
POST  /factory/products/{id}/withdraw  // tekshiruvdan qaytarib olish
```

| Holat | Zavod nima qila oladi |
|---|---|
| `draft` | erkin tahrirlash, yuborish |
| `review` | faqat «qaytarib olish» (`PRODUCT_IN_REVIEW`) |
| `active` | tahrirlash → o‘zgarish `pendingChanges`ga tushadi, eski versiya sotuvda qoladi; keyin «yuborish» |
| `rejected`, `archived` | tahrirlab bo‘lmaydi (`PRODUCT_NOT_EDITABLE`) |

- `variants` — **to‘liq ro‘yxat**: yuborilmagan variant o‘chiriladi. Mavjud variantni o‘zgartirish uchun uning `id`sini yuboring.
- Yuborishda tekshiriladi: ikkala tildagi nom, kamida 1 variant, **kamida 3 ta foto** (`PRODUCT_INCOMPLETE`, `details.missing`).
- Mahsulot kiritish huquqi yo‘q → `403 PRODUCT_SUBMIT_DISABLED` → «Yangi mahsulot» o‘rniga
  «Ruxsat so‘rash» tugmasi: `POST /factory/permission-request`.
- `GET /factory/products/{id}` → `lastModeration: { action, comment, at }` — admin qaytargan bo‘lsa izohini ko‘rsating.

### 6.2. Qoldiq

```http
POST /factory/stock-movements { "variantId", "delta": 50 | -10, "note"? }
201 → { "variantId", "stockQty", "reservedQty", "available" }
GET  /factory/stock-movements?variantId=&page=&limit=
```

Qoldiq admin tasdig‘isiz o‘zgaradi. Band qilinganidan kamga tushirib bo‘lmaydi (`STOCK_INSUFFICIENT`).

### 6.3. Buyurtmalar (jo‘natmalar)

```http
GET /factory/shipments?status=&page=&limit=
GET /factory/shipments/{id}
200 → { "id", "number", "status", "createdAt", "readyDeadline", "deliveredAt", "cancelReason",
        "paymentMethod", "comment", "totals": { "itemsTotal", "factoryTotal" },
        "buyer": { "name", "phone", "address" },
        "items": [ { "name", "qty", "factoryPrice", "salePrice", ... } ] }

POST /factory/shipments/{id}/confirm    new → accepted
POST /factory/shipments/{id}/pack       accepted → ready
POST /factory/shipments/{id}/ship       ready → shipped (mahsulot qoldiqdan yechiladi)
POST /factory/shipments/{id}/deliver    shipped → delivered
POST /factory/shipments/{id}/cancel     { "reason" }   (new / accepted holatida)
```

- Har amal yangilangan jo‘natmani qaytaradi. Ro‘yxatda yo‘q o‘tish → `409 INVALID_STATUS_TRANSITION`.
- **Xaridor kontakti:** `new` holatida faqat ism (`phone: null, address: null`). Qabul qilingandan keyin
  to‘liq telefon va manzil keladi; yetkazilgandan 30 kun o‘tgach yana yashiriladi.
- To‘lanmagan karta buyurtmalari zavodga ko‘rinmaydi.
- `readyDeadline` — jo‘natish muddati (48 soat); o‘tib ketsa qizil bilan belgilang.
- Naqd buyurtmada pulni zavod kuryeri oladi.

---

## 7. Admin paneli (admin)

Barcha so‘rovlar `client: "admin"` sessiyasi bilan. Har bo‘limga qavs ichidagi ruxsat kerak.

### 7.1. Mahsulotlar tekshiruvi (`products`)

```http
GET  /admin/products?status=review&factoryId=&q=&page=&limit=   // review — o‘zgarish kutayotgan faol mahsulotlar ham
GET  /admin/products/{id}
200 → {
  "id", "slug", "status", "factory", "category",
  "live": { ...joriy holat... },
  "pendingChanges": { "state": "draft" | "review", "data": { ... } } | null,
  "images": [ ... ],
  "pricing": [ { "variantId", "factoryPrice", "markupPercent", "markupSource", "salePrice",
                 "marketPrice", "discountPercent",
                 "problems": [ "market_price_missing" | "below_market_gap" | "markup_out_of_range" | "markup_missing" ] } ],
  "history": [ { "action", "comment", "actorId", "at" } ]
}
PATCH /admin/products/{id}  { "variants"?: [ { "id", "marketPrice"?, "markupPercent"?: number | null } ], "archived"? }
POST  /admin/products/{id}/approve                              // «Qo‘shish»
POST  /admin/products/{id}/request-changes { "comment" }       // izoh bilan qaytarish
POST  /admin/products/{id}/reject          { "comment" }
```

- Sotuv narxi = zavod narxi × (1 + ustama), 500 so‘mga yaxlitlanadi — backend hisoblaydi.
- **Bozor narxini admin kiritadi.** «Qo‘shish» faqat har variantda `problems` bo‘sh bo‘lsa o‘tadi,
  aks holda `409 PRICE_RULES_FAILED` (`details.variants`). `pricing` asosida tugmani oldindan bloklang.

### 7.2. Katalog (`catalog`)

```http
GET/POST /admin/categories           { "parentId"?, "nameUz", "nameRu", "slug"?, "iconFileId"?, "sort"?, "isActive"? }
PATCH/DELETE /admin/categories/{id}
GET /admin/markup-rules?scope=        // global | category | factory | product
POST /admin/markup-rules              { "scope", "scopeId"?, "markupPercent": 22, "roundTo"?, "priority"?, "isActive"? }
PATCH/DELETE /admin/markup-rules/{id}
```

Xatolar: `CATEGORY_NOT_EMPTY`, `CATEGORY_HAS_PRODUCTS`, `CATEGORY_CYCLE`, `MARKUP_OUT_OF_RANGE` (8–40%).

### 7.3. Zavodlar (`factories`)

```http
GET   /admin/factories?status=&q=&page=&limit=
GET   /admin/factories/{id}            // a'zolar (telefonlar) bilan
PATCH /admin/factories/{id}  { "canSubmitProducts"?, "status"?: "active" | "paused" | "blocked", "deliveryFee"? }
```

### 7.4. Buyurtmalar (`orders`)

```http
GET   /admin/orders?status=&q=&factoryId=&overdue=&page=&limit=   // q — buyurtma raqami yoki telefon
GET   /admin/orders/counts?q=&factoryId=                  // tablar uchun sonlar
GET   /admin/orders/{id}                                  // + buyer, factoryTotal, markupTotal
PATCH /admin/shipments/{id}  { "status", "note"? }        // bekor qilishda note majburiy
POST  /admin/orders/{id}/cancel { "reason" }               // hech bir yuk yo‘lga chiqmagan bo‘lsa
```

Ro‘yxat qatori (`GET /admin/orders`) xaridor buyurtmalaridagi maydonlardan tashqari quyidagilarni ham beradi:

```json
{ "id": "...", "number": 1031, "status": "confirmed", "paymentMethod": "cash", "paymentStatus": "pending",
  "grandTotal": 3700000, "savingsTotal": 400000, "createdAt": "...",
  "shipments": [ { "id", "number": "1031-1", "status": "new", "factory": "Zavod nomi" } ],
  "buyer": { "id": "...", "phone": "+998901234567", "name": "Ali Valiyev" | null },
  "markupTotal": 700000,
  "overdue": true }
```

- `markupTotal` — platforma ustamasi, bekor qilinmagan barcha yuklar bo‘yicha, tiyin (backend hisoblaydi).
- `overdue: true` — kamida bitta yukning tayyorlash muddati (`readyDeadline`) o‘tgan va u hali
  `new` yoki `accepted` holatida. `?overdue=true` faqat shunday buyurtmalarni qaytaradi.

```http
GET /admin/orders/counts?q=&factoryId=
200 → { "all": 120, "created": 3, "confirmed": 10, "paid": 7, "in_progress": 25,
        "completed": 70, "cancelled": 5, "overdue": 4 }
```

Sonlar `q` va `factoryId` filtrlarini hisobga oladi (ro‘yxat bilan bir xil), holat bo‘yicha esa hammasini beradi.

### 7.4.1. Narx sozlamalari

```http
GET   /admin/settings/pricing                 // har qanday xodim
200 → { "markupMin": 8, "markupMax": 40, "marketGapMin": 5, "priceRounding": 50000 }

PATCH /admin/settings/pricing                 // faqat super_admin, audit jurnaliga yoziladi
{ "markupMax": 35 }                           // istalgan maydonlar
200 → yangilangan to‘liq obyekt
```

- `markupMin` / `markupMax` — ustama chegaralari, %. `marketGapMin` — sotuv narxi bozor narxidan kamida
  shuncha % arzon bo‘lishi kerak. `priceRounding` — standart yaxlitlash qadami, tiyin (50000 = 500 so‘m).
- Xatolar: `403 PERMISSION_DENIED` (super admin emas), `400 VALIDATION_FAILED`
  (masalan, `markupMin` > `markupMax`).

### 7.5. Bannerlar va hero slayder (`content`)

```http
GET    /admin/banners?placement=home_hero          // tartib bo‘yicha, + views, clicks, effective
POST   /admin/banners  { "imageFileId", "placement",
                         "title"?, "subtitle"?, "badge"?, "linkType"?, "linkValue"?,
                         "startsAt"?, "endsAt"?, "sort"?, "status"?: "active" | "draft" }
PATCH  /admin/banners/{id}                         // istalgan maydon; rasm almashtirish — yangi imageFileId
DELETE /admin/banners/{id}
PUT    /admin/banners/reorder  { "placement": "home_hero", "ids": ["...", "...", "..."] }
```

Hero slayderini boshqarish:
- **Slayd qo‘shish:** rasmni yuklash (`POST /files/presign`, `purpose: "banner"` → PUT → complete) →
  `POST /admin/banners` (`placement: "home_hero"`). Yangi slayd **oxiriga** qo‘shiladi va darhol
  ko‘rinadi (`status` standart `active`).
- **Faqat rasm:** `title` va havolasiz yuborish mumkin. Havola kerak bo‘lsa — `linkType` va `linkValue` **birga**.
- **O‘chirish:** `DELETE`. **Vaqtincha yashirish:** `PATCH { "status": "draft" }`.
- **Tartib:** sudrab almashtirilgandan keyin `PUT /admin/banners/reorder` — `ids` yangi tartibda
  (birinchisi — birinchi slayd).
- **Muddatli reklama:** `startsAt` / `endsAt` — o‘z vaqtida o‘zi chiqadi va o‘zi yo‘qoladi.

Javobdagi `effective`: `hidden` | `scheduled` | `live` | `ended` — sayt hozir nima ko‘rsatayotgani.

---

## 8. Hali tayyor bo‘lmaganlar

Bular backendda keyingi bosqichlarda qo‘shiladi — frontend hozircha joyini qoldiradi:

- Zavod arizasi formasi (`POST /factory-applications`) va admin'da arizalar
- Bildirishnomalar ro‘yxati (`GET /me/notifications`), Telegram/SMS yuborish
- Sharhlar (`POST /reviews`), murojaatlar (support)
- Qaytarish va refund, zavodga haftalik to‘lovlar, moliya hisobotlari
- Admin: dashboard, xaridorlar, adminlar va ruxsatlar, sozlamalar, audit
- Zavod: dashboard, hisobga raqam ulash, rekvizitlar, hujjatlar
- Swagger'da javob tiplari (2.7-band)

Yangi endpoint kerak bo‘lsa yoki javobda maydon yetishmasa — backendga yozing, frontendda vaqtinchalik
yechim to‘qimang.
