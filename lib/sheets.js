// lib/sheets.js
// Pengganti SpreadsheetApp dari Google Apps Script
// Menggunakan Google Sheets API v4 + Service Account

import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

/**
 * Mendapatkan konfigurasi Auth Google
 * Mendukung JSON string di env, path file di env, atau file default di root
 */
function getAuth() {
  const raw = process.env.GOOGLE_CREDENTIALS;
  let credentials;

  try {
    if (raw) {
      if (raw.trim().startsWith('{')) {
        // Kasus 1: JSON string langsung di env
        credentials = JSON.parse(raw);
      } else {
        // Kasus 2: Path file di env
        const filePath = path.isAbsolute(raw) ? raw : path.join(process.cwd(), raw);
        if (fs.existsSync(filePath)) {
          credentials = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        }
      }
    }

    // Kasus 3: Jika masih kosong, coba cari file .json di root (untuk development)
    if (!credentials) {
      const files = fs.readdirSync(process.cwd());
      const jsonFile = files.find(f => f.endsWith('.json') && f.includes('system') && !f.startsWith('package'));
      if (jsonFile) {
        credentials = JSON.parse(fs.readFileSync(path.join(process.cwd(), jsonFile), 'utf8'));
      }
    }
  } catch (err) {
    console.error('Gagal memproses GOOGLE_CREDENTIALS:', err.message);
  }

  // Fallback ke individual env vars jika GOOGLE_CREDENTIALS tidak ada (untuk mendukung versi lama)
  if (!credentials && process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
    credentials = {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY
    };
  }

  if (!credentials) {
    throw new Error('GOOGLE_CREDENTIALS tidak ditemukan atau tidak valid. Pastikan file JSON ada atau env variable sudah diisi.');
  }

  // Perbaiki karakter newline jika ada (sering terjadi saat copy-paste ke env)
  if (credentials.private_key) {
    credentials.private_key = credentials.private_key.replace(/\\n/g, '\n');
    // Bersihkan kutip di awal/akhir jika ada
    let pk = credentials.private_key.trim();
    if (pk.startsWith('"') && pk.endsWith('"')) {
      pk = pk.slice(1, -1);
    }
    // Pastikan ada header/footer jika hilang (khusus untuk input manual di env)
    if (!pk.includes('-----BEGIN PRIVATE KEY-----') && !pk.includes('-----BEGIN RSA PRIVATE KEY-----')) {
       pk = `-----BEGIN PRIVATE KEY-----\n${pk}\n-----END PRIVATE KEY-----\n`;
    }
    credentials.private_key = pk;
  }

  return new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

async function getSheetsClient() {
  const auth = getAuth();
  return google.sheets({ version: 'v4', auth });
}

function getSheetId() {
  const id = process.env.SHEET_ID;
  if (!id) throw new Error('SHEET_ID tidak ditemukan di environment variables');
  return id;
}

/**
 * HELPER: Membungkus nama sheet dengan tanda kutip tunggal jika mengandung spasi
 */
function q(sheetName) {
  if (!sheetName) return '';
  return `'${sheetName.replace(/'/g, "''")}'`;
}

/**
 * HELPER: Hitung startRow berdasarkan nomor pekan
 */
function getStartRowIndex(pekan) {
  return (parseInt(pekan) - 1) * 36 + 5; // 0-based index
}

/**
 * HELPER: Validasi keluh kesah
 */
function isValidKeluh(nilai) {
  if (nilai === null || nilai === undefined) return false;
  const s = nilai.toString().trim();
  if (s === '' || s === '-') return false;
  if (/^\d+(\.\d+)?$/.test(s)) return false;
  return true;
}

// ================================================================
// 1. Daftar sheet (bulan) + bulan sekarang
// ================================================================
export async function getInitialData() {
  const sheets = await getSheetsClient();
  const spreadsheetId = getSheetId();

  const res = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: 'sheets.properties.title',
  });

  const sheetBantu = ['Master', 'Sheet1', 'Template', 'Summary'];
  const daftarBulan = res.data.sheets
    .map(s => s.properties.title)
    .filter(n => !sheetBantu.includes(n));

  const bulanSekarang = new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date());

  return { daftarBulan, bulanSekarang };
}

