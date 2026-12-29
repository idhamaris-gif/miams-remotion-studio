# MIAMS Remotion Studio 🎬

Kilang video TikTok pendidikan automatik (**9:16 Full HD 1080×1920 MP4**) menggunakan **Remotion v4**, suara latar neural Bahasa Melayu Malaysia (**Edge TTS**: `ms-MY-OsmanNeural` / `ms-MY-YasminNeural`), sarikata bergerak gaya TikTok, dan **GitHub Actions**.

Direka khas untuk disambungkan terus kepada **MIAMS V71.0 (Sistem Pengurusan Cikgu MIA)**.

---

## Cara Guna Pantas

### 1. Melalui Telegram MIAMS
- Taip `/video 3 kesalahan ejaan yang selalu keluar dalam karangan SPM`
- Atau taip `/video_auto` untuk sistem memilih topik baharu daripada RPT/Radar Ilmu Terkini secara automatik.
- Dalam masa ~2–4 minit, video MP4 siap terus masuk ke chat Telegram MIAMS berserta kapsyen & hashtag TikTok!

### 2. Secara Manual di GitHub Actions
1. Buka tab **Actions** di repositori ini.
2. Pilih workflow **Render MIAMS TikTok Video (Remotion)**.
3. Klik **Run workflow**, pilih tajuk/kategori/tema/suara dan tekan jalankan.
4. Video `.mp4` dan gambar muka depan `.jpg` tersedia di bahagian **Artifacts** (serta terus dihantar ke Telegram jika *Secrets* sudah ditetapkan).

---

## Tetapan GitHub Secrets (Sekali Sahaja)

Pergi ke **Settings → Secrets and variables → Actions → New repository secret**, kemudian tambah:

| Nama Secret | Keterangan |
| :--- | :--- |
| `TELEGRAM_BOT_TOKEN` | Token bot Telegram MIAMS daripada `@BotFather` |
| `TELEGRAM_CHAT_ID` | ID chat Telegram Cikgu Idham |
| `MIAMS_WEBAPP_URL` | Pautan `/exec` Web App Google Apps Script MIAMS (pilihan, untuk simpan rekod & arkib Drive automatik) |
| `MIAMS_WEBHOOK_SECRET` | Kata laluan `MIAMS_WEBHOOK_SECRET` jika ditetapkan pada Script Properties MIAMS (pilihan) |

> **Nota Keselamatan:** Jangan sekali-kali memasukkan sebarang token atau rahsia ke dalam kod sumber repositori ini. Semua token disimpan dengan selamat dalam GitHub Secrets dan Script Properties Google Apps Script.

---

## Ujian Tempatan (Pilihan)

```bash
npm install
pip install edge-tts mutagen requests
npm run typecheck
npm run render:demo
```
Fail hasil berada di `out/demo.mp4`.
