// lib/gemini.js
// Pengganti _callGemini dari Google Apps Script
// Menggunakan fetch() biasa (sama seperti aslinya, hanya beda runtime)

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL   = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

export async function callGemini(prompt, maxTokens = 800) {
  if (!prompt || prompt.toString().trim() === '') return '';

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  const payload = {
    contents: [{ parts: [{ text: prompt.toString() }] }],
    generationConfig: {
      temperature:     1.0,
      topP:            0.97,
      maxOutputTokens: maxTokens,
    },
  };

  try {
    const res  = await fetch(url, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });

    if (!res.ok) {
      console.error('Gemini HTTP error:', res.status);
      return '';
    }

    const json = await res.json();

    if (!json.candidates?.length) return '';
    if (!json.candidates[0].content?.parts) return '';

    return json.candidates[0].content.parts
      .map(p => p.text || '')
      .join('')
      .trim();

  } catch (e) {
    console.error('callGemini error:', e.message);
    return '';
  }
}

// ================================================================
// Motivasi singkat setelah submit
// ================================================================
export async function getGeminiAfirmasi() {
  const prompt =
    'Berikan tepat 1 kalimat motivasi islami yang menyentuh hati untuk ' +
    'mahasiswa anggota LDK (Lembaga Dakwah Kampus). ' +
    'Gunakan bahasa Indonesia hangat dan tidak klise. ' +
    'Tulis kalimatnya saja, tanpa tanda kutip, tanpa penjelasan.';

  return callGemini(prompt, 120);
}

// ================================================================
// Analisis personal dari Gemini
// ================================================================
export async function getGeminiAnalisis(nama, bulan, pekan, data) {
  if (!data || data.length === 0) return '';

  // Statistik
  const allWajib   = data.map(d => (d.subuh||0)+(d.dzuhur||0)+(d.ashar||0)+(d.magrib||0)+(d.isya||0));
  const firstWajib = allWajib[0] || 0;
  const lastWajib  = allWajib[allWajib.length - 1] || 0;
  const trendWajib = data.length > 1
    ? (lastWajib > firstWajib ? 'naik' : lastWajib < firstWajib ? 'turun' : 'stabil')
    : 'baru 1 pekan';

  const subuhTotal = data.reduce((a, d) => a + (d.subuh||0), 0);
  const subuhMax   = data.length * 7;
  const subuhPct   = subuhMax > 0 ? Math.round((subuhTotal / subuhMax) * 100) : 0;

  const last       = data[data.length - 1];
  const lastSunnah = (last.tahajjud||0) + (last.dhuha||0) + (last.istikhoroh||0);

  // Narasi per pekan
  const narasiData = data.map(d => {
    const totalWajib = (d.subuh||0)+(d.dzuhur||0)+(d.ashar||0)+(d.magrib||0)+(d.isya||0);
    let baris =
      `Pekan ${d.pekan}: ` +
      `Subuh ${d.subuh}/7, Dzuhur ${d.dzuhur}/7, ` +
      `Ashar ${d.ashar}/7, Magrib ${d.magrib}/7, Isya ${d.isya}/7 ` +
      `(wajib total ${totalWajib}/35), ` +
      `Tahajjud ${d.tahajjud}x, Dhuha ${d.dhuha}x, Witir ${d.istikhoroh}x, ` +
      `Puasa ${d.puasa} hari, Tilawah ${d.tilawah} hal, ` +
      `Dzikir Al-Matsurat ${d.dzikir}x, Olahraga ${d.olahraga} mnt`;
    if (d.keluh && d.keluh !== '') baris += ` | Curhatan: [${d.keluh}]`;
    return baris;
  }).join('\n');

  const keluhList   = data.filter(d => d.keluh && d.keluh !== '');
  const bagianKeluh = keluhList.length > 0
    ? 'WAJIB balas semua curhatan berikut dengan empati tulus + humor ringan:\n' +
      keluhList.map(d => `  Pekan ${d.pekan}: [${d.keluh}]`).join('\n')
    : 'Dia tidak menulis curhat. Singgung dengan cara lucu bahwa pintu curhat KISI dan Allah selalu terbuka 24/7, lebih hemat dari paket data.';

  const minKata = Math.max(data.length * 45, 180);
  const maxKata = Math.max(data.length * 65, 280);
  const seed    = Math.floor(Math.random() * 9000) + 1000;

  const prompt =
    `Kamu adalah minKISI, kakak rohis paling humble di Universitas Siliwangi Tasikmalaya. ` +
    `Kamu paham banget kehidupan mahasiswa Unsil\n\n` +

    `Nama: ${nama}\nPekan aktif: ${pekan}\nID sesi: #${seed}\n\n` +

    `DATA IBADAH:\n${narasiData}\n\n` +

    `Statistik singkat:\n` +
    `- Tren shalat wajib: ${trendWajib}\n` +
    `- Konsistensi Subuh bulan ini: ${subuhPct}% (${subuhTotal}/${subuhMax} waktu)\n` +
    `- Pekan terakhir: wajib ${lastWajib}/35, sunnah ${lastSunnah} rakaat, ` +
    `tilawah ${last.tilawah} hal, dzikir ${last.dzikir}x\n\n` +

    `---\nTulis pesan personal untuk ${nama} seperti minKISI yang beneran kenal dia. ` +
    `SETIAP kalimat harus lahir dari data nyata di atas.\n\n` +

    `Yang WAJIB ada (sampaikan mengalir, BUKAN daftar bernomor):\n` +
    `- Bahas tren tiap pekan dengan angka spesifik\n` +
    `- Apresiasi yang bagus secara presisi ke datanya\n` +
    `- ${bagianKeluh}\n` +
    `- 1-2 tantangan konkret pekan depan dengan target angka\n\n` +

    `PENUTUP WAJIB: Pilih SATU hadits/nasihat sahabat yang relevan dengan kondisi data.\n\n` +

    `Aturan gaya: Bahasa Indonesia santai + sedikit gaul Gen Z. ` +
    `Sebut nama '${nama}' minimal 2x. Panjang: ${minKata}–${maxKata} kata. ` +
    `DILARANG: pembuka klise, template bernomor, pujian kosong.`;

  let result = await callGemini(prompt, 1600);
  if (!result) {
    await new Promise(r => setTimeout(r, 1500));
    result = await callGemini(prompt, 1600);
  }
  return result || '';
}
