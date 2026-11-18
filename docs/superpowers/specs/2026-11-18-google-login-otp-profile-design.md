# Desain: Login Google, Lupa Password via OTP Email, dan Tata Letak Profil

Tanggal: 2026-11-18
Proyek: TaskTracker Mahasiswa (`frontend/` React+Vite+shadcn, `backend/` Express+Prisma 6, Supabase Postgres)

## 1. Maksud dan alasan

Aplikasi akan di-deploy. Pemilik ingin:

1. Pengguna bisa masuk langsung dengan akun Google (akun Google mana pun, tidak dibatasi email kampus).
2. Pengguna yang lupa password bisa memulihkan akses lewat kode OTP yang dikirim ke email, baik dari halaman Login (belum masuk) maupun dari halaman Profil (sudah masuk, tapi lupa password lama).
3. Halaman Profil rapi: card-card dalam satu baris sejajar dan sama tinggi.

Ganti password yang sudah ada (password lama + password baru + konfirmasi) tetap dipertahankan.

## 2. Tujuan, bukan tujuan, anti-tujuan

**Tujuan**
- Tombol "Masuk dengan Google" di halaman Login dan Register.
- Login Google pertama tanpa akun: akun mahasiswa dibuat otomatis, lalu pengguna wajib mengisi NIM sekali di layar "Lengkapi profil" sebelum bisa memakai aplikasi.
- Email Google sama dengan akun yang sudah ada: akun tertaut otomatis (berlaku juga untuk admin).
- Alur "Lupa password" via OTP di halaman Login (`/lupa-password`) dan di halaman Profil.
- Akun yang dibuat lewat Google tidak punya password; di Profil mereka bisa "Buat password" lewat alur OTP yang sama.
- Profil berbentuk grid 2 baris yang sejajar, dengan card baru "Metode masuk".

**Bukan tujuan**
- Verifikasi email saat registrasi biasa.
- Email untuk notifikasi pengingat (tetap in-app).
- Mengambil foto profil dari Google.
- Menautkan / memutus Google secara manual dari halaman Profil.
- Membatasi ke domain `@student.nurulfikri.ac.id` atau mengambil NIM dari email.
- Proses deploy itu sendiri (hanya catatan konfigurasi di bagian 9).
- 2FA.

**Anti-tujuan (gagal walau secara teknis jalan)**
- Sesi tidak lagi memakai cookie HttpOnly `SameSite=Strict` yang sudah ada, atau token tersimpan di `localStorage`.
- Ada sistem autentikasi kedua (misalnya Supabase Auth) yang berjalan paralel.
- Endpoint publik membocorkan apakah sebuah email terdaftar.
- Kode OTP tersimpan dalam bentuk teks asli di database.
- Pengguna Google baru bisa memakai halaman mahasiswa tanpa NIM.

## 3. Batasan

- JavaScript (bukan TypeScript), Prisma 6, Express 4, React + Vite + shadcn/ui, Zod di client dan server, Bahasa Indonesia untuk semua teks UI dan email.
- Skema DB diubah lewat migrasi Prisma baru `backend/prisma/migrations/3_google_otp/` lalu `npx prisma migrate deploy` ke project Supabase `jndppwtjosbhpbubsqdq` (migrasi `0_init`, `1_admin_elena`, `2_remove_elena` sudah ada).
- npm 12 di mesin ini memblokir install script; paket yang butuh script disetujui dengan `npm install-scripts approve <pkg>`.
- Cookie sesi tetap `access_token` (path `/`) dan `refresh_token` (path `/api/auth`), `HttpOnly`, `SameSite=Strict`, `Secure` di production (`backend/src/utils/tokens.js`). Sesi Google memakai `issueSession` yang sama.
- Bukan repo git; tidak ada commit.

## 4. Pendekatan yang dipertimbangkan

