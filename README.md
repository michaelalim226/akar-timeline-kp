# 🌿 Akar KP — Jurnal Akar Kegiatan Kerja Praktik Tim

Aplikasi web dashboard kolaboratif untuk mencatat kegiatan harian Kerja Praktik (KP) bersama teman-teman satu kelompok, divisualisasikan sebagai **jalinan akar pohon estetik (Earthy Roots)** yang terus menjuntai dan bertumbuh ke bawah seiring bertambahnya tanggal dan catatan.

## ✨ Fitur Utama

- **Visual Akar Pohon Menurun Dinamis (SVG Organik)** — Batang akar utama yang melilit ke bawah dari pangkal tanah, membentuk simpul di setiap tanggal KP, dan menumbuhkan cabang melengkung lengkap dengan daun & kuncup ke setiap kartu catatan.
- **Langsung Pakai Tanpa Login** — Kamu dan teman-teman cukup memilih nama (atau menambahkan anggota baru dalam 1 klik) di pojok kanan atas untuk langsung menambah catatan, memberi reaksi, dan berkomentar.
- **Sinkronisasi Real-Time (SSE)** — Jika kamu dan teman membuka dashboard secara bersamaan, catatan baru, reaksi emoji, dan balasan langsung muncul otomatis.
- **Catatan KP Lengkap + Kolaborasi Tim** — Tanggal, penulis, kategori (`Project`, `Lapangan`, `Laporan`, `Rapat`, `Riset`, `Presentasi`), mood kegiatan, link lampiran (Notion/Figma/GitHub/Docs), upload foto dokumentasi (otomatis dikompresi), reaksi emoji, serta balasan komentar per catatan.
- **Filter & Ringkasan Tim** — Filter cepat per anggota, kategori, kata kunci, rentang tanggal, arah akar (`↓ Kronologis` / `↑ Terbaru`), serta panel statistik kontribusi anggota dan distribusi kategori.
- **Ekspor Logbook Laporan KP (.md)** — Unduh seluruh catatan kronologis dalam format Markdown agar mudah dipindahkan ke laporan akhir KP.

## 🚀 Cara Menjalankan di Laptop (Lokal / Wi-Fi Sama)

```bash
npm install
npm start
```

Buka `http://localhost:3000`. Jika teman berada di jaringan Wi-Fi yang sama, mereka bisa membuka `http://<IP-LAPTOP-KAMU>:3000`.

## 🌐 Cara Agar Bisa Diakses Teman Secara Online (Gratis)

Proyek ini sudah dilengkapi `render.yaml` dan siap deploy:

1. Upload folder proyek ini ke repository **GitHub** (gratis).
2. Buka [Render](https://render.com) → **New +** → **Blueprint** (atau **Web Service**) → pilih repo GitHub kamu.
3. Render otomatis mendeteksi `npm install` & `npm start`. Setelah selesai, kamu akan mendapat link publik `https://akar-kp.onrender.com` yang bisa langsung dibagikan ke teman-teman kelompok KP!
4. Alternatif lain yang juga mendukung Node.js + penyimpanan disk: **Railway**, **Fly.io**, atau VPS kampus/pribadi.

> **Catatan Penyimpanan:** Seluruh catatan tersimpan otomatis di `data/store.json` dan foto di folder `uploads/`. Pada paket gratis Render, disk dapat ter-reset saat redeploy — gunakan tombol **Ekspor** secara berkala untuk mencadangkan logbook KP dalam format Markdown.
