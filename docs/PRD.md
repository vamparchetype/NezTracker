# Product Requirements Document (PRD)
**Nama Proyek:** Sistem Pemantauan Tugas Kuliah (TaskTracker Mahasiswa)  
**Target Pengguna:** Mahasiswa (User) & Pengelola Sistem (Admin)  
**Platform:** Web Application (Fullstack)

---

## 1. Latar Belakang & Tujuan Proyek
Setiap mahasiswa seringkali memiliki beban tugas yang berbeda-beda meskipun berada di kelas atau mata kuliah yang sama (misalnya: perbedaan pembagian tugas kelompok, tugas revisi individu, atau proyek mandiri). Proyek ini bertujuan untuk membangun aplikasi web pemantauan tugas kuliah yang dipersonalisasi untuk masing-masing mahasiswa berdasarkan jadwal kuliah tetap dari hari Senin hingga Kamis, dilengkapi dengan fitur pengingat (reminder) dan panel pemantauan khusus untuk Admin.

---

## 2. Jadwal & Mata Kuliah Bawaan (Default Courses)
Sistem memiliki data mata kuliah tetap berdasarkan jadwal mingguan berikut:
*   **Senin:** 
    1. Bahasa Indonesia
    2. Organisasi dan Arsitektur Komputer
*   **Selasa:** 
    1. Literasi Digital
    2. Pembentukkan Karakter
*   **Rabu:** 
    1. Matematika Komputer
    2. Dasar-Dasar Pemrograman
*   **Kamis:** 
    1. Sistem Operasi
    2. Desain UI/UX

---

## 3. Peran Pengguna (User Roles)
Sistem ini memiliki 2 (dua) peran utama:
1.  **Mahasiswa (User):** Pengguna utama yang mengelola tugas pribadinya, mengatur reminder, dan memperbarui profil.
2.  **Administrator (Admin):** Pemilik sistem yang memiliki dashboard analitik sendiri, memantau daftar pengguna yang terdaftar, dan dapat melihat/memantau dashboard tugas dari masing-masing mahasiswa.

---

## 4. Fitur Fungsional (Functional Requirements)

### A. Autentikasi & Otorisasi (Umum)
*   **Registrasi (Sign Up):** Mahasiswa dapat membuat akun baru menggunakan nama, NIM/username, email, dan password.
*   **Masuk (Login):** Pengguna masuk ke sistem dan diarahkan ke dashboard sesuai peran (`user` atau `admin`).
*   **Keluar (Logout):** Mengakhiri sesi pengguna dengan aman.

### B. Fitur Mahasiswa (User)
1.  **Dashboard Mahasiswa:**
    *   Menampilkan ringkasan tugas (Total Tugas, Tugas Belum Selesai, Tugas Selesai, dan Tugas Mendekati Deadline).
    *   Menampilkan jadwal kuliah hari ini (Senin - Kamis) beserta daftar tugas yang terkait dengan mata kuliah tersebut.
2.  **Manajemen Tugas (CRUD Tasks):**
    *   **Tambah Tugas:** Mahasiswa memilih mata kuliah (dari jadwal Senin-Kamis), mengisi judul tugas, deskripsi, jenis tugas (`Individu` atau `Kelompok`), tanggal & waktu tenggat (deadline), serta prioritas (`Rendah`, `Sedang`, `Tinggi`).
    *   **Lihat & Filter Tugas:** Melihat daftar tugas berdasarkan hari, mata kuliah, jenis tugas (individu/kelompok), atau status (`Belum Dikerjakan`, `Sedang Dikerjakan`, `Selesai`).
    *   **Edit Tugas:** Mengubah detail tugas atau memperbarui status pengerjaan tugas.
    *   **Hapus Tugas:** Menghapus tugas yang salah input atau sudah tidak relevan.
3.  **Fitur Pengingat (Reminder):**
    *   Mahasiswa dapat mengatur waktu pengingat (misal: H-1, 3 jam sebelum deadline, atau waktu kustom) pada tugas tertentu.
    *   Notifikasi muncul di dalam web (in-app notification) atau melalui email/web push ketika waktu pengingat tiba.
4.  **Manajemen Profil Akun:**
    *   Mengedit informasi akun seperti Nama Lengkap, NIM, Foto Profil, Email, dan mengganti Password.

### C. Fitur Administrator (Admin)
1.  **Dashboard Utama Admin:**
    *   Menampilkan metrik keseluruhan sistem: Total Mahasiswa Terdaftar, Total Seluruh Tugas yang Dibuat di Sistem, Persentase Penyelesaian Tugas Mahasiswa, dan Mata Kuliah dengan Tugas Terbanyak.
2.  **Manajemen & Info Pengguna (User Monitoring):**
    *   Melihat daftar seluruh mahasiswa yang telah melakukan registrasi (beserta informasi akun, tanggal bergabung, dan jumlah tugas mereka).
    *   Mencari pengguna berdasarkan Nama, NIM, atau Email.
3.  **Pemantauan Dashboard Mahasiswa (Inspect User Dashboard):**
    *   Admin dapat memilih salah satu mahasiswa dari daftar dan melihat tampilan dashboard milik mahasiswa tersebut (mode *Read-Only* / Pantau) untuk melihat progres tugas, beban tugas kelompok/individu, dan keaktifan mahasiswa tersebut.

---

## 5. Kebutuhan Non-Fungsional (Non-Functional Requirements)
*   **Keamanan (Security):** Password harus di-*hash* (misal menggunakan `bcrypt`), proteksi rute menggunakan JWT (JSON Web Token) atau Session, serta validasi Role-Based Access Control (RBAC) agar mahasiswa tidak bisa mengakses halaman Admin.
*   **Responsivitas (UI/UX):** Antarmuka pengguna harus responsif dan nyaman diakses baik melalui Desktop (Laptop) maupun perangkat Mobile (Smartphone).
*   **Performa:** Waktu muat (loading time) halaman dashboard tidak lebih dari 2 detik.

---

## 6. Rekomendasi Tech Stack (Saran Implementasi)
*   **Frontend:** React.js / Next.js / Vue.js + Tailwind CSS (untuk desain cepat dan responsif).
*   **Backend:** Node.js (Express.js) / Laravel / Go.
*   **Database:** PostgreSQL atau MySQL.
*   **Autentikasi:** JWT (JSON Web Token) atau NextAuth.