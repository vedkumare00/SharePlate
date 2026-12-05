import User from '../models/User.js';
import Donation from '../models/Donation.js';
import Claim from '../models/Claim.js';
import Report from '../models/Report.js';
import { notify } from '../utils/notify.js';
export const users = async (req, res) => res.json(await User.find(req.query.verification ? { verification: String(req.query.verification) } : {}).sort('-createdAt').limit(200));
export async function setVerification(req, res) {
  if (!['verified', 'rejected', 'pending'].includes(req.body.verification)) return res.status(400).json({ error: 'Invalid value' });
  const u = await User.findByIdAndUpdate(req.params.id, { verification: req.body.verification }, { new: true });
  if (!u) return res.status(404).json({ error: 'User not found' });
  await notify(req.app, u._id, 'verification', `Your account was ${u.verification}`, '/profile'); res.json(u);
}
export async function setStatus(req, res) {
  if (!['active', 'suspended'].includes(req.body.status)) return res.status(400).json({ error: 'Invalid value' });
  const u = await User.findOneAndUpdate({ _id: req.params.id, role: { $ne: 'admin' } }, { status: req.body.status }, { new: true });
  u ? res.json(u) : res.status(404).json({ error: 'User not found' });
}
export const reports = async (req, res) => res.json(await Report.find().sort('-createdAt').limit(200));
export const resolveReport = async (req, res) => res.json(await Report.findByIdAndUpdate(req.params.id, { status: 'resolved' }, { new: true }));
// ASSUMPTIONS: 1 portion/piece = 1 meal; 1 kg = 2.5 meals; 1 box = 10 meals; 1 kg food rescued ~ 2.5 kg CO2e avoided (rough estimate).
export async function stats(req, res) {
  const done = await Claim.aggregate([{ $match: { status: 'completed' } }, { $lookup: { from: 'donations', localField: 'donation', foreignField: '_id', as: 'd' } }, { $unwind: '$d' },
    { $group: { _id: '$d.unit', qty: { $sum: '$quantity' }, n: { $sum: 1 } } }]);
  const perUnit = { portions: 1, pieces: 1, kg: 2.5, boxes: 10 };
  const meals = done.reduce((s, r) => s + r.qty * (perUnit[r._id] || 1), 0);
  const kg = done.find((r) => r._id === 'kg')?.qty || 0;
  res.json({
    users: await User.countDocuments(), donors: await User.countDocuments({ role: 'restaurant', verification: 'verified' }),
    ngos: await User.countDocuments({ role: 'ngo', verification: 'verified' }), pendingVerifications: await User.countDocuments({ verification: 'pending' }),
    donations: await Donation.countDocuments(), completedClaims: done.reduce((s, r) => s + r.n, 0), mealsSupported: Math.round(meals),
    co2KgEstimate: Math.round(kg * 2.5), openReports: await Report.countDocuments({ status: 'open' }),
    assumptions: '1 portion/piece = 1 meal; 1 kg = 2.5 meals; 1 box = 10 meals; 1 kg food rescued is roughly 2.5 kg CO2e avoided (rough estimate).' });
}
