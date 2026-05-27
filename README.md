# ZutoFit 👑 - Responsive Fitness & Diet Tracker

ZutoFit adalah aplikasi tracker kesehatan, diet, hidrasi, dan olahraga personal berbasis web yang responsif, interaktif, dan modern. Aplikasi ini dirancang khusus oleh **Maul** untuk mendukung gaya hidup sehat dan disiplin tinggi **King Zuto**.

Seluruh data diproses secara lokal di browser Anda menggunakan `localStorage`, sehingga semua data progres harian dan target kustom tetap aman dan tidak akan hilang saat halaman direfresh atau browser ditutup.

## ✨ Fitur Utama

- **Dashboard Ringkasan (Overview)**: 
  - Progres harian untuk Kalori Terbakar, Kalori Masuk, Konsumsi Air Hidrasi, dan Workout Streak.
  - Target olahraga harian yang dinamis (Lari, Push-up, Sit-up) dengan label status otomatis ("Belum Mulai", "Berjalan", "Selesai! 🎉").
  - Kata-kata motivasi harian yang menyemangati perjuangan diet King Zuto.
  - Riwayat aktivitas terpadu kronologis yang menggabungkan asupan makanan dan catatan olahraga.

- **Fitness Tracker (Latihan Fisik)**:
  - Input log cepat dan manual untuk durasi lari, push-up, dan sit-up.
  - Fitur pencatatan olahraga tambahan kustom (misal: Angkat Beban, Renang, Yoga) beserta estimasi kalori yang terbakar secara akurat.
  - Daftar olahraga harian yang bisa dihapus secara dinamis jika salah catat.

- **Diet & Water Tracker**:
  - Pelacak hidrasi harian dengan visualisasi animasi gelas air yang terisi seiring progres.
  - Log cepat air mineral (+250ml, +500ml, +1L) serta opsi input kustom ml.
  - Pencatat kalori makanan (Sarapan, Makan Siang, Makan Malam, Camilan) lengkap dengan visualisasi penghitungan defisit kalori bersih harian (Intake vs. Active Burn + BMR).

- **Atur Target (Settings)**:
  - Konfigurasi kustom untuk target lari, push-up, sit-up, batas asupan kalori masuk, target air minum harian, dan target aktif kalori terbakar.
  - Fitur Zona Bahaya untuk menghapus progres harian atau melakukan reset total setelan aplikasi.

## 🛠️ Cara Menjalankan Aplikasi

Aplikasi ini bersifat **serverless (Single Page Application)**, sehingga tidak membutuhkan instalasi server, Node.js, atau database eksternal apa pun!

1. Masuk ke folder `diet-tracker` di Desktop Anda.
2. Cukup klik ganda (double-click) pada file `index.html` untuk langsung membukanya di browser favorit Anda (Google Chrome, Safari, Microsoft Edge, dll.).
3. Anda juga bisa langsung menguji seluruh fitur log, edit target, dan penyimpanan datanya secara real-time.

## 🚀 Cara Mengunggah ke GitHub (Push to Git)

Untuk mencadangkan atau meng-host kode aplikasi ini di akun GitHub Anda, ikuti langkah-langkah mudah berikut lewat Terminal:

1. Buka aplikasi **Terminal** di Mac Anda.
2. Masuk ke direktori projek ini:
   ```bash
   cd /Users/shikifujinn/Desktop/diet-tracker
   ```
3. Inisialisasi repositori Git baru:
   ```bash
   git init
   ```
4. Tambahkan seluruh file projek:
   ```bash
   git add .
   ```
5. Buat commit pertama Anda:
   ```bash
   git commit -m "feat: inisialisasi aplikasi ZutoFit tracker diet responsif v1.0"
   ```
6. Buat repositori baru di GitHub (misal bernama `ZutoFit`), lalu hubungkan dan dorong kodenya:
   ```bash
   git branch -M main
   git remote add origin https://github.com/USERNAME_ANDA/ZutoFit.git
   git push -u origin main
   ```

---
*Dibuat dengan penuh rasa hormat dan kerja keras oleh Maul untuk King Zuto 👑. Tetap bugar, tetap berkuasa!*
