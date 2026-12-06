import Notification from '../models/Notification.js';
export async function notify(app, userId, type, message, link) {
  const n = await Notification.create({ user: userId, type, message, link });
  app.get('io')?.to(String(userId)).emit('notification', n);
  return n;
}
