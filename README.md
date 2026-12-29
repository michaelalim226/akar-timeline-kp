# 🌿 Akar KP — Jurnal Akar Kegiatan Kerja Praktik Tim

Aplikasi web dashboard kolaboratif untuk mencatat kegiatan harian Kerja Praktik (KP) bersama teman-teman satu kelompok, divisualisasikan sebagai **jalinan akar pohon estetik (Earthy Roots)** yang terus menjuntai dan bertumbuh ke bawah seiring bertambahnya tanggal dan catatan.

## ✨ Fitur Utama

- **Visual Akar Pohon Menurun Dinamis (SVG Organik)** — Batang akar utama yang melilit ke bawah dari pangkal tanah, membentuk simpul di setiap tanggal KP, dan menumbuhkan cabang melengkung lengkap dengan daun & kuncup ke setiap kartu catatan.
- **Langsung Pakai Tanpa Login** — Kamu dan teman-teman cukup memilih nama (atau menambahkan anggota baru dalam 1 klik) di pojok kanan atas untuk langsung menambah catatan, memberi reaksi, dan berkomentar.
- **Sinkronisasi Tim Otomatis (Polling ±12 detik)** — Jika kamu dan teman membuka dashboard secara bersamaan, catatan baru, reaksi emoji, dan balasan muncul otomatis (juga saat tab kembali fokus). Indikator sync di header bisa diklik untuk refresh manual.
- **Catatan KP Lengkap + Kolaborasi Tim** — Tanggal, penulis, kategori (`Project`, `Lapangan`, `Laporan`, `Rapat`, `Riset`, `Presentasi`), mood kegiatan, link lampiran (Notion/Figma/GitHub/Docs), upload foto dokumentasi (otomatis dikompresi), reaksi emoji, serta balasan komentar per catatan.
- **Filter & Ringkasan Tim** — Filter cepat per anggota, kategori, kata kunci, rentang tanggal, arah akar (`↓ Kronologis` / `↑ Terbaru`), serta panel statistik kontribusi anggota dan distribusi kategori.
- **Ekspor Logbook Laporan KP (.md)** — Unduh seluruh catatan kronologis dalam format Markdown agar mudah dipindahkan ke laporan akhir KP.

## 🚀 Cara Menjalankan di Laptop (Lokal / Wi-Fi Sama)

```bash
npm install
npm start
```

Buka `http://localhost:3000`. Jika teman berada di jaringan Wi-Fi yang sama, mereka bisa membuka `http://<IP-LAPTOP-KAMU>:3000`.

## 🌐 Deploy Online Gratis via Vercel (Tanpa Kartu Kredit)

Arsitektur: **Vercel (serverless Express) + GitHub-as-a-Database**. Vercel tidak bisa menyimpan file permanen, jadi setiap perubahan catatan di-commit otomatis ke repo GitHub (`data/store.json` + foto di `uploads/`).

1. Push proyek ini ke repository GitHub (gratis).
2. Buka [Vercel](https://vercel.com) → **Add New → Project** → import repo tersebut.
3. Konfigurasi: Framework Preset **Express**, Build Command **kosong**, Output Directory **N/A**, Root `./`.
4. Tambahkan **Environment Variable**:
   - `GITHUB_TOKEN` — Fine-grained Personal Access Token GitHub (akses hanya ke repo ini, permission **Contents: Read and write**). Buat di GitHub → Settings → Developer settings → Fine-grained tokens.
   - (Opsional) `GITHUB_REPO` (default `michaelalim226/akar-timeline-kp`) dan `GITHUB_BRANCH` (default `main`).
5. Klik **Deploy**. Aplikasi live di `https://<nama-proyek>.vercel.app` dan bisa dibagikan ke teman kelompok.

Alur perubahan kode: edit → `git add` / `git commit` / `git push` → Vercel otomatis redeploy.

> **Cara kerja penyimpanan:** `lib/storage.js` adalah adapter ganda. Di Vercel (ada `GITHUB_TOKEN`) baca/tulis via GitHub Contents API dengan retry otomatis saat bentrok commit (dua orang menyimpan bersamaan). Di lokal (tanpa token) otomatis fallback ke file sistem, jadi `npm start` tetap jalan seperti biasa.
>
> **Cadangan:** Gunakan tombol **Ekspor Logbook (.md)** secara berkala untuk mencadangkan jurnal KP ke laporan.