| Pendekatan | Ringkas | Trade-off |
|---|---|---|
| **A. Google Identity Services (dipilih)** | Tombol Google di frontend menghasilkan ID token, dikirim ke `POST /api/auth/google`, diverifikasi backend dengan `google-auth-library`, lalu cookie sesi dipasang. | Hanya perlu `GOOGLE_CLIENT_ID` (tanpa secret); tidak ada redirect lintas situs sehingga cocok dengan `SameSite=Strict`. Bergantung pada script Google di halaman. |
| B. OAuth redirect via backend | `/api/auth/google` ke Google lalu `/callback`, tukar kode dengan client secret. | Perlu secret, redirect URI per environment, state/PKCE; kembali dari Google adalah navigasi lintas situs sehingga cookie Strict tidak terkirim dan butuh pengecualian. |
| C. Supabase Auth | Supabase menangani OAuth, backend memetakan sesi. | Dua sistem auth paralel; bertentangan dengan JWT + cookie yang sudah ada. |

Pemilik memilih **A**. Untuk email OTP hanya satu cara yang masuk akal: **Nodemailer + SMTP** (Gmail + App Password untuk awal; bisa diganti Brevo dsb. lewat env). Resend butuh domain terverifikasi untuk mengirim ke alamat sembarang.

## 5. Model data (migrasi `3_google_otp`)

**`users`**
- `password_hash` menjadi nullable (`passwordHash String?`). `null` berarti akun hanya bisa masuk lewat Google.
- Kolom baru `google_id VARCHAR(64) UNIQUE NULL` (`googleId`), berisi klaim `sub` dari Google.
- Kolom baru `email_verified_at TIMESTAMPTZ NULL` (`emailVerifiedAt`). Diisi saat login Google berhasil atau OTP berhasil diverifikasi; dikosongkan lagi saat admin mengubah email pengguna. (Revisi: email tidak bisa diubah dari Profil; field tampil tetapi disabled.) Migrasi mengisi `now()` untuk semua user yang sudah ada (mereka dipercaya).

**Tabel baru `email_otps`** (model `EmailOtp`)
- `id UUID PK`, `user_id UUID FK → users ON DELETE CASCADE`, `code_hash VARCHAR(128)`, `expires_at TIMESTAMPTZ`, `attempts INT DEFAULT 0`, `used_at TIMESTAMPTZ NULL`, `created_at TIMESTAMPTZ DEFAULT now()`.
- Index `(user_id, created_at)`.
- RLS deny-all seperti tabel lain (`ALTER TABLE "email_otps" ENABLE ROW LEVEL SECURITY;`), akses hanya lewat backend.

## 6. Backend

### 6.1 Konfigurasi (`backend/src/config/env.js`, `.env.example`)
- `GOOGLE_CLIENT_ID` (opsional saat implementasi: kosong = `POST /api/auth/google` menjawab 503 dan frontend menyembunyikan tombol, agar aplikasi tetap jalan sebelum Client ID dibuat).
- `SMTP_HOST`, `SMTP_PORT` (default 587), `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` (mis. `"NezTracker <akun@gmail.com>"`).
- SMTP wajib di production. Di development, jika `SMTP_HOST` kosong, kode OTP tidak dikirim tetapi ditulis ke log (`logger.warn`) agar bisa dites tanpa SMTP.
- Dependency baru: `google-auth-library`, `nodemailer`.

### 6.2 `publicUser` (`backend/src/utils/serialize.js`)
Tambah `hasPassword: !!u.passwordHash` dan `googleLinked: !!u.googleId`. `passwordHash` dan `googleId` sendiri tidak pernah dikirim. `userSelect` disesuaikan agar admin list tetap konsisten.

### 6.3 `POST /api/auth/google`
Body `{ credential }` (string ID token). Rate limit 20 permintaan / 15 menit / IP.

