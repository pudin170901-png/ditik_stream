# DiTik — TikTok Live Overlay Studio (Tauri v2 + VPS PHP 8.2 + Node.js Worker)

Aplikasi desktop **DiTik** berbasis **Tauri v2** yang terhubung penuh ke VPS (`https://ditik.saz.web.id`) untuk mengelola member, koneksi TikTok LIVE, dan overlay interaktif OBS.

## Struktur Folder
```text
DiTik Stream/
├── desktop/            # Aplikasi Desktop Tauri v2 (React + TypeScript + Tailwind + Rust)
│   ├── src/
│   │   ├── assets/     # Logo DiTik (ditik-logo.svg)
│   │   ├── components/ # Sidebar, Toast, OverlayPreviewCanvas
│   │   ├── pages/      # Login, Admin (Data Member), Member (Dashboard, Overlay, Running Text, Music Request, Auto Caption, Informasi)
│   │   ├── services/   # API client tersinkron ke https://ditik.saz.web.id/api
│   │   └── utils/      # overlayRegistry.ts (mudah tambah template baru!)
│   └── src-tauri/      # Konfigurasi Rust Tauri v2, icon DiTik, & GitHub Releases updater
├── vps-api/            # Backend PHP 8.2 + MySQL/MariaDB
│   ├── database/       # schema.sql (users, sessions, overlay_configs + seed admin/member)
│   ├── public/         # index.php (Front Controller API)
│   └── src/            # Config, Middleware, Services, Controllers
├── vps-worker/         # TikTok Live Worker Node.js + WebSocket + Music Request Resolver
├── vps-overlays/       # Halaman Overlay OBS Modular (11 jenis × 2 template)
└── deploy/             # Konfigurasi Nginx & PM2 untuk ditik.saz.web.id
```

## Cara Menjalankan & Deploy

### 1. Setup VPS (`ditik.saz.web.id`)
1. Upload folder `vps-api`, `vps-worker`, dan `vps-overlays` ke `/var/www/ditik/`.
2. Import database MySQL:
   ```bash
   mysql -u root -p < /var/www/ditik/vps-api/database/schema.sql
   ```
3. Salin `.env.example` menjadi `.env` di `vps-api/` dan `vps-worker/`, lalu sesuaikan kredensial DB dan `WORKER_SECRET` yang sama pada keduanya.
4. Install & jalankan worker Node.js via PM2:
   ```bash
   cd /var/www/ditik/vps-worker && npm install --omit=dev
   pm2 start /var/www/ditik/deploy/ecosystem.config.cjs && pm2 save
   ```
5. Pasang konfigurasi Nginx dari `deploy/nginx-ditik.saz.web.id.conf` dan aktifkan SSL dengan Certbot (`php8.2-fpm`).

### 2. Menjalankan Aplikasi Desktop Tauri v2 (Lokal / Build)
```bash
cd desktop
npm install
npm run tauri dev      # Mode pengembangan
npm run tauri build    # Build installer Windows (.exe / .msi) + updater artifacts
```

### 3. Sinkronisasi Cek Update via GitHub Releases
- Ubah `GITHUB_REPO` di `desktop/src/services/api.ts` dan `plugins.updater.endpoints` + `pubkey` di `desktop/src-tauri/tauri.conf.json` sesuai repository GitHub rilis Anda.
- Setiap rilis baru di GitHub Releases yang menyertakan `latest.json` otomatis terdeteksi melalui menu **Informasi → Cek Update**.

### 4. Cara Mudah Menambah Template Baru
1. Buat file template baru di `vps-overlays/templates/<jenis>/template-3.js`.
2. Daftarkan 1 objek meta di `desktop/src/utils/overlayRegistry.ts`.
3. Tambahkan case preview di `desktop/src/components/overlays/OverlayPreviewCanvas.tsx`.
