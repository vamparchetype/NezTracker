# Sidebar collapsible, line chart dashboard, Dynamic Island — design

Tanggal: 2026-11-18. Disetujui user ("yaa boleh langsung saja").

## Intent

UI lebih responsif dan rapi. Sidebar desktop bisa dibuka-tutup seperti di mobile. Dashboard mahasiswa dapat tren mingguan. Event penting (login, tugas baru, pengingat) tampil sebagai popup kapsul bergaya Dynamic Island, bukan toast biasa.

## Keputusan

### Sidebar
- `< lg` (1024px): tetap `Sheet` yang dibuka tombol hamburger (sudah ada).
- `>= lg`: tombol hamburger di header mengecilkan sidebar 256px → rail ikon 72px. Label menu muncul sebagai tooltip saat rail. Status disimpan di localStorage (`tt-sidebar`).
- Header mobile: tagline logo disembunyikan di bawah `sm` agar ikon header tidak berdesakan.

### Line chart (dashboard mahasiswa)
- Rentang 8 minggu: 4 minggu lalu s.d. 3 minggu ke depan, minggu mulai Senin, zona Asia/Jakarta.
- Garis 1: jumlah tugas yang deadline-nya jatuh di minggu itu. Garis 2: dari tugas itu, yang sudah `selesai`.
- Dihitung backend dari `dueDate` + `status` (field `weekly` di respons dashboard). Tanpa migrasi.
- Library: shadcn chart (recharts). Ditaruh satu baris penuh di antara baris jadwal/tenggat dan baris progres/beban.
- Ikut tampil di halaman inspect admin karena memakai `StudentDashboardView`.

### Dynamic Island
- Kapsul hitam di tengah atas, muncul kecil → melebar berisi ikon + judul + 1 baris keterangan → mengecil → hilang (~4 detik). Klik untuk menutup. Antrian satu per satu. `prefers-reduced-motion` → fade saja. `role="status"`.
- Pemicu: login berhasil (email/Google) & masuk pertama setelah daftar/lengkapi NIM ("Selamat datang, {nama depan}"); tugas dibuat (mahasiswa & admin); pengingat disimpan; notifikasi baru dari polling (pengingat berbunyi, tugas baru dari admin). Lebih dari 2 notifikasi sekaligus → satu island ringkasan.
- Tidak muncul saat refresh/restore sesi. Toast lain (error, edit, "akun dibuat") tetap `sonner`.

### Backend: notifikasi tugas admin
- `fanOutAdminTask` hanya menyalin ke mahasiswa yang belum punya salinan, lalu membuat `Notification` untuk mereka ("Tugas baru: {judul}", mata kuliah + tenggat WIB). Tanpa kolom baru; frontend membedakan jenis lewat `reminderId`.

## Catatan implementasi
- Baris 8/4 dashboard (mahasiswa & admin) kini terbelah mulai `xl`, bukan `lg`: di 1024px dengan sidebar lebar, kolom 4 terlalu sempit.
- Animasi gambar garis recharts dimatikan: `stroke-dasharray` tidak dihitung ulang saat lebar berubah (sidebar dibuka-tutup), garis terpotong.
- Login/daftar/Google/lengkapi NIM memakai `mutateAsync`: callback `mutate(..., { onSuccess })` dibuang TanStack v5 karena halaman sudah unmount oleh redirect route guard setelah `setUser`. Sebelumnya toast sambutan, toast beda peran, dan redirect ke halaman asal (`from`) tidak pernah jalan.
- Item nav di rail memakai `className` string (`useMatch`), karena `TooltipTrigger asChild` (Radix Slot) merusak `className` fungsi milik `NavLink`.

## Approaches yang dipertimbangkan
- Chart "selesai per hari" butuh kolom `completedAt` + migrasi → ditolak, `updatedAt` tidak akurat.
- Sidebar desktop disembunyikan total vs rail ikon → rail ikon dipilih agar navigasi tetap satu klik.
- Island via styling ulang `sonner` vs komponen sendiri (framer-motion) → komponen sendiri, karena morph kapsul tidak bisa dengan toast.
