import { z } from 'zod';
import mongoose from 'mongoose';
import Donation from '../models/Donation.js';
import Claim from '../models/Claim.js';
import User from '../models/User.js';
import { notify } from '../utils/notify.js';
export const donationSchema = z.object({
  title: z.string().min(2).max(120), category: z.enum(['cooked', 'bakery', 'produce', 'packaged', 'dairy', 'other']),
  description: z.string().max(1000).optional(), unit: z.enum(['portions', 'kg', 'pieces', 'boxes']),
  totalQty: z.number().int().min(1).max(100000), preparedAt: z.coerce.date().optional(),
  expiresAt: z.coerce.date().refine((d) => d > new Date(), 'Deadline must be in the future'),
  storage: z.string().max(300).optional(), allergens: z.array(z.string().max(40)).max(14).default([]),
  address: z.string().max(300).optional(), lng: z.number().optional(), lat: z.number().optional(),
});
export const claimSchema = z.object({ quantity: z.number().int().min(1), note: z.string().max(300).optional() });

export async function createDonation(req, res) {
  const { lng, lat, ...d } = req.body;
  const coords = lng != null && lat != null ? [lng, lat] : req.user.location.coordinates;
  const don = await Donation.create({ ...d, donor: req.user._id, remainingQty: d.totalQty, location: { type: 'Point', coordinates: coords }, address: d.address || req.user.address });
  // Smart matching (v1): notify verified NGOs within 10 km
  const ngos = await User.find({ role: 'ngo', verification: 'verified', status: 'active', location: { $near: { $geometry: don.location, $maxDistance: 10000 } } }).limit(100);
  await Promise.all(ngos.map((n) => notify(req.app, n._id, 'new_donation', `New ${don.category} donation nearby: ${don.title}`, `/donations/${don._id}`)));
  req.app.get('io')?.emit('donation:new', don);
  res.status(201).json(don);
}

export async function listNearby(req, res) {
  const { lng, lat, km = 10, category, minQty, q, sort = 'expiry' } = req.query;
  const [x, y] = lng && lat ? [+lng, +lat] : req.user.location.coordinates;
  const match = { status: { $in: ['available', 'partially_claimed'] }, expiresAt: { $gt: new Date() }, remainingQty: { $gte: +minQty || 1 } };
  if (category) match.category = String(category);
  if (q) match.title = { $regex: String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const rows = await Donation.aggregate([
    { $geoNear: { near: { type: 'Point', coordinates: [x, y] }, distanceField: 'distanceM', maxDistance: (+km || 10) * 1000, query: match, spherical: true } },
    { $sort: sort === 'distance' ? { distanceM: 1 } : sort === 'quantity' ? { remainingQty: -1 } : { expiresAt: 1 } },
    { $limit: 50 },
    { $lookup: { from: 'users', localField: 'donor', foreignField: '_id', as: 'donor', pipeline: [{ $project: { name: 1 } }] } },
    { $unwind: '$donor' },
  ]);
  res.json(rows);
}

// Atomic claim: quantity check and decrement are ONE database operation,
// so two NGOs can never claim more than what is left.
export async function claimDonation(req, res) {
  const { quantity, note } = req.body;
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Bad id' });
  const don = await Donation.findOneAndUpdate(
    { _id: id, status: { $in: ['available', 'partially_claimed'] }, expiresAt: { $gt: new Date() }, remainingQty: { $gte: quantity } },
    [{ $set: { remainingQty: { $subtract: ['$remainingQty', quantity] } } },
     { $set: { status: { $cond: [{ $eq: ['$remainingQty', 0] }, 'fully_claimed', 'partially_claimed'] } } }],
    { new: true });
  if (!don) return res.status(409).json({ error: 'Not enough food left, or the listing has expired' });
  try {
    const claim = await Claim.create({ donation: id, ngo: req.user._id, quantity, note });
    await notify(req.app, don.donor, 'claim', `${req.user.name} requested ${quantity} ${don.unit} of ${don.title}`, `/donations/${id}`);
    req.app.get('io')?.emit('donation:update', { id, remainingQty: don.remainingQty, status: don.status });
    res.status(201).json({ claim, donation: don });
  } catch (e) {
    await Donation.updateOne({ _id: id }, [{ $set: { remainingQty: { $add: ['$remainingQty', quantity] }, status: { $cond: [{ $eq: [{ $add: ['$remainingQty', quantity] }, '$totalQty'] }, 'available', 'partially_claimed'] } } }]);
    res.status(e.code === 11000 ? 409 : 500).json({ error: e.code === 11000 ? 'You already claimed this donation' : 'Claim failed' });
  }
}

export async function decideClaim(req, res) {
  const claim = await Claim.findById(req.params.claimId).populate('donation');
  if (!claim || String(claim.donation.donor) !== String(req.user._id)) return res.status(404).json({ error: 'Claim not found' });
  if (claim.status !== 'pending') return res.status(409).json({ error: 'Already decided' });
  const approve = req.body.decision === 'approve';
  claim.status = approve ? 'approved' : 'rejected'; await claim.save();
  if (!approve) await Donation.updateOne({ _id: claim.donation._id, status: { $ne: 'expired' } }, [{ $set: { remainingQty: { $add: ['$remainingQty', claim.quantity] }, status: 'partially_claimed' } }]);
  await notify(req.app, claim.ngo, 'claim_decision', `Your request for ${claim.donation.title} was ${claim.status}`, `/donations/${claim.donation._id}`);
  res.json(claim);
}
export const mine = async (req, res) => res.json(await Donation.find({ donor: req.user._id }).sort('-createdAt'));
