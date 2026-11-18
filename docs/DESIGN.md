---
name: PulseBento
description: Design system untuk TaskTracker Mahasiswa, diambil dari proyek Google Stitch "Collaborative Workspace Bento Dashboard". Gaya Bento Grid dipadu Pastel Claymorphism.
version: 1.0.0
source: https://stitch.google.com/projects/10549316949753659682
colors:
  # Brand & aksi
  primary: '#18181B'
  primary-hover: '#27272A'
  on-primary: '#FFFFFF'
  accent-lavender: '#D8CEE8'
  accent-lavender-deep: '#7C3AED'
  accent-pink: '#F5D0FE'
  accent-mint: '#DCFCE7'
  accent-cream: '#FEF3C7'
  # Permukaan
  background: '#F3F2EE'
  surface: '#FFFFFF'
  surface-nested: '#F7F6F3'
  surface-dark: '#18181B'
  # Teks
  text-primary: '#18181B'
  text-secondary: '#71717A'
  text-muted: '#A1A1AA'
  # Garis
  border-default: '#E4E4E7'
  border-subtle: '#F0EFEA'
  # Status
  success: '#16A34A'
  warning: '#D97706'
  error: '#DC2626'
  error-container: '#FFDAD6'
  on-error-container: '#93000A'
  # Turunan Material (dibuat otomatis oleh Stitch)
  secondary: '#712AE2'
  secondary-container: '#8A4CFC'
  secondary-fixed: '#EADDFF'
  secondary-fixed-dim: '#D2BBFF'
  surface-container-lowest: '#FFFFFF'
  surface-container-low: '#F5F4F0'
  surface-container: '#EFEEEA'
  surface-container-high: '#E9E8E4'
  surface-container-highest: '#E3E2DF'
  surface-dim: '#DBDAD6'
  on-surface: '#1B1C1A'
  on-surface-variant: '#47464B'
  outline: '#77767B'
  outline-variant: '#C8C5CB'
  inverse-surface: '#30312E'
  inverse-on-surface: '#F2F1ED'
typography:
  font-sans: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
  font-mono: "'JetBrains Mono', monospace"
  display-kpi:         { fontFamily: Plus Jakarta Sans, fontSize: 36px, fontWeight: 600, lineHeight: 42px, letterSpacing: -0.03em }
  display-kpi-mobile:  { fontFamily: Plus Jakarta Sans, fontSize: 30px, fontWeight: 600, lineHeight: 36px, letterSpacing: -0.02em }
  headline-lg:         { fontFamily: Plus Jakarta Sans, fontSize: 28px, fontWeight: 600, lineHeight: 34px, letterSpacing: -0.02em }
  headline-md:         { fontFamily: Plus Jakarta Sans, fontSize: 18px, fontWeight: 600, lineHeight: 24px, letterSpacing: -0.01em }
  headline-sm:         { fontFamily: Plus Jakarta Sans, fontSize: 15px, fontWeight: 600, lineHeight: 20px, letterSpacing: 0 }
  body-md:             { fontFamily: Plus Jakarta Sans, fontSize: 14px, fontWeight: 400, lineHeight: 21px, letterSpacing: 0 }
  caption-sm:          { fontFamily: Plus Jakarta Sans, fontSize: 12px, fontWeight: 500, lineHeight: 17px, letterSpacing: 0.01em }
  code-sm:             { fontFamily: JetBrains Mono,    fontSize: 12px, fontWeight: 500, lineHeight: 16px, letterSpacing: 0 }
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  gutter: 24px
  gutter-sm: 16px
  margin: 32px
  margin-sm: 16px
rounded:
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  full: 9999px
shadows:
  card: '0 2px 12px -2px rgba(24, 24, 27, 0.04), 0 1px 3px -1px rgba(24, 24, 27, 0.02)'
  floating: '0 12px 24px -6px rgba(24, 24, 27, 0.12)'
  border-hairline: '0 0 0 1px #E4E4E7'
---

# PulseBento — Design System

Design system untuk **TaskTracker Mahasiswa**, aplikasi manajemen tugas akademik. Sumbernya proyek Google Stitch *Collaborative Workspace Bento Dashboard*. Token di frontmatter adalah sumber kebenaran; bagian di bawah menjelaskan cara memakainya.

## 1. Filosofi visual

