# ADS (Abi Digital Solutions) — v22 "Living Roots"
Semua fitur v21 tetap: WhatsApp, tema terang/gelap, PWA, SEO, FAQ, form, portfolio, loader. Service worker: `ads-v22`.

## Baru di v22
- **Akar & cabang satu pohon, dua pencahayaan:** `assets/bonsai/root-{light,dark}.webp` dan `branch-{light,dark}.webp` diberi kontras kulit kayu, bayangan celah (AO), cahaya arah, dan rim light perunggu di tema gelap (bukan sekadar filter brightness). Hanya aset tema aktif yang dimuat.
- **Integrasi ke kayu:** bayangan kontak + ambient yang mengikuti bentuk akar (`root-shadow.webp`, `branch-shadow.webp`), tanah, serpihan kulit kayu, kerikil dan lumut di pangkal (`ground-*.webp`), serta cahaya hangat di belakang pohon.
- **Daun, ranting, bunga:** ranting tambahan dengan daun berurat (terang/bayangan) dan bunga 5 kelopak berbenang sari, dibuat dengan `tools/make_assets.py`. Titik target lebah/capung ada di `bonsai-data.js` sebagai elemen tak terlihat; daun bergoyang pelan bergantian (`.bz-lv`).
- **Serangga:** sprite lebah (bulu, mata, antena, kaki, urat sayap) dan capung (mata besar, abdomen bersegmen, 4 sayap berurat) digambar sekali lalu dipakai ulang. Lebah mendarat di bunga, kaki bergerak, sayap melambat; capung hinggap sejajar ranting.
- **3 layer kedalaman:** belakang (canvas di bawah teks & pohon), tengah, depan (melintas dekat layar: membesar, bayangan kuat, sedikit blur). Maks 4 serangga di PC, 3 di HP; otomatis berkurang saat FPS rendah; berhenti saat tab tersembunyi, reduced-motion, hemat data.

## Mengubah aset
`python3 tools/make_assets.py` (butuh numpy, opencv-python, Pillow) membuat ulang semua aset dari gambar sumber.

## Pasang
Upload SEMUA isi folder ke root repo GitHub (termasuk `assets/bonsai/`, `bonsai.js`, `bonsai.css`), buka sekali lalu muat ulang.

Website HTML + CSS + JavaScript murni (tanpa build, tanpa library). Konsep: walnut hangat + kuningan + motif penggaris, dengan mode gelap & terang otomatis.

## Pasang
Upload SEMUA isi folder ini ke root repository GitHub (timpa file lama, termasuk `assets/`), lalu pastikan `bugs.js` ikut terupload. Setelah publish, buka sekali lalu muat ulang (service worker sudah naik ke `ads-v12`).

## Yang berubah di v12
- Tanpa layar loading (sebelumnya menahan halaman min. 2,1 detik), tanpa cahaya kursor, tanpa blur/backdrop-filter. v17: loading screen 4 detik "bengkel digital" (inline di index.html); serangga = capung & lebah lewat `bugs.js` (satu canvas, ±6 serangga, berhenti saat tab tersembunyi / reduce-motion).
- Foto kayu hanya di hero, CTA, footer; sisanya warna solid, jadi teks lebih terbaca.
- Font: Bricolage Grotesque (judul) + Plus Jakarta Sans (isi).
- Hero: laptop + HP + layar belakang dari screenshot proyek asli, statistik berbentuk penggaris.
- Layanan jadi daftar baris; proses kerja bernomor; FAQ bergaris; portfolio 2 kolom di HP (halaman HP ±32% lebih pendek).
- Tampil baik di HP (360–430px), tablet, mode "situs desktop" di HP (±980px), dan PC.

## Edit konten (bagian `CONFIG` di `script.js`)
`whatsapp`, `experience`, `contacts`, `projects`, `hero` (3 slug: laptop, HP, layar belakang), `services`, `skills`, `points`, `steps`. Tambah project: salin satu blok + screenshot 800x500 `.webp` di `assets/projects/`.

## Warna & tema
Token ada di `:root` (gelap) dan `[data-theme=light]` paling atas `style.css`. Kekuatan tekstur hero: `--wood-o`.

## PWA
`manifest.webmanifest`, `sw.js`, `icons/`. Jika file diubah, naikkan `VER` di `sw.js`.
