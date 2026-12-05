import Pickup, { STEPS } from '../models/Pickup.js';
import Claim from '../models/Claim.js';
import { notify } from '../utils/notify.js';
export async function assign(req, res) {
  const claim = await Claim.findById(req.body.claimId).populate('donation');
  if (!claim || claim.status !== 'approved') return res.status(400).json({ error: 'Claim must be approved first' });
  if (req.user.role !== 'admin' && String(claim.donation.donor) !== String(req.user._id)) return res.status(403).json({ error: 'Forbidden' });
  const p = await Pickup.create({ claim: claim._id, volunteer: req.body.volunteerId, timeline: [{ status: 'assigned' }] });
  await notify(req.app, req.body.volunteerId, 'pickup', `New pickup: ${claim.donation.title}`, `/pickups/${p._id}`);
  res.status(201).json(p);
}
export const myPickups = async (req, res) => res.json(await Pickup.find({ volunteer: req.user._id }).populate({ path: 'claim', populate: 'donation' }).sort('-createdAt'));
export async function advance(req, res) {
  const p = await Pickup.findOne({ _id: req.params.id, volunteer: req.user._id }).populate({ path: 'claim', populate: 'donation' });
  if (!p) return res.status(404).json({ error: 'Pickup not found' });
  if (req.body.status === 'rejected' && p.status === 'assigned') p.status = 'rejected';
  else {
    const next = STEPS[STEPS.indexOf(p.status) + 1];
    if (!next || req.body.status !== next) return res.status(409).json({ error: `Next allowed status is: ${next || 'none'}` });
    p.status = next;
    if (next === 'delivered') await Claim.updateOne({ _id: p.claim._id }, { status: 'completed' });
  }
  p.timeline.push({ status: p.status }); await p.save();
  const msg = `Pickup of ${p.claim.donation.title}: ${p.status.replace('_', ' ')}`;
  await notify(req.app, p.claim.donation.donor, 'pickup_status', msg, `/pickups/${p._id}`);
  await notify(req.app, p.claim.ngo, 'pickup_status', msg, `/pickups/${p._id}`);
  req.app.get('io')?.emit('pickup:update', { id: p._id, status: p.status });
  res.json(p);
}
