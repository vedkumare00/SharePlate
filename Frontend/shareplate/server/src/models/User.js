import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const pointSchema = new mongoose.Schema({ type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: { type: [Number], required: true } }, { _id: false });
const userSchema = new mongoose.Schema({
  role: { type: String, enum: ['restaurant', 'ngo', 'volunteer', 'admin'], required: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  phone: String, address: String,
  location: pointSchema,
  profile: { type: mongoose.Schema.Types.Mixed, default: {} },
  documents: [String],
  verification: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  status: { type: String, enum: ['active', 'suspended'], default: 'active' },
}, { timestamps: true });
userSchema.index({ location: '2dsphere' });
userSchema.pre('save', async function (next) { if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12); next(); });
userSchema.methods.matches = function (pw) { return bcrypt.compare(pw, this.password); };
export default mongoose.model('User', userSchema);
