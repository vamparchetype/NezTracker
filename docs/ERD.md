# Entity Relationship Diagram (ERD)
**Nama Proyek:** Sistem Pemantauan Tugas Kuliah (TaskTracker Mahasiswa)

Dokumen ini menjelaskan struktur basis data (database) relasional untuk mendukung fitur manajemen tugas pribadi mahasiswa, jadwal mata kuliah Senin-Kamis, pengingat (reminder), dan pemantauan oleh Admin.

---

## 1. Visualisasi Diagram (Mermaid ERD)

```mermaid
erDiagram
    USERS ||--o{ TASKS : "membuat & mengelola"
    COURSES ||--o{ TASKS : "memiliki"
    TASKS ||--o{ REMINDERS : "memiliki pengingat"

    USERS {
        uuid id PK "Primary Key"
        string nim UK "Nomor Induk Mahasiswa (Unique, Nullable untuk Admin)"
        string name "Nama Lengkap"
        string email UK "Email Pengguna (Unique)"
        string password_hash "Password terenkripsi"
        enum role "user | admin"
        string avatar_url "URL Foto Profil (Nullable)"
        timestamp created_at "Waktu Registrasi"
        timestamp updated_at "Waktu Update Profil"
    }

    COURSES {
        int id PK "Primary Key"
        string course_name "Nama Mata Kuliah"
        enum day_of_week "Senin | Selasa | Rabu | Kamis"
        time start_time "Jam Mulai (Opsional)"
        time end_time "Jam Selesai (Opsional)"
        timestamp created_at
    }

    TASKS {
        uuid id PK "Primary Key"
        uuid user_id FK "Relasi ke USERS.id"
        int course_id FK "Relasi ke COURSES.id"
        string title "Judul Tugas"
        text description "Detail / Catatan Tugas"
        enum task_type "individu | kelompok"
        enum status "belum_dikerjakan | sedang_dikerjakan | selesai"
        enum priority "rendah | sedang | tinggi"
        datetime due_date "Tenggat Waktu (Deadline)"
        timestamp created_at "Waktu Tugas Dibuat"
        timestamp updated_at "Waktu Tugas Diperbarui"
    }

    REMINDERS {
        uuid id PK "Primary Key"
        uuid task_id FK "Relasi ke TASKS.id"
        datetime remind_at "Waktu Notifikasi Dikirim"
        string message "Pesan Pengingat Kustom"
        boolean is_sent "Status Terkirim (true/false)"
        timestamp created_at
    }
```

---

## 2. Penjelasan Entitas (Tabel) & Atribut

### A. Tabel `users`
Menyimpan data seluruh pengguna, baik mahasiswa biasa maupun admin.
*   `id` (UUID / INT, Primary Key): Identitas unik pengguna.
*   `nim` (VARCHAR(20), Unique, Nullable): Nomor Induk Mahasiswa (bisa dikosongkan jika role adalah `admin`).
*   `name` (VARCHAR(100)): Nama lengkap pengguna.
*   `email` (VARCHAR(100), Unique): Email aktif untuk login dan pengingat.
*   `password_hash` (VARCHAR(255)): Kata sandi yang sudah di-enkripsi.
*   `role` (ENUM: `'user'`, `'admin'`): Pembeda hak akses antara mahasiswa dan Anda sebagai admin.
*   `avatar_url` (VARCHAR(255), Nullable): Tautan foto profil pengguna.
*   `created_at` & `updated_at` (TIMESTAMP): Catatan waktu pembuatan dan pembaruan akun.

### B. Tabel `courses` (Data Master Jadwal Kuliah)
Menyimpan jadwal mata kuliah tetap dari hari Senin sampai Kamis. Tabel ini akan diisi terlebih dahulu melalui *Database Seeder*.
*   `id` (INT, Primary Key, Auto Increment): Identitas unik mata kuliah.
*   `course_name` (VARCHAR(100)): Nama mata kuliah.
*   `day_of_week` (ENUM: `'Senin'`, `'Selasa'`, `'Rabu'`, `'Kamis'`): Hari perkuliahan.
*   `start_time` & `end_time` (TIME, Nullable): Jam kuliah jika ingin ditampilkan secara spesifik di dashboard.

