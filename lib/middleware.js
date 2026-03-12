import { verifyToken } from './auth';
import pool from './db';
import { parse } from 'cookie';

export async function authMiddleware(req, res) {
  try {
    const cookies = req.cookies || parse(req.headers.cookie || '');
    const token = cookies.token;

    if (!token) {
      res.status(401).json({ message: 'Unauthorized' });
      return null;
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      res.status(401).json({ message: 'Invalid token' });
      return null;
    }

    const [rows] = await pool.query(
      'SELECT id, username, email FROM akun WHERE id = ?',
      [decoded.akunId]
    );

    if (rows.length === 0) {
      res.status(401).json({ message: 'Akun not found' });
      return null;
    }

    return rows[0];
  } catch (error) {
    console.error('Middleware Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
    return null;
  }
}
