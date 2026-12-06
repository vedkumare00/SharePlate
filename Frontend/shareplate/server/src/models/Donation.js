import mongoose from 'mongoose';
const s = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, maxlength: 120 },
  category: { type: String, enum: ['cooked', 'bakery', 'produce', 'packaged', 'dairy', 'other'], required: true },
  description: { type: String, maxlength: 1000 },
  images: [String],
  unit: { type: String, enum: ['portions', 'kg', 'pieces', 'boxes'], required: true },
  totalQty: { type: Number, required: true, min: 1 },
  remainingQty: { type: Number, required: true, min: 0 },
  preparedAt: Date,
  expiresAt: { type: Date, required: true, index: true },
  storage: { type: String, maxlength: 300 },
  allergens: [{ type: String, maxlength: 40 }],
  location: { type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], required: true } },
  address: String,
  status: { type: String, enum: ['available', 'partially_claimed', 'fully_claimed', 'expired', 'cancelled'], default: 'available', index: true },
}, { timestamps: true });
s.index({ location: '2dsphere' });
export default mongoose.model('Donation', s);