**Data Awal (Seeder) untuk Tabel `courses`:**
| id | course_name | day_of_week |
| :--- | :--- | :--- |
| 1 | Bahasa Indonesia | Senin |
| 2 | Organisasi dan Arsitektur Komputer | Senin |
| 3 | Literasi Digital | Selasa |
| 4 | Pembentukkan Karakter | Selasa |
| 5 | Matematika Komputer | Rabu |
| 6 | Dasar-Dasar Pemrograman | Rabu |
| 7 | Sistem Operasi | Kamis |
| 8 | Desain UI/UX | Kamis |

### C. Tabel `tasks`
Menyimpan tugas masing-masing mahasiswa. Karena setiap mahasiswa memiliki tugas yang berbeda-beda, tabel ini berelasi langsung dengan `user_id`.
*   `id` (UUID / INT, Primary Key): Identitas unik tugas.
*   `user_id` (UUID / INT, Foreign Key -> `users.id`): Menandakan pemilik tugas tersebut.
*   `course_id` (INT, Foreign Key -> `courses.id`): Menandakan tugas tersebut milik mata kuliah apa.
*   `title` (VARCHAR(150)): Judul tugas (contoh: *"Makalah Kelompok Bab 3"*).
*   `description` (TEXT): Catatan tambahan (contoh: *"Bagian saya mengerjakan slide presentasi dan kesimpulan"*).
*   `task_type` (ENUM: `'individu'`, `'kelompok'`): Kategori tugas untuk memudahkan filter.
*   `status` (ENUM: `'belum_dikerjakan'`, `'sedang_dikerjakan'`, `'selesai'`): Progres pengerjaan tugas.
*   `priority` (ENUM: `'rendah'`, `'sedang'`, `'tinggi'`): Tingkat urgensi tugas.
*   `due_date` (DATETIME): Batas akhir pengumpulan tugas.

### D. Tabel `reminders`
Menyimpan pengingat yang diatur oleh mahasiswa untuk tugas tertentu (terutama berguna untuk tugas kelompok atau tugas besar).
*   `id` (UUID / INT, Primary Key): Identitas unik pengingat.
*   `task_id` (UUID / INT, Foreign Key -> `tasks.id` ON DELETE CASCADE): Tugas yang diingatkan. Jika tugas dihapus, pengingat ikut terhapus otomatis.
*   `remind_at` (DATETIME): Kapan sistem harus memunculkan pengingat kepada user.
*   `message` (VARCHAR(255)): Catatan pengingat (contoh: *"Ingatkan teman kelompok untuk kumpul bahan"*).
*   `is_sent` (BOOLEAN, Default: `false`): Penanda apakah notifikasi sudah dikirim atau belum.

---

## 3. Penjelasan Relasi Antar Tabel (Relationships)

1.  **One-to-Many (`users` ke `tasks`):**
    *   Satu Mahasiswa (`user`) dapat memiliki banyak tugas (`tasks`), dan setiap tugas hanya dimiliki oleh satu mahasiswa.
    *   *Cara Kerja untuk Admin:* Ketika Anda (sebagai `admin`) ingin memantau dashboard milik mahasiswa A, sistem cukup melakukan query `SELECT * FROM tasks WHERE user_id = [ID_Mahasiswa_A]`.
2.  **One-to-Many (`courses` ke `tasks`):**
    *   Satu Mata Kuliah (`courses`) dapat memiliki banyak tugas dari berbagai mahasiswa, tetapi satu item tugas spesifik hanya merujuk pada satu mata kuliah.
3.  **One-to-Many (`tasks` ke `reminders`):**
    *   Satu Tugas (`tasks`) dapat memiliki satu atau beberapa waktu pengingat (`reminders`), misalnya pengingat H-3 dan H-1 sebelum tenggat waktu.