// ================================================================
// 2. Daftar nama per bulan & pekan
// ================================================================
export async function getDaftarNama(bulan, pekan) {
  const sheets = await getSheetsClient();
  const spreadsheetId = getSheetId();
  const startRowIndex = getStartRowIndex(pekan);
  const startRow = startRowIndex + 1;

  const range = `${q(bulan)}!B${startRow}:B${startRow + 30}`;

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });

  const rows = res.data.values || [];
  return rows
    .map(r => (r[0] || '').toString().trim())
    .filter(n => n !== '' && n !== 'Nama Lengkap' && n !== 'Jabatan');
}

// ================================================================
// 3. Simpan data ibadah ke sheet
// ================================================================
export async function simpanData(data) {
  const sheets = await getSheetsClient();
  const spreadsheetId = getSheetId();
  const startRowIndex = getStartRowIndex(data.pekan);
  const startRow = startRowIndex + 1;

  const namaRange = `${q(data.bulan)}!B${startRow}:B${startRow + 30}`;
  const namaRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: namaRange,
  });

  const namaCells = (namaRes.data.values || []).map(r => (r[0] || '').toString().trim());
  const idx = namaCells.indexOf(data.nama.trim());
  if (idx === -1) throw new Error('Nama tidak ditemukan di Pekan ' + data.pekan);

  const dataRow = startRow + idx;
  const writeRange = `${q(data.bulan)}!C${dataRow}:P${dataRow}`;

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: writeRange,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[
        data.subuh,    data.dzuhur,    data.ashar,      data.magrib,
        data.isya,     data.tahajjud,  data.dhuha,      data.istikhoroh,
        data.puasa,    data.tilawah,   data.sedekah,    data.dzikir,
        data.olahraga, data.keluh
      ]],
    },
  });
}

// ================================================================
// 4. Ambil data ibadah 1 orang (semua pekan terisi)
// ================================================================
export async function ambilDataIbadah(nama, bulan) {
  const sheets = await getSheetsClient();
  const spreadsheetId = getSheetId();

  const maxRow = 5 * 36 + 6 + 31;
  const fullRange = `${q(bulan)}!B1:P${maxRow}`;

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: fullRange,
  });

  const allRows = res.data.values || [];
  const hasil = [];

  for (let pekan = 1; pekan <= 5; pekan++) {
    const startRowIndex = getStartRowIndex(pekan);
    const daftarNama = [];

    for (let i = 0; i < 31; i++) {
      const rowData = allRows[startRowIndex + i] || [];
      daftarNama.push((rowData[0] || '').toString().trim());
    }

    const idx = daftarNama.indexOf(nama.trim());
    if (idx === -1) continue;

    const rowData = allRows[startRowIndex + idx] || [];
    const vals = rowData.slice(1, 15);

    const adaData = vals.slice(0, 13).some(v => v !== '' && v !== '0' && v !== null);
    if (!adaData) continue;

    const rawKeluh = vals[13];
    const keluh = isValidKeluh(rawKeluh) ? rawKeluh.toString().trim() : '';

    hasil.push({
      pekan,
      subuh:      Number(vals[0])  || 0,
      dzuhur:     Number(vals[1])  || 0,
      ashar:      Number(vals[2])  || 0,
      magrib:     Number(vals[3])  || 0,
      isya:       Number(vals[4])  || 0,
      tahajjud:   Number(vals[5])  || 0,
      dhuha:      Number(vals[6])  || 0,
      istikhoroh: Number(vals[7])  || 0,
      puasa:      Number(vals[8])  || 0,
      tilawah:    Number(vals[9])  || 0,
      sedekah:    Number(vals[10]) || 0,
      dzikir:     Number(vals[11]) || 0,
      olahraga:   Number(vals[12]) || 0,
      keluh,
    });
  }

  return hasil;
}
