# Tech Stack Architecture (PERN Stack + Supabase)
**Nama Proyek:** Sistem Pemantauan Tugas Kuliah (TaskTracker Mahasiswa)  
**Arsitektur Utama:** PERN Stack (PostgreSQL, Express.js, React.js, Node.js)

---

## 1. Gambaran Umum Arsitektur
Proyek ini menggunakan pendekatan **Decoupled Fullstack Architecture** dengan **PERN Stack**. 
*   **Frontend (Client-Side):** Dibangun sebagai Single Page Application (SPA) menggunakan React.js yang interaktif dan responsif.
*   **Backend (Server-Side REST API):** Menggunakan Node.js dan Express.js untuk menangani logika bisnis kompleks, penjadwalan *reminder* (cron jobs), serta validasi hak akses (User vs Admin).
*   **Database & BaaS (Backend-as-a-Service):** Menggunakan **Supabase** sebagai penyedia database **PostgreSQL** terkelola, serta penyimpanan file (Storage) untuk foto profil mahasiswa.

---

## 2. Frontend Stack (Client-Side)
Berfokus pada pengalaman pengguna (UI/UX) yang modern, cepat, dan interaktif bagi mahasiswa maupun Admin.

*   **Core Library:** `React.js` (menggunakan **Vite** sebagai build tool agar proses development sangat cepat).
*   **Styling & UI Components:**
    *   `Tailwind CSS`: Utility-first CSS framework untuk kustomisasi desain yang presisi.
    *   `Shadcn UI` (berbasis Radix UI): Komponen UI yang *accessible*, elegan, dan mudah dikustomisasi (digunakan untuk Modal tambah tugas, Tabel daftar user di Admin, Dropdown jadwal Senin-Kamis, Toast notifikasi, dll).
    *   `Lucide React`: Paket ikon modern dan konsisten.
*   **Animation & Micro-interactions:**
    *   `Framer Motion`: Digunakan untuk transisi halaman yang mulus, animasi saat memindahkan status tugas (*Belum Dikerjakan* -> *Selesai*), dan animasi *card* jadwal kuliah.
*   **State Management & Data Fetching:**
    *   `TanStack Query (React Query)`: Untuk *caching*, sinkronisasi data API secara *real-time*, dan *optimistic updates* saat mahasiswa mengubah status tugas.
    *   `Zustand`: State management ringan untuk menyimpan sesi pengguna (Auth State) dan preferensi tema (Dark/Light mode).
*   **Routing:** `React Router DOM` (v6+) dengan konfigurasi *Protected Routes* (memisahkan rute Mahasiswa dan rute khusus Admin).
*   **Form Handling & Validation:**
    *   `React Hook Form`: Mengelola form input tugas dan edit profil dengan performa tinggi.
    *   `Zod`: Validasi skema form di sisi *client* sebelum dikirim ke backend.
*   **Date & Time Manipulation:**
    *   `date-fns` atau `Day.js`: Mengelola format tenggat waktu (deadline), perhitungan mundur (countdown), dan penyesuaian jadwal hari (Senin - Kamis).

---

## 3. Backend Stack (Server-Side)
Bertugas sebagai jembatan utama antara Frontend dan Database Supabase, memastikan seluruh aturan bisnis dan keamanan berjalan ketat.

*   **Runtime Environment:** `Node.js` (LTS Version).
*   **Web Framework:** `Express.js` untuk membangun RESTful API yang terstruktur dan modular.
*   **Database Client / ORM:**
    *   `Prisma ORM` atau `Drizzle ORM` (terhubung langsung ke Connection Pooler PostgreSQL milik Supabase) untuk *type-safe database queries* dan kemudahan migrasi tabel (`users`, `courses`, `tasks`, `reminders`).
    *   `@supabase/supabase-js`: Digunakan khusus untuk integrasi fitur Supabase Storage (upload avatar profil) atau Supabase Auth (opsional jika ingin dikombinasikan dengan Express).
*   **Authentication & Authorization:**
    *   `jsonwebtoken (JWT)` & `cookie-parser`: Mengelola token sesi berbasis *HttpOnly Cookie*.
    *   `bcrypt` / `argon2`: Untuk melakukan *hashing* password pengguna sebelum disimpan ke database.
*   **Task Scheduling (Fitur Reminder):**
    *   `node-cron`: Berjalan di latar belakang server Express untuk mengecek tabel `reminders` setiap menit dan mengirimkan notifikasi jika waktu `remind_at` telah tiba.
    *   `Nodemailer` / `Resend`: Mengirimkan notifikasi pengingat tugas ke email mahasiswa (khususnya untuk tugas kelompok atau deadline mendesak).
*   **Validation & Security Middleware:**
    *   `Zod`: Validasi *payload* (`req.body`, `req.query`, `req.params`) di sisi server.
    *   `Helmet`, `cors`, `express-rate-limit`: Middleware keamanan standar produksi.

---

## 4. Database & Cloud Infrastructure (Supabase)
*   **Relational Database:** `PostgreSQL` (Hosted on Supabase).
*   **File Storage:** `Supabase Storage` (Bucket khusus untuk menyimpan foto profil/`avatar_url` mahasiswa dengan batasan ukuran dan tipe file).
*   **Keunggulan Integrasi Supabase di Proyek Ini:**
    *   Mendukung fitur **Row Level Security (RLS)** sebagai lapisan keamanan tambahan di level database.
    *   Menyediakan **Connection Pooling (Supavisor)** sehingga Express.js dapat menangani banyak koneksi mahasiswa secara bersamaan tanpa kehabisan koneksi database.

---

## 5. Struktur Direktori Proyek (Monorepo / Split Repository)

```text
task-tracker-kuliah/
├── client/                     # Frontend (React + Vite + Shadcn + Framer Motion)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/             # Komponen bawaan Shadcn UI
│   │   │   ├── dashboard/      # Komponen Dashboard Mahasiswa & Admin
│   │   │   └── tasks/          # Card Tugas, Modal Form, Filter Hari (Senin-Kamis)
│   │   ├── pages/
│   │   │   ├── auth/           # Login & Register
│   │   │   ├── student/        # Dashboard Mahasiswa, Jadwal, Profil
│   │   │   └── admin/          # Dashboard Admin, Daftar User, Inspect User Dashboard
│   │   ├── hooks/              # Custom hooks (React Query)
│   │   ├── store/              # Zustand state
│   │   └── lib/                # Konfigurasi Axios, Zod schema, utils
│   └── package.json
│
└── server/                     # Backend (Node.js + Express.js)
    ├── src/
    │   ├── config/             # Konfigurasi Supabase, Prisma, dan CORS
    │   ├── controllers/        # Logika endpoint (auth, task, admin, user)
    │   ├── middlewares/        # Auth JWT, Role Check (Admin vs User), Rate Limiter
    │   ├── routes/             # Definisi endpoint API
    │   ├── jobs/               # Cron job untuk Reminder Tugas
    │   └── validations/        # Skema validasi Zod untuk request API
    ├── prisma/
    │   ├── schema.prisma       # Skema ERD (Users, Courses, Tasks, Reminders)
    │   └── seed.js             # Seeder otomatis untuk 8 Mata Kuliah (Senin-Kamis)
    └── package.json
```