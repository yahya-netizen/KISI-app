// lib/sheets.js
// Pengganti SpreadsheetApp dari Google Apps Script
// Menggunakan Google Sheets API v4 + Service Account

import { google } from 'googleapis';

const SHEET_ID = process.env.SHEET_ID;

function getAuth() {
  const raw = process.env.GOOGLE_CREDENTIALS;
  if (!raw) throw new Error('GOOGLE_CREDENTIALS tidak ditemukan di environment variables');
  const credentials = JSON.parse(raw);
  return new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

async function getSheetsClient() {
  const auth = getAuth();
  return google.sheets({ version: 'v4', auth });
}

// ----------------------------------------------------------------
// HELPER: hitung startRow berdasarkan nomor pekan
//   Pekan 1 → row index 5 (0-based = row 6 di sheet)
// ----------------------------------------------------------------
function getStartRowIndex(pekan) {
  return (parseInt(pekan) - 1) * 36 + 5; // 0-based index
}

// ----------------------------------------------------------------
// HELPER: validasi keluh kesah (teks bermakna, bukan angka/kosong)
// ----------------------------------------------------------------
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

  const res = await sheets.spreadsheets.get({
    spreadsheetId: SHEET_ID,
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
  const startRowIndex = getStartRowIndex(pekan);
  const startRow = startRowIndex + 1; // 1-based untuk A1 notation

  // Baca 31 nama dari kolom B
  const range = `${bulan}!B${startRow}:B${startRow + 30}`;

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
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
  const startRowIndex = getStartRowIndex(data.pekan);
  const startRow = startRowIndex + 1;

  // Ambil nama untuk cari index
  const namaRange = `${data.bulan}!B${startRow}:B${startRow + 30}`;
  const namaRes = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: namaRange,
  });

  const namaCells = (namaRes.data.values || []).map(r => (r[0] || '').toString().trim());
  const idx = namaCells.indexOf(data.nama.trim());
  if (idx === -1) throw new Error('Nama tidak ditemukan di Pekan ' + data.pekan);

  const dataRow = startRow + idx;
  // Tulis ke kolom C–P (14 kolom)
  const writeRange = `${data.bulan}!C${dataRow}:P${dataRow}`;

  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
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

  // Ambil semua data sekaligus (lebih efisien dari loop per pekan)
  const maxRow = 5 * 36 + 6 + 31; // batas akhir semua pekan
  const fullRange = `${bulan}!B1:P${maxRow}`;

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: fullRange,
  });

  const allRows = res.data.values || [];
  const hasil = [];

  for (let pekan = 1; pekan <= 5; pekan++) {
    const startRowIndex = getStartRowIndex(pekan); // 0-based
    const daftarNama = [];

    for (let i = 0; i < 31; i++) {
      const rowData = allRows[startRowIndex + i] || [];
      daftarNama.push((rowData[0] || '').toString().trim()); // col B = index 0
    }

    const idx = daftarNama.indexOf(nama.trim());
    if (idx === -1) continue;

    const rowData = allRows[startRowIndex + idx] || [];
    // col C–P = index 1–14 (karena range mulai dari B)
    const vals = rowData.slice(1, 15); // 14 elemen

    // Skip jika tidak ada data ibadah (col C–O = index 0–12)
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
