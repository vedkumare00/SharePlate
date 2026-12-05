import mongoose from 'mongoose';
export const STEPS = ['assigned', 'accepted', 'picked_up', 'delivered'];
const s = new mongoose.Schema({
  claim: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim', required: true, unique: true },
  volunteer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: [...STEPS, 'rejected'], default: 'assigned' },
  timeline: [{ status: String, at: { type: Date, default: Date.now } }],
  pickupProof: String, deliveryProof: String,
}, { timestamps: true });
export default mongoose.model('Pickup', s);
