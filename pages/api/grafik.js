// pages/api/grafik.js
import { ambilDataIbadah } from '../../lib/sheets';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const { nama, bulan } = req.query;
  if (!nama || !bulan) return res.status(400).json({ error: 'nama & bulan diperlukan' });
  try {
    const data = await ambilDataIbadah(nama, bulan);
    res.status(200).json(data);
  } catch (e) {
    console.error('grafik error:', e.message);
    res.status(500).json({ error: e.message });
  }
}