1. Verifikasi dengan `OAuth2Client.verifyIdToken({ idToken, audience: GOOGLE_CLIENT_ID })`. Tolak (401 "Login Google gagal") jika tidak valid atau `email_verified !== true`.
2. Cari user berdasarkan `googleId = sub`. Jika ada, masuk.
3. Jika tidak, cari berdasarkan email (lowercase). Jika ada, **tautkan**: isi `googleId`, isi `emailVerifiedAt` bila kosong. Jika akun itu punya password **dan** `emailVerifiedAt` masih kosong, password dikosongkan dan semua refresh token dicabut (mencegah pre-hijacking: orang lain mendaftar dengan email korban lebih dulu). Respons memberi tanda `passwordCleared: true` agar UI bisa memberi tahu.
4. Jika tidak ada sama sekali, **buat** user: `role: 'user'`, `name` dari Google (dipotong 100 karakter; jika < 2 karakter pakai bagian depan email), `email`, `nim: null`, `passwordHash: null`, `googleId`, `emailVerifiedAt: now()`. Lalu `giveAdminTasksToStudent(user.id)` seperti registrasi biasa.
5. `issueSession(res, user)`, log `Login Google berhasil`, respons `{ user: publicUser(user), created, passwordCleared }`.

Login password untuk akun tanpa password tetap gagal dengan pesan generik yang sama (kode sekarang sudah membandingkan dengan `DUMMY_HASH` saat `passwordHash` null).

### 6.4 Lupa password (publik)
- `POST /api/auth/password/forgot` body `{ email }`. Rate limit 5 / 15 menit / IP. **Selalu** 200 dengan pesan "Jika email terdaftar, kode sudah dikirim." Jika user ada dan lolos batas per user (lihat 6.6), buat OTP dan kirim email.
- `POST /api/auth/password/reset` body `{ email, code, newPassword }` (`newPassword` memakai `passwordSchema`). Rate limit 10 / 15 menit / IP. Verifikasi OTP (6.6). Berhasil: set `passwordHash` (bcrypt 12), tandai OTP terpakai, hapus OTP lain milik user, cabut **semua** refresh token, isi `emailVerifiedAt` bila kosong. Respons 200. Gagal: 400 "Kode salah atau sudah kedaluwarsa" (pesan sama untuk email tidak terdaftar).

### 6.5 Lupa / buat password dari Profil (perlu login)
- `POST /api/profile/password/otp`: kirim OTP ke email akun sendiri. Batas per user sama. Respons `{ message, cooldownSec: 60 }`; jika kena cooldown, 429 dengan sisa detik.
- `POST /api/profile/password/reset` body `{ code, newPassword }`: verifikasi OTP, set password, cabut refresh token **lain** (sesi saat ini dipertahankan, sama seperti `changePassword`), isi `emailVerifiedAt` bila kosong. Respons `{ user }` agar `hasPassword` di UI ikut berubah.
- `PATCH /api/profile/password` (yang sudah ada): jika `passwordHash` null, 400 "Akun belum punya password".
- `PATCH /api/profile`: hanya `name` dan `nim`; permintaan berisi `email` ditolak 400 "Email tidak bisa diubah" (revisi). Perubahan email hanya oleh admin, yang juga mengosongkan `emailVerifiedAt`. Endpoint ini juga dipakai layar "Lengkapi profil" untuk menyimpan NIM (sudah mendukung `{ nim }` saja).

### 6.6 Aturan OTP (modul `backend/src/services/otp.service.js`)
- Kode 6 digit dari `crypto.randomInt(0, 1_000_000)`, di-pad nol.
- Disimpan sebagai HMAC-SHA256 dengan secret server (boleh memakai ulang `hashToken` dari `utils/tokens.js`); dibandingkan dengan `crypto.timingSafeEqual`.
- Berlaku 10 menit, sekali pakai. Membuat kode baru menghapus kode lama yang belum terpakai milik user itu.
- Salah 5 kali: kode dianggap hangus (harus minta kode baru).
- Per user: jeda minimal 60 detik antar pengiriman, maksimal 3 pengiriman per 15 menit (dihitung dari `email_otps.created_at`). Di endpoint publik, batas per user yang terlampaui tidak mengubah respons (tetap 200, email tidak dikirim).

