# Momenta Photobooth — Platform Katalog & Undangan Digital

Platform Katalog Tema & Undangan Digital **Momenta Photobooth & Videobooth** yang mendukung **GitHub Pages (gratis, online 24 jam)** maupun **Full-Stack Server lokal** (Node.js + Express).

## Deploy Online ke GitHub Pages (Otomatis)

Proyek ini sudah dilengkapi workflow otomatis di `.github/workflows/deploy.yml`:

1. Buat repository baru (Public) di [github.com/new](https://github.com/new), misal bernama `momenta-undangan` (kosongkan centang README/.gitignore).
2. Hubungkan dan kirim kode dari komputer Anda:
   ```powershell
   git remote add origin https://github.com/USERNAME_ANDA/momenta-undangan.git
   git push -u origin main
   ```
3. Buka repository Anda di GitHub → menu **Settings** → **Pages** → pada bagian **Build and deployment / Source**, pilih **GitHub Actions**.
4. Tunggu ~1 menit di tab **Actions** hingga muncul centang hijau — website Anda langsung online di:
   `https://USERNAME_ANDA.github.io/momenta-undangan/`

## Fitur Utama
- **Halaman Katalog (`/`)**: Logo Momenta Photobooth, 3 tab kategori (`Wedding`, `Animasi`, `Non Wedding` → `Birthday` & `Khitan & Aqiqah`), 16 variasi tema aktif dalam mockup iPhone 9:16, badge `NEW !!!`, tombol `Lihat Contoh`, dan tombol order WhatsApp.
- **Engine Undangan Digital (`/#/u/:slug?to=Nama+Tamu` di GitHub Pages atau `/u/:slug?to=...` di Server)**:
  - Tema utama **Sage Classic** (`nadia-rafi`) lengkap dengan cover `100vh` scroll-lock, slideshow grayscale, 3-layer mountains wave, musik latar otomatis + tombol musik mengambang, profil mempelai oval 2 kolom, carousel lingkaran, countdown live, Akad & Resepsi + Google Maps & Google Calendar, galeri 2x3 + Lightbox modal, Q.S. Ar-Rum: 21, Amplop Digital opsional, RSVP & Ucapan, kartu penutup frosted glass, dan footer berlogo Momenta Photobooth.
  - 15 variasi tema tambahan (`Noir Gold`, `Dusty Rose`, `Midnight Navy`, `Ivory Editorial`, `Terracotta Boho`, `Emerald Royal`, `Mocha Minimalist`, `Monochrome Vogue`, 3 tema `Animasi`, 2 tema `Birthday`, dan 2 tema `Khitan & Aqiqah`).
- **Admin Studio (`/#/admin` atau `/admin`)**: Kelola daftar undangan, **Generator Link Tamu WA Massal (`?to=`)**, rekap RSVP + Export CSV, dan pengaturan brand.

## Menjalankan di Komputer Lokal (Full Server)
```powershell
npm.cmd run build
npm.cmd start
```
Lalu buka `http://localhost:3001`.
