# Security Policy & OWASP Implementation Guide
**Nama Proyek:** Sistem Pemantauan Tugas Kuliah (TaskTracker Mahasiswa)  
**Standar Keamanan:** OWASP Top 10 Web Application Security Risks

Dokumen ini menetapkan standar keamanan wajib yang diterapkan pada arsitektur **PERN Stack (PostgreSQL/Supabase, Express.js, React.js, Node.js)** untuk melindungi data pribadi mahasiswa, tugas kuliah, serta mencegah penyalahgunaan hak akses Administrator.

---

## 1. Pemetaan & Mitigasi Berdasarkan OWASP Top 10

### A01: Broken Access Control (Kegagalan Kontrol Akses)
**Risiko pada Proyek:** 
Mahasiswa A mencoba mengedit/menghapus tugas milik Mahasiswa B dengan mengganti `task_id` di URL API (IDOR - *Insecure Direct Object References*), atau mahasiswa biasa mencoba mengakses endpoint `/api/admin/users` untuk mengintip dashboard teman sekelasnya.

**Mitigasi Wajib:**
1.  **Role-Based Access Control (RBAC) Middleware di Express.js:**
    *   Buat middleware `verifyToken` dan `requireAdmin`. Seluruh rute `/api/admin/*` wajib melewati `requireAdmin` yang memverifikasi bahwa `req.user.role === 'admin'` dari *payload* JWT yang valid.
2.  **Kepemilikan Data (Ownership Verification):**
    *   Setiap operasi CRUD pada tabel `tasks` dan `reminders` oleh mahasiswa **wajib** menyertakan klausa `user_id` dari token JWT yang sedang login, bukan dari input *body* request.
    *   *Contoh Query Aman:* `SELECT * FROM tasks WHERE id = $1 AND user_id = $2` (di mana `$2` adalah `req.user.id`).
3.  **Mode Read-Only Ketat untuk Admin Inspect:**
    *   Endpoint yang digunakan Admin untuk memantau dashboard mahasiswa (`GET /api/admin/users/:userId/dashboard`) hanya diizinkan menggunakan metode `GET` agar Admin dapat memantau tanpa tidak sengaja merusak data tugas mahasiswa.

---

### A02: Cryptographic Failures (Kegagalan Kriptografi)
**Risiko pada Proyek:** 
Kebocoran password mahasiswa di database atau pencurian token sesi melalui jaringan lokal (Wi-Fi kampus).

**Mitigasi Wajib:**
1.  **Password Hashing:** Gunakan algoritma `bcrypt` (minimal *salt rounds* = 12) atau `Argon2id` sebelum menyimpan password ke kolom `password_hash` di tabel `users`. Jangan pernah menyimpan password dalam bentuk *plain text*.
2.  **Penyimpanan JWT yang Aman:** 
    *   Simpan *Refresh Token* dan *Access Token* di dalam **HttpOnly, Secure, dan SameSite=Strict Cookies**, bukan di `localStorage` React (untuk mencegah pencurian token via serangan XSS).
