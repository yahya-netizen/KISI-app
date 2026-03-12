import pool from '../../../lib/db';
import { authMiddleware } from '../../../lib/middleware';

export default async function handler(req, res) {
  const user = await authMiddleware(req, res);
  if (!user) return;

  const { id } = req.query;
  const habitId = parseInt(id);

  if (isNaN(habitId)) return res.status(400).json({ message: 'Invalid ID' });

  if (req.method === 'GET') {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM habits WHERE id = ? AND akunId = ?',
        [habitId, user.id]
      );
      if (rows.length === 0) return res.status(404).json({ message: 'Habit not found' });
      res.status(200).json(rows[0]);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  } else if (req.method === 'PUT') {
    const { name, type, target } = req.body;
    try {
      await pool.query(
        'UPDATE habits SET name = ?, type = ?, target = ?, updatedAt = NOW() WHERE id = ? AND akunId = ?',
        [name, type, target ? parseInt(target) : undefined, habitId, user.id]
      );
      const [updatedRows] = await pool.query('SELECT * FROM habits WHERE id = ?', [habitId]);
      res.status(200).json(updatedRows[0]);
    } catch (error) {
      console.error('Update habit error:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  } else if (req.method === 'DELETE') {
    try {
      await pool.query(
        'DELETE FROM habits WHERE id = ? AND akunId = ?',
        [habitId, user.id]
      );
      res.status(200).json({ message: 'Habit deleted' });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  } else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}
