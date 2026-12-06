import mongoose from 'mongoose';
export default mongoose.model('Report', new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  against: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  donation: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation' },
  issue: { type: String, required: true, maxlength: 1000 },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  status: { type: String, enum: ['open', 'resolved'], default: 'open' },
}, { timestamps: true }));