PulseBento menggabungkan dua hal:

- **Bento Grid** untuk struktur. Informasi dipecah ke kartu-kartu modular berukuran beda, disusun di grid yang rapi.
- **Pastel Claymorphism** untuk rasa. Sudut sangat membulat, bayangan lembut nyaris tak terlihat, aksen warna pastel yang kalem.

Fondasinya: kanvas alabaster hangat (`#F3F2EE`), kartu bento putih bersih (`#FFFFFF`), navigasi charcoal kontras tinggi (`#18181B`), dan aksen lavender lembut (`#D8CEE8`). Hasilnya terasa tenang, rapi, dan modern, tanpa kesan dingin.

**Prinsip:**
1. Netral dulu, warna belakangan. Sebagian besar layar tetap putih, alabaster, dan charcoal. Warna pastel hanya untuk penanda kategori, status, atau highlight.
2. Kedalaman dari layer, bukan dari bayangan tebal. Hierarki dibangun dengan kanvas → kartu putih → sub-kartu `surface-nested`.
3. Bentuk membulat konsisten. Makin kecil elemennya, makin bulat: kartu 24px, sub-kartu 16px, elemen atomik berbentuk pill.

## 2. Warna

### Peran inti

| Token | Hex | Pemakaian |
|---|---|---|
| `background` | `#F3F2EE` | Kanvas halaman (alabaster hangat) |
| `surface` | `#FFFFFF` | Kartu bento utama |
| `surface-nested` | `#F7F6F3` | Sub-kartu di dalam kartu, area input, baris list |
| `surface-dark` / `primary` | `#18181B` | Sidebar/navigasi, tombol utama, kartu highlight gelap |
| `primary-hover` | `#27272A` | Hover tombol utama |
| `text-primary` | `#18181B` | Judul dan teks utama |
| `text-secondary` | `#71717A` | Teks pendukung, label |
| `text-muted` | `#A1A1AA` | Placeholder, metadata, timestamp |
| `border-default` | `#E4E4E7` | Garis input dan kartu |
| `border-subtle` | `#F0EFEA` | Divider di dalam kartu |

### Aksen pastel

| Token | Hex | Pemakaian yang disarankan |
|---|---|---|
| `accent-lavender` | `#D8CEE8` | Aksen utama: chip aktif, highlight kartu, ilustrasi |
| `accent-lavender-deep` | `#7C3AED` | Link, ikon aktif, fokus ring, progress bar |
| `accent-pink` | `#F5D0FE` | Kategori/tag sekunder |
| `accent-mint` | `#DCFCE7` | Latar status "selesai" / positif |
| `accent-cream` | `#FEF3C7` | Latar status "tenggat dekat" / pengingat |

### Status

| Token | Hex | Pemakaian |
|---|---|---|
| `success` | `#16A34A` | Tugas selesai, badge "SIAKAD Sync Terhubung" |
| `warning` | `#D97706` | Tenggat dekat |
| `error` | `#DC2626` | Error validasi, tugas terlambat |

Pasangkan teks status dengan latar pastel yang senada: `success` di atas `accent-mint`, `warning` di atas `accent-cream`, `error` di atas `error-container`.

> Token turunan Material (`secondary`, `surface-container-*`, `outline`, dst.) dibuat otomatis oleh Stitch dan disimpan di frontmatter untuk kompatibilitas. Untuk UI sehari-hari, pakai token inti di atas.

## 3. Tipografi

Font utama **Plus Jakarta Sans**, fallback ke Inter lalu font sistem. **JetBrains Mono** untuk angka dan data yang perlu rata kolom: NIM, kode mata kuliah, ID tugas, timestamp.

| Token | Ukuran / line-height | Weight | Tracking | Pemakaian |
|---|---|---|---|---|
| `display-kpi` | 36 / 42 | 600 | -0.03em | Angka KPI besar di kartu statistik |
| `display-kpi-mobile` | 30 / 36 | 600 | -0.02em | Angka KPI di mobile |
| `headline-lg` | 28 / 34 | 600 | -0.02em | Judul halaman |
| `headline-md` | 18 / 24 | 600 | -0.01em | Judul kartu bento |
| `headline-sm` | 15 / 20 | 600 | 0 | Judul sub-kartu, nama item list |
| `body-md` | 14 / 21 | 400 | 0 | Teks isi |
| `caption-sm` | 12 / 17 | 500 | 0.01em | Label, badge, metadata |
| `code-sm` | 12 / 16 | 500 | 0 | NIM, kode, angka tabular |

