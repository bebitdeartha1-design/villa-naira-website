# Villa Naira Bali — Website Promosi & Reservasi

Website resmi **Villa Naira** di Sibang Gede, Abiansemal, Kabupaten Badung, Bali.

- **Website Live Utama (Firebase Hosting):** https://villanaira.web.app
- **Website Live Alternatif (Surge.sh):** https://villanaira.surge.sh & https://villa-naira-bali.surge.sh
- **Database (Firebase Cloud Firestore):** Project `villa-naira-bali` (`reservations` & `reviews`)
- **Kontak WhatsApp:** `0812-3835-5725`
- **Instagram:** [@villanaira_](https://www.instagram.com/villanaira_?igsh=MXZ4djYzY3NpOXdscg==)

## Struktur Proyek
- `index.html` — Halaman utama promosi, galeri foto, video tur, fasilitas, peta lokasi, dan form reservasi.
- `css/styles.css` — Desain tema Luxury Tropical Resort responsif.
- `js/main.js` — Interaktivitas galeri, lightbox, video playlist, filter fasilitas, dan reservasi WhatsApp.
- `js/firebase-service.js` — Integrasi Cloud Firestore Modular SDK untuk menyimpan data reservasi tamu.
- `firestore.rules` & `firestore.indexes.json` — Aturan keamanan dan indeks Cloud Firestore.
- `assets/images/naira/` & `assets/videos/` — Foto dan video asli Villa Naira.
