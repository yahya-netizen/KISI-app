# 🕌 Mutabaah Yaumiyah — LDK KISI UNSIL 2026

Versi Next.js dari Google Apps Script, siap deploy ke **Vercel**.

---

## 📁 Struktur Project

```
mutabaah-app/
├── pages/
│   ├── index.js          ← Frontend (konversi dari index.html)
│   └── api/
│       ├── initial-data.js   ← getInitialData()
│       ├── daftar-nama.js    ← getDaftarNama()
│       ├── simpan.js         ← simpanDanAnalisa()
│       ├── grafik.js         ← getDataGrafik()
│       └── analisis.js       ← getGeminiAnalisis()
├── lib/
│   ├── sheets.js         ← Pengganti SpreadsheetApp
│   └── gemini.js         ← Pengganti _callGemini
├── public/
│   ├── images.jpg        ← Logo KISI (upload manual)
│   └── FT_UNSIL.jpg      ← Logo Unsil (upload manual)
├── .env.local.example    ← Template environment variables
├── .gitignore
└── package.json
```

---

## 🚀 Cara Deploy ke Vercel

### Langkah 1 — Setup Google Cloud (Service Account)

1. Buka [Google Cloud Console](https://console.cloud.google.com)
2. Buat project baru (atau pakai yang sudah ada)
3. Aktifkan **Google Sheets API**:
   - APIs & Services → Library → cari "Google Sheets API" → Enable
4. Buat Service Account:
   - IAM & Admin → Service Accounts → Create Service Account
   - Isi nama, klik Done
5. Download JSON credentials:
   - Klik service account yang baru dibuat
   - Tab **Keys** → Add Key → Create new key → **JSON**
   - File JSON akan ter-download otomatis
6. **Share spreadsheet** ke email service account:
   - Buka spreadsheet → Share → paste email (contoh: `nama@project.iam.gserviceaccount.com`)
   - Beri akses **Editor**

### Langkah 2 — Setup Project Lokal

```bash
# Install dependencies
npm install

# Buat file environment
cp .env.local.example .env.local

# Edit .env.local dengan nilai yang benar:
# - SHEET_ID: ID spreadsheet kamu
# - GEMINI_API_KEY: dari https://aistudio.google.com/apikey
# - GOOGLE_CREDENTIALS: paste isi JSON service account (satu baris)

# Jalankan lokal untuk test
npm run dev
# Buka http://localhost:3000
```

### Langkah 3 — Upload Logo

Letakkan file logo di folder `public/`:
- `public/images.jpg` (logo KISI)
- `public/FT_UNSIL.jpg` (logo Unsil)

### Langkah 4 — Deploy ke Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Atau push ke GitHub dan connect di vercel.com
```

### Langkah 5 — Set Environment Variables di Vercel

Di dashboard Vercel → Project → Settings → **Environment Variables**, tambahkan:

| Key | Value |
|-----|-------|
| `SHEET_ID` | ID spreadsheet |
| `GEMINI_API_KEY` | API key Gemini |
| `GEMINI_MODEL` | `gemini-2.0-flash` |
| `GOOGLE_CREDENTIALS` | Isi JSON service account (satu baris) |

> ⚠️ Untuk `GOOGLE_CREDENTIALS`, paste isi file JSON dalam **satu baris** tanpa newline di dalamnya.

---

## 🔄 Perbandingan: Apps Script vs Next.js

| Google Apps Script | Next.js (Vercel) |
|---|---|
| `SpreadsheetApp.openById()` | `googleapis` + Service Account |
| `google.script.run.method()` | `fetch('/api/endpoint')` |
| `UrlFetchApp.fetch()` | `fetch()` native |
| Deploy via Script Editor | Deploy via Vercel CLI / GitHub |
| URL: `script.google.com/...` | URL: `nama-app.vercel.app` |

---

## ❓ Troubleshooting

**Error: GOOGLE_CREDENTIALS tidak ditemukan**
→ Pastikan sudah set environment variable di Vercel atau `.env.local`

**Error: The caller does not have permission**
→ Pastikan spreadsheet sudah di-share ke email service account

**Gemini timeout**
→ Normal, analisis bisa butuh 15–30 detik. Sudah diset `maxDuration: 60` di API route.

**Nama tidak ditemukan**
→ Pastikan nama di sheet sama persis dengan yang ditampilkan di dropdown (case-sensitive)