Aturan:
- Semua heading memakai weight 600. Jangan pakai 700+.
- Tracking negatif hanya untuk ukuran besar (≥18px).
- Angka KPI selalu `display-kpi`, label di bawahnya `caption-sm` + `text-secondary`.

## 4. Spasi & layout

Skala dasar 4px: `4 · 8 · 16 · 24 · 32 · 48`.

- **Margin halaman:** 32px desktop, 16px mobile.
- **Gutter antar kartu bento:** 24px desktop, 16px mobile.
- **Padding kartu bento utama:** 24px.
- **Padding sub-kartu:** 16px.
- **Jarak elemen dalam kartu:** 8–16px.

### Bento grid

- Desktop: grid 12 kolom. Kartu mengambil 3, 4, 6, 8, atau 12 kolom. Variasikan ukuran supaya komposisi tidak monoton (mis. satu kartu 8 kolom + satu 4 kolom, lalu tiga kartu 4 kolom).
- Tablet: 6 kolom.
- Mobile: 1 kolom, kartu ditumpuk penuh.
- Kartu dalam satu baris punya tinggi yang sama.

### Split-screen (halaman autentikasi)

- Desktop: kiri 6 kolom = panel visual (showcase dan narasi akademik), kanan 6 kolom = form.
- Mobile: panel visual disembunyikan atau diringkas jadi header; form tampil penuh.
- Kontainer utama memakai radius 32px (`rounded.2xl`) di atas kanvas abu hangat.

## 5. Bentuk & elevasi

| Elemen | Radius |
|---|---|
| Kontainer besar / panel auth | 32px (`2xl`) |
| Kartu bento utama | 24px (`xl`) |
| Sub-kartu | 16px (`lg`) |
| Input, dropdown | 12px (`md`) |
| Elemen kecil (thumbnail, ikon box) | 8px (`sm`) |
| Tombol, chip, badge, avatar, toggle | 9999px (`full`) |

| Bayangan | Nilai | Pemakaian |
|---|---|---|
| `card` | `0 2px 12px -2px rgba(24,24,27,.04), 0 1px 3px -1px rgba(24,24,27,.02)` | Semua kartu bento |
| `floating` | `0 12px 24px -6px rgba(24,24,27,.12)` | Dropdown, popover, modal, toast |
| `border-hairline` | `0 0 0 1px #E4E4E7` | Ganti border 1px tanpa menggeser layout |

Bayangan selalu tipis. Kalau sebuah kartu perlu menonjol, ubah warna latarnya (mis. `surface-dark` atau `accent-lavender`), jangan tebalkan bayangannya.

## 6. Komponen

### Kartu bento
- Latar `surface`, radius 24px, padding 24px, bayangan `card`.
- Header: judul `headline-md` di kiri, aksi sekunder (ikon atau link "Lihat semua") di kanan.
- Varian **gelap**: latar `surface-dark`, teks putih, dipakai untuk kartu highlight (mis. ringkasan minggu ini).
- Varian **aksen**: latar `accent-lavender` / `accent-mint` / `accent-cream`, teks `text-primary`.

### Sub-kartu
- Latar `surface-nested`, radius 16px, padding 16px, tanpa bayangan.
- Dipakai untuk item tugas, baris jadwal, atau statistik kecil di dalam kartu bento.

### Tombol
| Varian | Latar | Teks | Catatan |
|---|---|---|---|
| Primary | `primary` `#18181B` | putih | Hover `primary-hover` |
| Secondary | `surface` | `text-primary` | `border-hairline` |
| Accent | `accent-lavender` | `text-primary` | Untuk CTA lembut |
| Ghost | transparan | `text-secondary` | Hover latar `surface-nested` |

Semua tombol berbentuk pill, tinggi 40px (default) atau 32px (kecil), padding horizontal 16–20px, teks `body-md` weight 600.

### Input
- Latar `surface-nested` atau `surface`, `border-default` 1px, radius 12px, tinggi 44px.
- Fokus: border `accent-lavender-deep` + ring 3px lavender transparan.
- Label `caption-sm` `text-secondary` di atas field. Error: border `error` + pesan `caption-sm` merah.
- Field NIM memakai `font-mono`.

