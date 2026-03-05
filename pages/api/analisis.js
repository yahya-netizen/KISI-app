// pages/api/analisis.js
import { ambilDataIbadah } from '../../lib/sheets';
import { getGeminiAnalisis } from '../../lib/gemini';

// Analisis Gemini bisa butuh waktu lama, naikkan timeout
export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const { nama, bulan, pekan } = req.query;
  if (!nama || !bulan) return res.status(400).json({ error: 'nama & bulan diperlukan' });
  try {
    const data   = await ambilDataIbadah(nama, bulan);
    const result = await getGeminiAnalisis(nama, bulan, pekan, data);
    res.status(200).json({ text: result });
  } catch (e) {
    console.error('analisis error:', e.message);
    res.status(500).json({ error: e.message });
  }
}