### 6.7 Email (`backend/src/services/mail.service.js`)
Nodemailer transport dari env. Satu template OTP, HTML + teks: subjek "Kode reset password NezTracker", isi kode besar, "berlaku 10 menit", "abaikan email ini jika kamu tidak memintanya". Kegagalan kirim dicatat ke log; endpoint publik tetap 200, endpoint Profil mengembalikan 502 "Gagal mengirim email, coba lagi".

## 7. Frontend

### 7.1 Tombol Google
- Paket `@react-oauth/google`. `GoogleOAuthProvider` membungkus app dengan `VITE_GOOGLE_CLIENT_ID`. Jika env kosong, tombol Google tidak ditampilkan (aplikasi tetap jalan).
- Komponen `GoogleButton` memanggil hook `useGoogleLogin` baru (`POST /auth/google`) lalu memakai alur sukses yang sama dengan `useLogin` (bersihkan cache, `setUser`, navigasi).
- Halaman **Login**: di bawah tombol "Masuk" ada pemisah "atau" lalu tombol Google. Muncul di tab Mahasiswa maupun Administrator; backend yang menentukan peran, dan toast "Akun ini terdaftar sebagai …" yang sudah ada tetap dipakai. Jika `passwordCleared`, tampilkan toast info bahwa password lama dinonaktifkan demi keamanan dan bisa dibuat lagi di Profil.
- Halaman **Register**: tombol Google di atas atau bawah form dengan pemisah "atau".

### 7.2 Layar "Lengkapi profil" (`/lengkapi-profil`)
- Untuk `role === 'user'` dengan `nim` null. Tampil di tata letak auth (card di tengah), bukan di `AppLayout`.
  ```
  ┌───────────────────────────────┐
  │  Satu langkah lagi, Nez 👋     │
  │  NIM  [                    ]  │
  │              [ Lanjut ]       │
  │           Keluar              │
  └───────────────────────────────┘
  ```
- `ProtectedRoute role="user"` mengarahkan ke `/lengkapi-profil` selama `nim` null; sebaliknya `/lengkapi-profil` mengarahkan ke `/dashboard` jika NIM sudah ada. Validasi NIM sama dengan `nimSchema`; error "NIM sudah dipakai akun lain" ditampilkan di field.

### 7.3 Lupa password (`/lupa-password`, GuestRoute + AuthLayout)
- Link "Lupa password?" di sebelah kanan label Password pada halaman Login.
- Langkah 1: input email lalu "Kirim kode". Selalu lanjut ke langkah 2 dengan pesan "Jika email terdaftar, kode sudah dikirim."
- Langkah 2: input kode 6 digit (komponen shadcn `input-otp`), password baru, konfirmasi, `PasswordRules`; tombol "Kirim ulang" dengan hitung mundur 60 detik; tautan "Ganti email".
- Berhasil: ke `/login` dengan toast "Password diperbarui. Silakan masuk."

### 7.4 Halaman Profil
Grid `lg:grid-cols-12`, dua baris, card dalam satu baris sama tinggi (`h-full`). Di layar kecil semua card bertumpuk satu kolom dengan urutan: Foto, Informasi akun, Metode masuk, Password.
```
┌───────────┐ ┌──────────────────────────┐
│  Foto     │ │ Informasi akun           │
│  Nama     │ │ Nama · NIM · Email       │
│  Gabung   │ │               [Simpan]   │
└───────────┘ └──────────────────────────┘
┌───────────┐ ┌──────────────────────────┐
│ Metode    │ │ Ganti password           │
│ masuk     │ │ lama · baru · konfirmasi │
│ G  Google │ │ Lupa password lama?      │
│ 🔑 Pass.  │ │               [Ganti]    │
└───────────┘ └──────────────────────────┘
```
- **Card "Metode masuk"** (baru, kiri bawah, `col-span-4`): baris Google ("Terhubung" / "Belum terhubung", dengan petunjuk "Masuk dengan Google memakai email yang sama untuk menautkan") dan baris Password ("Sudah dibuat" / "Belum dibuat"). Hanya status, tanpa tombol tautkan/putuskan.
- **Card password** (kanan bawah, `col-span-8`):
  - `hasPassword` true: form yang sekarang, ditambah link "Lupa password lama?" di bawah field Password lama. Link membuka dialog OTP.
  - `hasPassword` false: judul "Buat password", penjelasan singkat, tombol "Kirim kode ke n***@gmail.com" yang membuka dialog OTP.
  - Dialog OTP: kode terkirim saat dialog dibuka (email ditampilkan tersamar), input kode 6 digit + password baru + konfirmasi + `PasswordRules`, "Kirim ulang" dengan hitung mundur 60 detik. Berhasil: toast, dialog tertutup, data profil diperbarui.
