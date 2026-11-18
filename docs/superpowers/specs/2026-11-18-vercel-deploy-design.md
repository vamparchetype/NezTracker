# Deploy ke Vercel + push GitHub — design

Tanggal: 2026-11-18. Disetujui user ("ya kerjakan").

## Intent

TaskTracker Mahasiswa live untuk dipakai mahasiswa sehari-hari. Web harus bisa dibuka kapan saja dan pengingat harus muncul tepat waktu. Kode disimpan di GitHub `vamparchetype/NezTracker` (public) tanpa rahasia apa pun.

## Goals, non-goals, anti-goals

- **Goals:** live di `https://nez-tracker.vercel.app` (project Vercel `nez-tracker`). Kode di branch `main` repo `https://github.com/vamparchetype/NezTracker.git`. Push ke `main` = deploy otomatis. Pengingat muncul paling lambat 30 detik setelah waktunya selama aplikasi terbuka.
- **Non-goals:** custom domain dan Cloudflare (ditunda sampai user membeli domain). Pengingat lewat email atau push HP. Rate limit yang konsisten lintas instance function.
- **Anti-goals:** `.env` atau secret apa pun masuk repo. File `.env` lokal diubah. Login rusak karena frontend dan API beda domain.

## Constraints

- Repo GitHub public dan masih kosong. Folder lokal belum git.
- Cookie login `sameSite: 'strict'`, jadi frontend dan `/api` wajib satu origin.
- Vercel = serverless: `app.listen` dan `node-cron` tidak jalan. Cron Vercel Hobby tidak bisa tiap menit.
- `env.js` mewajibkan `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` saat `NODE_ENV=production`. Nilai SMTP di `backend/.env` kosong.
- Skema database sudah diterapkan di Supabase (`jndppwtjosbhpbubsqdq`).

## Approaches (reminder)

- **A. Diproses saat notifikasi diambil — dipilih user.** `GET /notifications` memproses dulu reminder jatuh tempo milik user itu. Gratis, tanpa layanan tambahan, jalan di Hobby. Notifikasi in-app hanya terlihat saat aplikasi terbuka, jadi tetap tepat waktu untuk semua kasus yang bisa dilihat mahasiswa. Kekurangan: email/push di masa depan butuh penjadwal.
- **B. cron-job.org memanggil `/api/cron/reminders` tiap menit.** Sama seperti sekarang, tapi bergantung pihak ketiga dan cold start.
- **C. Vercel Pro (US$20/bulan).** Cron bawaan per menit. Berbayar.

Hosting: satu project Vercel (frontend statis + Express sebagai function di `/api`). Dua project terpisah ditolak karena cookie `sameSite: 'strict'` akan merusak login.

## Keputusan

### Repo dan GitHub
- `git init`, branch `main`, remote `origin` = `https://github.com/vamparchetype/NezTracker.git`.
- `.gitignore` ditambah `.claude/settings.local.json` dan `docs/CLAUDE.md`. *(Keputusan Claude: `docs/CLAUDE.md` adalah panduan skills library yang tidak terkait app ini, 121 KB.)*
- File `.env` tidak disentuh. Sebelum push: `git ls-files` tidak boleh berisi `.env` selain `.env.example`, dan script memastikan tidak ada nilai dari `.env` yang muncul di file yang di-stage. Nilai tidak pernah dicetak.

### Vercel
- Project `nez-tracker` di scope `nez13`, terhubung ke repo GitHub, production branch `main`.
- `vercel.json` di root: install dependency `backend/` dan `frontend/`, build = `prisma generate` + `vite build`, output `frontend/dist`. `api/index.js` mengekspor Express app dari `backend/src/app.js`. `/api/*` diarahkan ke function, path lain fallback ke `index.html` (SPA). Region function `sin1`, dekat Supabase Singapore.
- Build tidak menjalankan `prisma migrate deploy`. *(Keputusan Claude: skema sudah ada, build tidak perlu menyentuh database.)*
- `backend/src/server.js` tetap untuk `npm run dev` lokal.

### Environment variables Vercel (Production)
- Disalin dari `backend/.env` dan `frontend/.env` lewat Vercel CLI dengan script. Nilai tidak lewat percakapan dan tidak dicetak. `.env` lokal tidak diubah.
- Yang disalin: `DATABASE_URL`, `DIRECT_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_AVATAR_BUCKET`, `GOOGLE_CLIENT_ID`, `VITE_GOOGLE_CLIENT_ID`, `LOG_LEVEL`.
- Nilai khusus production: `NODE_ENV=production`, `CLIENT_URL=https://nez-tracker.vercel.app`, `VITE_API_URL=/api`, `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`.
- `DATABASE_URL` di Vercel memakai `connection_limit=1`. *(Keputusan Claude: anjuran Prisma untuk serverless di belakang pooler.)*
- `ADMIN_*` tidak disalin karena hanya dipakai seeder.
- `SMTP_USER`, `SMTP_PASS` (App Password Gmail), dan `MAIL_FROM` diisi user sendiri di Vercel → Settings → Environment Variables. Sampai diisi, `/api` akan error 500 karena `env.js` menolak start.

### Reminder (cara A)
- `GET /notifications` memanggil `processDueReminders({ userId })` sebelum mengambil daftar: hanya reminder dari tugas milik user itu, `remindAt <= now`, klaim atomik `isSent` seperti sekarang.
- `createdAt` notifikasi diisi `remindAt`. *(Keputusan Claude: waktu di lonceng sama dengan waktu pengingat.)*
- Job `node-cron` dan dependency-nya dihapus, `server.js` tidak lagi menjalankannya. Perilaku lokal = production.
- Frontend tidak berubah: polling 30 detik, Dynamic Island mendeteksi notifikasi baru dari id.

### Penyesuaian lain
- `trust proxy 1` tetap: Vercel menimpa `X-Forwarded-For` dengan IP klien asli.
- Tidak ada kode `CF-Connecting-IP`. Header itu bisa dipalsukan kalau Cloudflare tidak ada di depan.
- README: hapus sebutan `node-cron`, tambah bagian singkat Deploy. *(Keputusan Claude.)*

### Langkah yang harus dilakukan user
1. Menyetujui akses Vercel ke team `nez13` lewat link dari Claude.
2. Login Vercel CLI sekali: `! npx vercel login`.
3. Google Cloud Console → Credentials → OAuth client: tambah `https://nez-tracker.vercel.app` ke Authorized JavaScript origins.
4. Buat App Password Gmail, isi `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` di Vercel, lalu Redeploy.

## Verifikasi

- `git ls-files` tanpa `.env`, cek nilai rahasia bersih, push sukses.
- Build lokal sukses.
- Setelah deploy: `GET https://nez-tracker.vercel.app/api/health` 200. Login menyetel cookie. Reminder 1–2 menit ke depan muncul di lonceng ≤ 30 detik setelah waktunya.

## Sisa untuk builder

Bentuk persis `vercel.json`, Prisma `binaryTargets` kalau perlu, install scripts npm di Vercel (`allowScripts`), dan cara script menyalin env tanpa mencetak nilai.
