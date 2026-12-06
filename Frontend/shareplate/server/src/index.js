import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import routes from './routes/index.js';
import Donation from './models/Donation.js';
for (const k of ['MONGO_URI', 'JWT_SECRET']) if (!process.env[k]) { console.error(`Missing ${k} in .env`); process.exit(1); }
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL } });
app.set('io', io);
io.use((s, next) => { try { s.userId = jwt.verify(s.handshake.auth.token, process.env.JWT_SECRET).id; next(); } catch { next(new Error('unauthorized')); } });
io.on('connection', (s) => s.join(String(s.userId)));
app.use(helmet(), cors({ origin: process.env.CLIENT_URL }), express.json({ limit: '100kb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 50 }));
app.use('/api', routes);
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: 'Something went wrong' }); });
// Expiry management: every minute, mark overdue listings as expired
setInterval(async () => {
  const r = await Donation.updateMany({ status: { $in: ['available', 'partially_claimed'] }, expiresAt: { $lte: new Date() } }, { status: 'expired' });
  if (r.modifiedCount) io.emit('donation:expired');
}, 60000);
await mongoose.connect(process.env.MONGO_URI);
server.listen(process.env.PORT || 5000, () => console.log('SharePlate API running'));
