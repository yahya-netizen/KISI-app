// pages/api/simpan.js
import { simpanData } from '../../lib/sheets';
import { getGeminiAfirmasi } from '../../lib/gemini';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    await simpanData(req.body);
    const motivasi = await getGeminiAfirmasi();
    res.status(200).json({ status: 'Sukses', motivasi });
  } catch (e) {
    console.error('simpan error:', e.message);
    res.status(200).json({ status: 'Error', msg: e.message });
  }
}
