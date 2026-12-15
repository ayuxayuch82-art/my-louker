# 💼 my loker

**Lowongan part-time untuk mahasiswa di Makassar dan sekitarnya.**
Gratis, tanpa biaya, bisa diakses siapa saja. Tema biru dinamis & aesthetic.

![type](https://img.shields.io/badge/type-static%20site-3b82f6) ![license](https://img.shields.io/badge/free-100%25-22d3ee) ![deps](https://img.shields.io/badge/dependencies-none-success)

---

## ✨ Fitur

- **Geolocation** — pakai lokasi browser, lowongan diurutkan dari yang terdekat (rumus Haversine).
- **22 lowongan contoh** di area nyata Makassar: Panakkukang, Rappocini, Daya, Tamalanrea, Tanjung Bunga, Losari, Antang, BTP, dll.
- **Filter lengkap** — pencarian teks, kategori, area, jadwal, jarak (≤ 2/5/10/20 km), tipe (on-site/remote), 4 opsi sort.
- **Modal detail** dengan peta OpenStreetMap & tombol lamar langsung via WhatsApp.
- **Bookmark** lowongan favorit (tersimpan di localStorage, tanpa akun).
- **Panel admin** (`admin.html`) — tambah, hapus, reset ke data awal, dan export/import lowongan.
- **100% gratis** — tanpa biaya pendaftaran, tanpa login, tanpa server berbayar.
- **Aman** — semua input divalidasi & di-escape sebelum dirender (XSS-safe).

## 📁 Struktur file

```
my-loker-package/
├── .nojekyll          # nonaktifkan Jekyll di GitHub Pages
├── index.html         # halaman utama (lowongan)
├── admin.html         # panel admin (kelola lowongan)
├── netlify.toml       # konfigurasi Netlify
├── vercel.json        # konfigurasi Vercel
├── README.md          # file ini
├── css/
│   ├── style.css      # tema biru + app styles
│   └── admin.css      # table, form, dashboard admin
└── js/
    ├── data.js        # data awal (SEED_JOBS) + colorFor + getJobs/saveJobs
    ├── utils.js       # esc, toInt, sanitizeQuery, sanitizeJob, toast, dll
    ├── app.js         # logika halaman utama
    └── admin.js       # logika panel admin
```

## 🚀 Cara pakai

### Opsi A — buka langsung (lokal)
1. Download & unzip paket ini.
2. Buka `index.html` di browser. Selesai.

### Opsi B — deploy ke Netlify
1. Drag-and-drop folder ini ke [app.netlify.com/drop](https://app.netlify.com/drop), atau
2. Hubungkan repo Git berisi folder ini — `netlify.toml` sudah mengatur publish dir = `.`.

### Opsi C — deploy ke Vercel
1. `npm i -g vercel` lalu `vercel` di dalam folder ini, atau
2. Import repo Git di [vercel.com/new](https://vercel.com/new) — `vercel.json` sudah mengatur config.

### Opsi D — GitHub Pages
1. Push folder ini ke branch `main` (atau `docs/`).
2. Settings → Pages → source: branch `main` / root.
3. `.nojekyll` membuat file/folder yang diawali `_` tetap dipublikasikan.

## 🔐 Keamanan

- **HTML escaping** — helper `esc()` melindungi semua interpolasi data ke `innerHTML` (defense-in-depth).
- **Validasi input** — `sanitizeQuery()` (pencarian), `isValidCoord()` (geolocation), `toInt()` (id dari DOM), `sanitizeJob()` (form admin).
- **Sanitize storage** — `sanitizeBookmarks()` dan `getJobs()` membersihkan data dari localStorage sebelum dipakai.
- **No eval / no innerHTML dari user** — semua render lewat template literal yang di-escape.

## 👥 Untuk siapa

- **Mahasiswa Makassar** yang mencari kerja part-time fleksibel.
- **Pemilik usaha lokal** yang ingin membuka lowongan gratis.
- **Developer** yang ingin mempelajari vanilla JS + geolocation tanpa framework.

## 📝 Catatan

Data lowongan bersifat **contoh** dan disimpan di localStorage browser. Untuk produksi nyata, ganti `getJobs()`/`saveJobs()` di `js/data.js` dengan panggilan API backend.

## 📜 Lisensi

Bebas dipakai, dimodifikasi, dan dikembangkan. Dibuat untuk para pejuang skripsi & isi dompet 🫶
