# 🚀 Deploy Bot ke Oracle Cloud Free VPS (24/7 Gratis Selamanya)

## Step 1: Buat Akun Oracle Cloud

1. Buka [Oracle Cloud Free Tier](https://www.oracle.com/cloud/free/)
2. Klik **"Start for Free"**
3. Isi data, perlu **kartu kredit** (untuk verifikasi, TIDAK dicharge)
4. Pilih region terdekat (misal: **Singapore** atau **Tokyo**)
5. Setelah akun aktif, masuk ke [Cloud Console](https://cloud.oracle.com)

---

## Step 2: Buat VM Instance (Always Free)

1. Di Console, pergi ke **Compute → Instances → Create Instance**
2. Konfigurasi:
   - **Name**: `discord-bot`
   - **Image**: Ubuntu 22.04 (atau 24.04)
   - **Shape**: Pilih **VM.Standard.E2.1.Micro** (Always Free eligible ✅)
   - **Networking**: Biarkan default (auto-create VCN)
   - **SSH Key**: 
     - Pilih **"Generate a key pair for me"**
     - **Download** private key (`.key` file) — simpan baik-baik!
3. Klik **Create**
4. Tunggu status jadi **RUNNING**
5. Catat **Public IP Address** (misal: `129.xxx.xxx.xxx`)

---

## Step 3: Akses VM via SSH

Buka PowerShell/Terminal:

```powershell
# Ganti path ke private key yang didownload dan IP yang dicatat
ssh -i "C:\Users\user\Downloads\ssh-key-2026.key" ubuntu@129.xxx.xxx.xxx
```

> Jika muncul permission error di Windows, klik kanan file `.key` → Properties → Security → 
> Advanced → Disable inheritance → Remove all → Add → pilih user kamu saja → OK

---

## Step 4: Install Node.js di VM

Setelah masuk SSH, jalankan:

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verifikasi
node -v  # Harus >= 18
npm -v
```

---

## Step 5: Upload Bot ke VM

### Opsi A: Upload via SCP (dari PC kamu)

Buka PowerShell **baru** di PC kamu:

```powershell
# Compress folder bot (tanpa node_modules)
cd "d:\bot dc"

# Upload semua file (kecuali node_modules)
scp -i "C:\Users\user\Downloads\ssh-key-2026.key" -r src/ package.json .env ubuntu@129.xxx.xxx.xxx:~/discord-bot/
```

### Opsi B: Upload via Git (lebih mudah untuk update)

Di PC kamu, push ke GitHub private repo. Di VM:

```bash
git clone https://github.com/USERNAME/aternos-status-bot.git ~/discord-bot
cd ~/discord-bot
# Buat .env manual
nano .env
```

---

## Step 6: Install & Test di VM

```bash
cd ~/discord-bot
npm install
node src/index.js
```

Pastikan bot jalan dan status terlihat di Discord. Tekan `Ctrl+C` untuk stop.

---

## Step 7: Jalankan 24/7 dengan PM2

```bash
# Install PM2 (process manager)
sudo npm install -g pm2

# Start bot dengan PM2
cd ~/discord-bot
pm2 start src/index.js --name "aternos-bot"

# Auto-start saat VM reboot
pm2 startup
# Ikuti instruksi yang muncul (copy-paste command yang diberikan)

pm2 save
```

### Perintah PM2 yang berguna:

```bash
pm2 status              # Lihat status bot
pm2 logs aternos-bot    # Lihat log real-time
pm2 restart aternos-bot # Restart bot
pm2 stop aternos-bot    # Stop bot
pm2 monit               # Monitor resource usage
```

---

## Step 8: Buka Port (Opsional, TIDAK diperlukan)

Bot Discord **tidak membutuhkan** port terbuka karena menggunakan WebSocket outbound. Jadi kamu **tidak perlu** mengubah firewall atau security list.

---

## ✅ Selesai!

Bot kamu sekarang berjalan **24/7 gratis** di Oracle Cloud. Bahkan jika VM restart, PM2 akan otomatis menjalankan bot kembali.

### Troubleshooting

| Masalah | Solusi |
|---------|--------|
| Bot mati setelah SSH ditutup | Pastikan pakai PM2, bukan `node` langsung |
| VM di-reboot, bot tidak start | Jalankan `pm2 startup` lagi lalu `pm2 save` |
| Cannot connect SSH | Cek IP address dan security key |
| npm install error | Jalankan `sudo apt install build-essential` lalu coba lagi |
