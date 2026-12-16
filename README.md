# zavoddan-frontend

«Zavoddan» marketpleysining frontend monoreposi: npm workspaces + Turborepo, Next.js 16 (App Router),
TypeScript 6 (strict), Tailwind CSS 4.

Backend bilan ishlash qoidalari — **[`frontend-integration.md`](./frontend-integration.md)**
(tiyindagi pul, xato formati, token rotatsiyasi, X-Cart-Token, Idempotency-Key, fayl yuklash).

## Tuzilma

```
apps/
  web/        xaridor sayti + /tma (Telegram Mini App)   http://localhost:3001
  factory/    zavod paneli                               http://localhost:3002
  admin/      admin paneli                               http://localhost:3003
packages/
  ui/         dizayn tizimi: Button, Input, FormField, Card, Badge, Spinner, OtpInput, Logo…
  api/        backend klienti (openapi-fetch), ApiError, qo‘lda yozilgan javob tiplari, TanStack Query
  auth/       login/refresh: route handler'lar, useAuth(), proxy shabloni, umumiy login UI
  i18n/       uz (asosiy) / ru matnlar
  utils/      formatMoney, formatPhone, normalizePhone, formatDate
  config/     tsconfig, ESLint, Prettier, Tailwind preset (dizayn tokenlari)
```

Ichki paketlar build qilinmaydi — Next.js ularni manba koddan o‘zi kompilyatsiya qiladi
(`transpilePackages`).

## O‘rnatish va ishga tushirish

Node 24 va npm 11 kerak.

```bash
npm install
npm run dev                          # uchala ilova birga
npm run dev -- --filter=admin        # faqat bittasi
```

> npm'da turbo argumentlari `--` dan keyin yoziladi: `npm run build -- --filter=admin`.

Muhit o‘zgaruvchilari (`apps/*/.env.example`). Berilmasa lokal backend ishlatiladi; boshqa manzil
uchun `.env.example` ni `.env.local` ga nusxalang:

```
API_URL=http://localhost:3000                 # server: /api/auth/* route handler'lari
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1   # brauzer
```

Backend `.env` dagi `CORS_ORIGINS` ga uchala manzil qo‘shilgan bo‘lishi kerak:

```
CORS_ORIGINS=http://localhost:3001,http://localhost:3002,http://localhost:3003
```

Lokal backendda SMS kod backend terminalida chiqadi (`OTP for +998…: 1234`).

## Buyruqlar (butun repo)

|                     |                                                         |
| ------------------- | ------------------------------------------------------- |
| `npm run build`     | build (o‘zgarmagan ilovalar Turborepo keshidan olinadi) |
| `npm run lint`      | ESLint (`any` taqiqlangan, ogohlantirish ham xato)      |
| `npm run typecheck` | TypeScript                                              |
| `npm run test`      | Vitest (utils, api, auth)                               |
| `npm run format`    | Prettier                                                |

## Backend tiplarini qayta generatsiya qilish

Backend ishlab turgan bo‘lishi kerak:

```bash
npm run generate -w @zavoddan/api
# boshqa manzil: OPENAPI_URL=https://… npm run generate -w @zavoddan/api
```

Natija — `packages/api/src/schema.ts` (qo‘lda o‘zgartirilmaydi). Swagger'da hozircha ko‘pchilik
**javob** tiplari yo‘q, shuning uchun ular `packages/api/src/types/` da qo‘lda yozilgan.

## Autentifikatsiya qanday ishlaydi

- Brauzer backendning `/auth/*` endpointlariga to‘g‘ridan-to‘g‘ri emas, o‘z ilovasining
  `app/api/auth/[action]` route handler'i orqali murojaat qiladi: `send`, `verify`, `2fa` (admin),
  `telegram` (web), `refresh`, `logout`.
- Refresh token — httpOnly cookie'da (`path=/api/auth`, `sameSite=lax`, prod'da `secure`,
  `domain` yo‘q). Brauzerga faqat `accessToken` va `user` qaytadi; access token faqat xotirada turadi.
- Sahifa yuklanganda avval `/api/auth/refresh` chaqiriladi. Bir vaqtda faqat bitta refresh ketadi
  (umumiy Promise + tablar orasida Web Locks), aks holda backend `REFRESH_REUSED` deb sessiyani yopadi.
- 401 → refresh → so‘rov bir marta qayta yuboriladi → yana 401 bo‘lsa login sahifasi.
- `src/proxy.ts` (Next 16 da `middleware.ts` shunday nomlanadi) sessiya belgisi cookie'si
  (`zd_s_<app>`, `path=/`, qiymati yo‘q) bo‘lmasa `/login` ga yo‘naltiradi. Refresh cookie'si
  `/api/auth` dan tashqarida ko‘rinmagani uchun alohida belgi kerak.
- Cookie nomlari ilova bo‘yicha alohida (`zd_rt_web`, `zd_rt_factory`, `zd_rt_admin`):
  localhost'da portlar cookie'larni bo‘lishadi.
