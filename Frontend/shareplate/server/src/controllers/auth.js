import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';
export const registerSchema = z.object({
  role: z.enum(['restaurant', 'ngo', 'volunteer']),
  name: z.string().min(2).max(120), email: z.string().email(), password: z.string().min(8).max(100),
  phone: z.string().max(20).optional(), address: z.string().max(300).optional(),
  lng: z.number().min(-180).max(180), lat: z.number().min(-90).max(90),
  profile: z.record(z.string().max(200)).optional(),
});
export const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const pub = (u) => ({ id: u._id, role: u.role, name: u.name, email: u.email, verification: u.verification });
export async function register(req, res) {
  const { lng, lat, ...d } = req.body;
  if (await User.findOne({ email: d.email })) return res.status(409).json({ error: 'Email already registered' });
  const u = await User.create({ ...d, location: { type: 'Point', coordinates: [lng, lat] } });
  res.status(201).json({ token: sign(u), user: pub(u) });
}
export async function login(req, res) {
  const u = await User.findOne({ email: req.body.email }).select('+password');
  if (!u || !(await u.matches(req.body.password))) return res.status(401).json({ error: 'Invalid email or password' });
  if (u.status === 'suspended') return res.status(403).json({ error: 'Account suspended' });
  res.json({ token: sign(u), user: pub(u) });
}
export const me = (req, res) => res.json({ user: pub(req.user) });
