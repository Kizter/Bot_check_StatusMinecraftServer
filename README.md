# 🎮 Aternos Status Bot

Bot Discord yang menampilkan status server Minecraft Aternos di sidebar Discord secara real-time.

## ✨ Fitur

- 🟢 Menampilkan status **Online/Offline** di sidebar Discord
- 👥 Menampilkan jumlah **player online** (contoh: `🟢 Online | 3/20 Players`)
- 🔄 Auto-update setiap 60 detik (bisa diatur)
- 🔴 Status bot berubah **merah (DND)** saat server offline

## 📁 Struktur Project

```
bot dc/
├── src/
│   ├── index.js                  # Entry point
│   ├── config.js                 # Environment config loader
│   ├── core/
│   │   └── statusLoop.js         # Periodic check orchestrator
│   └── services/
│       ├── serverStatus.js       # Minecraft server query
│       └── presenceUpdater.js    # Discord presence updater
├── .env                          # Environment variables (EDIT INI!)
├── .env.example                  # Template environment
└── package.json
```

## 🚀 Setup

### 1. Buat Bot Discord

1. Buka [Discord Developer Portal](https://discord.com/developers/applications)
2. Klik **"New Application"** → beri nama
3. Pergi ke tab **"Bot"** → klik **"Reset Token"** → copy token
4. Di bagian **"Privileged Gateway Intents"**, aktifkan **Presence Intent** 
5. Pergi ke tab **"OAuth2"** → **"URL Generator"**
   - Pilih scope: `bot`
   - Pilih permission: (tidak perlu permission khusus)
6. Copy URL yang di-generate → buka di browser → invite bot ke server Discord kamu

### 2. Install Dependencies

```bash
cd "d:\bot dc"
npm install
```

### 3. Konfigurasi

Edit file `.env`:

```env
DISCORD_BOT_TOKEN=paste_token_bot_kamu_disini
MC_SERVER_HOST=Bruot.aternos.me
MC_SERVER_PORT=26551
CHECK_INTERVAL_SECONDS=60
```

### 4. Jalankan Bot

```bash
npm start
```

Untuk development (auto-restart saat file berubah):

```bash
npm run dev
```

## 📌 Catatan Penting

- **Server Aternos harus dalam keadaan hidup** agar terdeteksi online. Jika server belum di-start dari panel Aternos, bot akan menampilkan status offline.
- **Interval minimum** yang disarankan adalah 30 detik untuk menghindari rate limiting.
- Bot membutuhkan koneksi internet yang stabil untuk query server.