- Berlaku untuk `/profile` (mahasiswa) dan `/admin/profile` (admin; card info tanpa NIM seperti sekarang).

## 8. Keamanan (ringkasan untuk `README.md` bagian Keamanan)
- ID token Google diverifikasi di server (signature, `aud`, `exp`, `email_verified`); frontend tidak pernah dipercaya untuk identitas.
- Tautan otomatis lewat email aman karena Google memverifikasi email; pre-hijacking dicegah dengan mengosongkan password + mencabut sesi pada akun yang emailnya belum terverifikasi.
- OTP: hash HMAC, 10 menit, sekali pakai, 5 percobaan, cooldown 60 detik, 3 kirim / 15 menit / user, rate limit per IP di semua endpoint baru.
- Endpoint publik tidak membocorkan keberadaan email.
- Reset password dari halaman Login mencabut semua sesi.

## 9. Catatan deploy (di luar cakupan pekerjaan ini)
- Google Cloud Console: buat OAuth consent screen + OAuth Client ID tipe *Web application*. *Authorized JavaScript origins*: `http://localhost:5173` dan origin production. Tidak perlu redirect URI.
- Frontend dan API harus satu situs (mis. frontend me-rewrite `/api` ke backend, atau satu host) karena cookie `SameSite=Strict`.
- Jika hosting frontend memasang header `Cross-Origin-Opener-Policy`, gunakan `same-origin-allow-popups` agar popup Google berfungsi.
- Gmail SMTP: aktifkan 2-Step Verification lalu buat App Password; batas kirim harian Gmail berlaku.

## 10. Keputusan kecil (diputuskan saat review dokumen)
- `hasPassword` / `googleLinked` hanya ada di `publicUser` (dipakai `/auth/me`, `/profile`, `/auth/google`); daftar pengguna admin (`userSelect`) tidak berubah.
- Akun yang dibuat admin lewat halaman Pengguna memulai dengan `emailVerifiedAt` kosong, jadi login Google pertama ke akun itu juga mengosongkan password-nya (konsekuensi aturan anti pre-hijacking; mahasiswa bisa membuat password lagi lewat OTP).
- Banyak user boleh punya `nim` null sekaligus (constraint `UNIQUE` Postgres mengizinkan banyak NULL), jadi akun Google baru tidak bentrok.
- Reset via OTP tidak mewajibkan password baru berbeda dari password lama.
- SMTP memakai `secure: true` bila `SMTP_PORT` = 465, selain itu STARTTLS.
- Baris OTP kedaluwarsa/terpakai dibersihkan saat user meminta kode baru; tidak perlu cron terpisah.
- Pengguna Google tanpa akun yang membuka "Lupa password" di halaman Login dengan emailnya akan menerima kode dan bisa membuat password (perilaku yang diinginkan).

## 11. Diserahkan ke builder
- Struktur komponen dan nama file frontend selain yang disebut di atas.
- Teks/copy persis dan desain HTML email (selama Bahasa Indonesia dan sesuai gaya UI).
- Cara pengujian (proyek belum punya test runner); minimal: uji manual tiap alur dan smoke test endpoint dengan curl.
- Pembaruan `README.md` (fitur, env baru, migrasi `3_google_otp`, keamanan).
