# TaskTracker Mahasiswa

Aplikasi pemantauan tugas kuliah (PERN + Supabase). Spesifikasi ada di `docs/` (PRD, ERD, TECHSTACK, SECURITY, DESIGN).

```
NezLearning/
├── api/        # Entry Vercel Function (meneruskan /api/* ke Express)
├── backend/    # Express.js + Prisma (REST API, port 4000)
├── frontend/   # React + Vite + Tailwind v4 + shadcn/ui (port 5173)
└── docs/
```

## Stack

| Bagian | Teknologi |
|---|---|
| Frontend | React 19, Vite 6, Tailwind CSS 4, shadcn/ui (Radix), Framer Motion, TanStack Query, Zustand, React Router 7, React Hook Form + Zod, date-fns |
| Backend | Node.js, Express 4, Prisma 6, Zod, JWT (HttpOnly cookie), bcryptjs, Helmet, CORS, express-rate-limit, Pino, Multer |
| Database | PostgreSQL di Supabase (project `tasktracker-mahasiswa`, ref `jndppwtjosbhpbubsqdq`, region Singapore) |
| Storage | Supabase Storage bucket `avatars` (publik, maks 2 MB, JPG/PNG/WEBP) |

Skema database, RLS, 8 mata kuliah, dan bucket `avatars` **sudah dibuat** di Supabase.

## Setup

### 1. Install

```bash
npm install            # concurrently (root)
npm run install:all    # backend + frontend
```

### 2. Konfigurasi backend

```bash
cp backend/.env.example backend/.env
```

Isi `backend/.env`:

1. **Password database**: Supabase Dashboard → Project Settings → Database → *Reset database password*. Lalu buka **Connect → ORMs → Prisma**, salin `DATABASE_URL` (port 6543) dan `DIRECT_URL` (port 5432). Host pooler bisa `aws-0-…` atau `aws-1-…`; pakai yang tertera di dashboard.
2. **JWT secrets**: buat dua string acak berbeda:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
   ```
3. **`SUPABASE_SERVICE_ROLE_KEY`**: Project Settings → API Keys → `service_role` / secret key. Hanya untuk backend, jangan pernah ke frontend.
4. **Akun admin**: isi `ADMIN_EMAIL` dan `ADMIN_PASSWORD` (≥8 karakter, huruf besar, huruf kecil, angka).
5. **Login Google** (opsional saat development; kosong = tombol Google disembunyikan):
   1. Google Cloud Console → *APIs & Services* → *OAuth consent screen*: isi nama aplikasi & email, tipe *External*.
   2. *Credentials* → *Create credentials* → *OAuth client ID* → tipe **Web application**.
   3. *Authorized JavaScript origins*: `http://localhost:5173` (dan origin production nanti). Redirect URI tidak perlu.
   4. Salin Client ID ke `GOOGLE_CLIENT_ID` di `backend/.env` **dan** `VITE_GOOGLE_CLIENT_ID` di `frontend/.env`, lalu restart `npm run dev`.
6. **Email OTP (SMTP)** untuk lupa password: dengan Gmail, aktifkan *2-Step Verification*, buat *App Password* di myaccount.google.com/apppasswords, lalu isi `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER`, `SMTP_PASS` (App Password), `MAIL_FROM`. Jika kosong saat development, kode OTP ditulis ke log backend. **Wajib di production.**

### 3. Database

Migrasi `0_init`, `1_admin_elena`, `2_remove_elena`, dan `3_google_otp` sudah diterapkan ke Supabase (`2_remove_elena` menghapus lagi tabel/kolom ELENA dari migrasi 1; `3_google_otp` menambah login Google dan tabel `email_otps`). Untuk database baru:

```bash
cd backend
npx prisma migrate deploy
npm run seed          # upsert 8 mata kuliah + akun admin
```

### 4. Jalankan

```bash
npm run dev           # dari root: API :4000 + web :5173
```

Buka http://localhost:5173. Vite mem-proxy `/api` ke backend, jadi cookie tetap same-origin.

## Fitur

**Akun**: registrasi/login dengan email atau NIM + password, atau **login Google** (akun Google mana pun). Login Google pertama tanpa akun membuat akun mahasiswa, lalu NIM wajib diisi sekali di `/lengkapi-profil`; email Google yang sama dengan akun lama langsung tertaut. **Lupa password** lewat kode OTP email di halaman Login (`/lupa-password`) maupun di Profil ("Lupa password lama?"); akun Google tanpa password bisa "Buat password" lewat alur yang sama. Profil menampilkan card "Metode masuk" (Google & password).

**Mahasiswa**: dashboard bento (KPI, jadwal hari ini, tenggat terdekat, progres per mata kuliah, beban individu/kelompok); CRUD tugas dengan filter hari/mata kuliah/jenis/status/prioritas, pencarian, tampilan grid & papan; ubah status cepat (optimistic update); pengingat H-1 / 3 jam / 1 jam / kustom (maks 3 per tugas); notifikasi in-app (polling 30 detik; reminder jatuh tempo diproses saat notifikasi diambil, tanpa cron); profil, foto, ganti password; mode gelap.

