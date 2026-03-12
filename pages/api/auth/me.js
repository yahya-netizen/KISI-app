import { authMiddleware } from '../../../lib/middleware';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ message: 'Method not allowed' });

  const user = await authMiddleware(req, res);
  if (!user) return; 

  res.status(200).json({ user });
}
