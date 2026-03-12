import pool from '../../../lib/db';
import bcrypt from 'bcryptjs';
import { signToken } from '../../../lib/auth';
import { serialize } from 'cookie';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });

  const { email, password, username } = req.body;

  if (!email || !password || !username) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    // Cek apakah email atau username sudah ada
    const [existingUsers] = await pool.query(
      'SELECT id FROM akun WHERE email = ? OR username = ?',
      [email, username]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'Username or email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Insert user baru
    const [result] = await pool.query(
      'INSERT INTO akun (email, username, password) VALUES (?, ?, ?)',
      [email, username, hashedPassword]
    );

    const newUserId = result.insertId;
    const token = signToken({ akunId: newUserId, email });

    const cookie = serialize('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24,
      path: '/',
    });

    res.setHeader('Set-Cookie', cookie);
    res.status(201).json({ 
      message: 'Akun registered successfully', 
      user: { id: newUserId, email, username } 
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}
