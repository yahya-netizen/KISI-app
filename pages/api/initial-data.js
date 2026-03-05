// pages/api/initial-data.js
import { getInitialData } from '../../lib/sheets';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    // Debug: cek environment variables ada atau tidak
    console.log('SHEET_ID:', process.env.SHEET_ID ? '✅ ada' : '❌ TIDAK ADA');
    console.log('GOOGLE_CREDENTIALS:', process.env.GOOGLE_CREDENTIALS ? '✅ ada' : '❌ TIDAK ADA');
    console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? '✅ ada' : '❌ TIDAK ADA');

    const data = await getInitialData();
    res.status(200).json(data);
  } catch (e) {
    console.error('initial-data error DETAIL:', e.message);
    console.error('Stack:', e.stack);
    // Kirim pesan error ke browser supaya mudah debug
    res.status(500).json({ error: e.message, stack: e.stack });
  }
}