**Admin**: dashboard metrik sistem; CRUD pengguna (mahasiswa/admin, reset password); CRUD mata kuliah (atur hari & jam, atau "Tanpa jadwal"); CRUD **Tugas Bersama** yang otomatis muncul di akun semua mahasiswa (termasuk mahasiswa baru) dengan progres penyelesaian; pantau dashboard mahasiswa (read-only).

**Hak akses tugas**: mahasiswa bebas CRUD tugas pribadi. Tugas dari Admin hanya bisa diubah status & pengingatnya. Mahasiswa tidak bisa melihat daftar pengguna.

## Keamanan (docs/SECURITY.md)

- **A01**: middleware `verifyToken` + `requireAdmin`/`requireStudent`; semua query tugas memakai `user_id` dari JWT; tugas Admin dikunci di server (403 untuk edit/hapus); admin tidak bisa menghapus/menurunkan peran akunnya sendiri; endpoint pantau dashboard hanya GET.
- **A02**: bcrypt 12 rounds; access token 15 menit + refresh token 7 hari (rotasi, hash di DB, dicabut saat logout) di cookie HttpOnly/SameSite=Strict (Secure di production).
- **A03**: Prisma (parameterized); validasi Zod di client & server; React auto-escape.
- **A04**: maks 3 reminder/tugas, `remind_at` harus di masa depan dan ≤ deadline.
- **A05**: Helmet, CORS ke `CLIENT_URL` saja, error 500 generik.
- **A07**: rate limit login/register 5× / 15 menit / IP; kebijakan password kuat. Login Google: ID token diverifikasi di server (`google-auth-library`: tanda tangan, `aud`, `exp`, `email_verified`), sesi tetap cookie yang sama. Menautkan Google ke akun yang emailnya belum terverifikasi mengosongkan password lama dan mencabut semua sesinya (anti pre-hijacking).
- **OTP password**: 6 digit, disimpan sebagai HMAC, berlaku 10 menit, sekali pakai, hangus setelah 5× salah; jeda kirim ulang 60 detik, maks 3 kirim / 15 menit / user, plus rate limit per IP. `/auth/password/forgot` selalu menjawab sama (tidak membocorkan email terdaftar). Reset dari Login mencabut semua sesi; dari Profil mencabut sesi lain.
- **A08**: upload avatar dicek MIME + magic bytes, maks 2 MB, nama file UUID.
- **A09**: log Pino dengan redaksi password/token/cookie; audit log akses admin.
- **RLS** aktif di semua tabel tanpa policy (deny-all untuk anon key); backend memakai role `postgres`.

## Catatan

- Jam kuliah (`start_time`/`end_time`) di seeder adalah contoh; sesuaikan di `backend/prisma/seed.js` atau langsung di tabel `courses`.
- Hari kuliah dihitung di zona waktu `Asia/Jakarta`. Jumat–Minggu dashboard menampilkan jadwal Senin berikutnya.
- Production: set `NODE_ENV=production`, sajikan lewat HTTPS, dan isi `CLIENT_URL` dengan domain frontend.
- Deploy: frontend dan API harus satu situs (mis. frontend me-rewrite `/api` ke backend) karena cookie `SameSite=Strict`. Tambahkan origin production di *Authorized JavaScript origins* Google. Jika hosting frontend memasang `Cross-Origin-Opener-Policy`, pakai `same-origin-allow-popups` agar popup Google jalan.

## Deploy (Vercel)

Production: **https://nez-tracker.vercel.app** (project Vercel `nez-tracker`, terhubung ke GitHub `vamparchetype/NezTracker`). Setiap push ke `main` otomatis deploy.

- Satu project: frontend statis dari `frontend/dist`, API sebagai Vercel Function `api/index.js` yang memakai Express app di `backend/src/app.js`. Konfigurasi di `vercel.json` (install, build `prisma generate` + `vite build`, rewrite `/api/*` dan fallback SPA, region `sin1`).
- Build tidak menjalankan migrasi. Migrasi baru dijalankan manual: `cd backend && npx prisma migrate deploy`.
- Environment variables diatur di Vercel → Settings → Environment Variables (Production), bukan dari file `.env`: `NODE_ENV=production`, `CLIENT_URL=https://nez-tracker.vercel.app`, `VITE_API_URL=/api`, `DATABASE_URL` (pooler 6543, `connection_limit=1`), `DIRECT_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_AVATAR_BUCKET`, `GOOGLE_CLIENT_ID`, `VITE_GOOGLE_CLIENT_ID`, `LOG_LEVEL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`. Tanpa SMTP lengkap, API menolak start di production. Variabel `VITE_*` dibaca saat build, jadi setelah mengubahnya lakukan Redeploy.
- Google: `https://nez-tracker.vercel.app` harus ada di *Authorized JavaScript origins*.
