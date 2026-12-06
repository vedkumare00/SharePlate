import mongoose from 'mongoose';
const s = new mongoose.Schema({
  donation: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation', required: true },
  ngo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quantity: { type: Number, required: true, min: 1 },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'cancelled', 'completed'], default: 'pending' },
  note: { type: String, maxlength: 300 },
}, { timestamps: true });
s.index({ donation: 1, ngo: 1 }, { unique: true });
export default mongoose.model('Claim', s);
