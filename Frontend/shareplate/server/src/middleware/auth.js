import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export const protect = async (req, res, next) => {
  try {
    const t = (req.headers.authorization || '').replace('Bearer ', '');
    const { id } = jwt.verify(t, process.env.JWT_SECRET);
    const u = await User.findById(id);
    if (!u || u.status === 'suspended') return res.status(401).json({ error: 'Account unavailable' });
    req.user = u; next();
  } catch { res.status(401).json({ error: 'Not authenticated' }); }
};
export const allow = (...roles) => (req, res, next) => roles.includes(req.user.role) ? next() : res.status(403).json({ error: 'Forbidden for your role' });
export const verifiedOnly = (req, res, next) => req.user.verification === 'verified' ? next() : res.status(403).json({ error: 'Your account is awaiting admin verification' });
export const validate = (schema) => (req, res, next) => { const r = schema.safeParse(req.body); if (!r.success) return res.status(400).json({ error: 'Invalid input', details: r.error.flatten().fieldErrors }); req.body = r.data; next(); };
