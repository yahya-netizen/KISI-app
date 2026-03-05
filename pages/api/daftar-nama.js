// pages/api/daftar-nama.js
import { getDaftarNama } from '../../lib/sheets';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const { bulan, pekan } = req.query;
  if (!bulan || !pekan) return res.status(400).json({ error: 'bulan & pekan diperlukan' });
  try {
    const list = await getDaftarNama(bulan, pekan);
    res.status(200).json(list);
  } catch (e) {
    console.error('daftar-nama error:', e.message);
    res.status(500).json({ error: e.message });
  }
}
