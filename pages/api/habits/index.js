import pool from '../../../lib/db';
import { authMiddleware } from '../../../lib/middleware';

export default async function handler(req, res) {
  const user = await authMiddleware(req, res);
  if (!user) return;

  if (req.method === 'GET') {
    try {
      const [habits] = await pool.query(
        'SELECT * FROM habits WHERE akunId = ? ORDER BY createdAt DESC',
        [user.id]
      );
      res.status(200).json(habits);
    } catch (error) {
      console.error('List habits error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  } else if (req.method === 'POST') {
    const { name, type, target } = req.body;

    if (!name || !type || target === undefined) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
      const [result] = await pool.query(
        'INSERT INTO habits (name, type, target, akunId, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())',
        [name, type, parseInt(target), user.id]
      );
      
      const [newHabitRows] = await pool.query('SELECT * FROM habits WHERE id = ?', [result.insertId]);
      res.status(201).json(newHabitRows[0]);
    } catch (error) {
      console.error('Create habit error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  } else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}