3.  **Enkripsi Transmisi & Environment Variables:**
    *   Wajib menggunakan HTTPS di lingkungan produksi.
    *   Kunci rahasia seperti `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, dan `JWT_SECRET` hanya boleh disimpan di file `.env` pada server Express.js dan **dilarang keras** diekspos ke kode frontend React (`VITE_*`).

---

### A03: Injection (Serangan Injeksi - SQL Injection & XSS)
**Risiko pada Proyek:** 
Pengguna memasukkan skrip berbahaya pada kolom *Judul Tugas* atau *Deskripsi Tugas* (misal: `<script>...</script>`) yang kemudian tereksekusi di layar Admin saat Admin sedang memantau dashboard mahasiswa tersebut (*Stored XSS*), atau manipulasi query SQL pada fitur pencarian user.

**Mitigasi Wajib:**
1.  **Pencegahan SQL Injection:**
    *   Gunakan **Parameterized Queries** atau ORM seperti **Prisma / Drizzle**. Dilarang menggabungkan string secara langsung ke dalam query SQL (contoh buruk: ``SELECT * FROM users WHERE name = '${req.query.search}'``).
2.  **Input Validation & Sanitization (Zod):**
    *   Validasi seluruh input (`title`, `description`, `nim`, `email`) di sisi React dan Express menggunakan **Zod**. Batasi panjang karakter dan pastikan tipe data sesuai (misal: `course_id` harus berupa angka 1-8).
3.  **Pencegahan Cross-Site Scripting (XSS):**
    *   React secara bawaan melakukan *auto-escaping* pada variabel JSX. Hindari penggunaan properti `dangerouslySetInnerHTML` saat menampilkan deskripsi tugas mahasiswa.

---

### A04: Insecure Design (Desain yang Tidak Aman)
**Risiko pada Proyek:** 
Penyalahgunaan fitur pengingat (*Reminder*) untuk melakukan spam notifikasi/email tanpa batas.

**Mitigasi Wajib:**
1.  **Pembatasan Kuota (Business Logic Limit):**
    *   Batasi jumlah maksimal *reminder* yang bisa dibuat per satu tugas (misalnya maksimal 3 *reminder* per tugas).
    *   Pastikan waktu `remind_at` tidak boleh diatur ke waktu yang sudah lewat atau melebihi `due_date` (deadline) tugas tersebut.

---

### A05: Security Misconfiguration (Kesalahan Konfigurasi Keamanan)
**Risiko pada Proyek:** 
API Express.js dapat diakses dari domain mana saja, header HTTP mengekspos informasi server, atau *stack trace* error database tampil ke pengguna.

**Mitigasi Wajib:**
1.  **HTTP Security Headers (`Helmet.js`):**
    *   Pasang middleware `helmet()` di Express.js untuk mengaktifkan *Content Security Policy (CSP)*, `X-Frame-Options` (mencegah Clickjacking), dan menyembunyikan header `X-Powered-By: Express`.
2.  **Konfigurasi CORS Ketat:**
    *   Atur middleware `cors` agar hanya mengizinkan *origin* dari domain frontend React Anda saja beserta opsi `credentials: true`.
3.  **Global Error Handling:**
    *   Jangan pernah mengirimkan detail error mentah dari PostgreSQL/Supabase ke frontend. Gunakan pesan generik seperti `"Terjadi kesalahan pada server"` untuk status 500, sementara detail teknis dicatat di *server log*.

---

### A06: Vulnerable and Outdated Components (Komponen Rentan & Usang)
**Mitigasi Wajib:**
1.  Jalankan `npm audit` secara berkala pada folder `client` (React) dan `server` (Express).
2.  Gunakan *automated dependency updates* (seperti Dependabot di GitHub) untuk memantau celah keamanan pada paket pihak ketiga.

---

### A07: Identification and Authentication Failures (Kegagalan Autentikasi)
**Risiko pada Proyek:** 
Serangan *Brute Force* pada halaman login mahasiswa atau akun Admin Anda.

**Mitigasi Wajib:**
1.  **Rate Limiting (`express-rate-limit`):**
    *   Terapkan pembatasan request pada endpoint `/api/auth/login` dan `/api/auth/register` (contoh: maksimal 5 percobaan gagal dalam 15 menit dari alamat IP yang sama).
2.  **Kebijakan Password Kuat:**
    *   Wajibkan password minimal 8 karakter dengan kombinasi huruf besar, huruf kecil, dan angka saat registrasi.
3.  **Token Expiration & Rotation:**
    *   Atur masa berlaku *Access Token* singkat (misal: 15-30 menit) dan gunakan *Refresh Token* (misal: 7 hari) yang dapat dicabut (*revoke*) saat pengguna melakukan Logout.

---

### A08: Software and Data Integrity Failures (Kegagalan Integritas Data)
**Risiko pada Proyek:** 
Mahasiswa mengunggah file berbahaya (misal file `.exe` atau `.php`/script) melalui fitur ganti foto profil (`avatar_url`).

**Mitigasi Wajib:**
1.  **Validasi Upload File Ketat:**
    *   Batasi hanya tipe MIME gambar yang diizinkan (`image/jpeg`, `image/png`, `image/webp`).
    *   Batasi ukuran maksimal file (misal: maksimal 2 MB).
    *   Gunakan nama file acak berbasis UUID saat menyimpan ke **Supabase Storage** untuk mencegah *Path Traversal* atau penimpaan file.

---

### A09: Security Logging and Monitoring Failures (Kegagalan Pencatatan & Pemantauan)
**Mitigasi Wajib:**
1.  **Audit Logging:**
    *   Gunakan logger seperti `Winston` atau `Pino` di Express.js.
    *   Catat setiap aktivitas sensitif: percobaan login gagal berulang, aksi registrasi user baru, serta setiap kali Admin mengakses fitur pemantauan dashboard mahasiswa.
2.  **Jangan Mencatat Data Sensitif:**
    *   Pastikan *logger* tidak pernah mencetak `password`, `token`, atau informasi kredensial di dalam terminal/file log.

---

### A10: Server-Side Request Forgery (SSRF)
**Risiko pada Proyek:** 
Jika pengguna diizinkan memasukkan URL eksternal (misal memasukkan URL gambar profil dari link luar, bukan upload file), lalu server Express mencoba mengambil (*fetch*) URL tersebut.

**Mitigasi Wajib:**
1.  Hindari melakukan *fetching* URL yang diinput langsung oleh user dari sisi backend Express.js. Gunakan mekanisme unggah langsung ke bucket **Supabase Storage** yang sudah tervalidasi.

---

## 2. Daftar Periksa Keamanan Sebelum Rilis (Pre-Deployment Checklist)
- [ ] File `.env` sudah masuk ke dalam `.gitignore` di kedua sisi (Frontend & Backend).
- [ ] `SUPABASE_SERVICE_ROLE_KEY` hanya berada di backend Express.js (tidak ada di React).
- [ ] Middleware `helmet`, `cors`, dan `express-rate-limit` sudah aktif di `server.js` / `app.js`.
- [ ] Semua input API divalidasi dengan skema `Zod`.
- [ ] Pengujian akses silang telah dilakukan (User biasa dipastikan mendapat respons `403 Forbidden` saat mencoba memanggil endpoint Admin).