### Chip & badge
- Pill, padding 4px 10px, teks `caption-sm`.
- Badge status: latar pastel + titik/teks warna status. Contoh: **SIAKAD Sync Terhubung** = latar `accent-mint`, teks dan titik `success` `#16A34A`, titik boleh berdenyut pelan.

### Role switcher (segmented control)
- Kontainer pill latar `surface-nested`, padding 4px.
- Opsi aktif: pill `surface` dengan bayangan `card` (atau `primary` dengan teks putih untuk kontras tinggi). Opsi pasif: teks `text-secondary`.
- Dipakai untuk memilih peran **Mahasiswa / Administrator** di halaman login.

### Navigasi
- Sidebar atau top bar berlatar `surface-dark`, ikon dan teks putih/abu muda.
- Item aktif: pill `accent-lavender` dengan teks `text-primary`, atau pill putih transparan 10%.

### Progress & KPI
- Progress bar: track `surface-nested`, isi `accent-lavender-deep`, radius penuh, tinggi 6–8px.
- Kartu KPI: angka `display-kpi`, label `caption-sm`, indikator tren `success`/`error` kecil.

## 7. Layar dalam proyek

1. **TaskTracker Mahasiswa — Dashboard Akademik** (desktop 1280px). Dashboard bento: ringkasan tugas, KPI, jadwal, progres mata kuliah.
2. **Modul Autentikasi & Akun** (2 layar). Login, Sign Up, dan role switcher Mahasiswa/Administrator dengan layout split-screen card:
   - Kiri: visual showcase dan narasi akademik, termasuk badge "SIAKAD Sync Terhubung".
   - Kanan: form dengan kanvas abu hangat dan kontainer radius 32px.
   - NIM ditampilkan dengan JetBrains Mono.

## 8. Aksesibilitas

- Teks `text-primary` di atas `surface`/`background` lolos WCAG AAA. `text-secondary` lolos AA untuk teks isi.
- `text-muted` (`#A1A1AA`) kontrasnya rendah: pakai hanya untuk placeholder dan metadata non-esensial, jangan untuk informasi penting.
- Aksen pastel adalah **latar**, bukan warna teks. Teks di atasnya tetap `text-primary`.
- Status jangan hanya dibedakan warna: sertakan ikon atau label teks.
- Fokus keyboard selalu terlihat (ring lavender-deep 3px).
- Target sentuh minimal 44×44px di mobile.

## 9. Contoh CSS variables

```css
:root {
  --color-primary: #18181B;
  --color-primary-hover: #27272A;
  --color-accent-lavender: #D8CEE8;
  --color-accent-lavender-deep: #7C3AED;
  --color-accent-pink: #F5D0FE;
  --color-accent-mint: #DCFCE7;
  --color-accent-cream: #FEF3C7;
  --color-bg: #F3F2EE;
  --color-surface: #FFFFFF;
  --color-surface-nested: #F7F6F3;
  --color-text: #18181B;
  --color-text-secondary: #71717A;
  --color-text-muted: #A1A1AA;
  --color-border: #E4E4E7;
  --color-border-subtle: #F0EFEA;
  --color-success: #16A34A;
  --color-warning: #D97706;
  --color-error: #DC2626;

  --font-sans: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-2xl: 32px;
  --radius-full: 9999px;

  --shadow-card: 0 2px 12px -2px rgba(24, 24, 27, 0.04), 0 1px 3px -1px rgba(24, 24, 27, 0.02);
  --shadow-floating: 0 12px 24px -6px rgba(24, 24, 27, 0.12);
}
```

## 10. Catatan inkonsistensi di sumber

Proyek Stitch menyimpan tiga nilai berbeda untuk latar kanvas:
- `#F3F2EE` di token PulseBento dan di teks filosofi visual (dipakai di dokumen ini),
- `#FAF9F5` di palet Material turunan Stitch,
- `#E7E5E0` di prompt modul autentikasi ("soft warm gray").

Selain itu, `primary` versi Material bernilai `#000000`, sedangkan token PulseBento memakai `#18181B`. Dokumen ini mengikuti token PulseBento. Samakan di Stitch kalau ingin semua layar konsisten.
