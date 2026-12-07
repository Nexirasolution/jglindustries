import mongoose from 'mongoose';

const c = global._m || (global._m = { conn: null, p: null });

export default async function db() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  if (c.conn) return c.conn;
  if (!c.p) c.p = mongoose.connect(process.env.MONGODB_URI, { bufferCommands: false });
  try {
    c.conn = await c.p;
  } catch (e) {
    c.p = null; // allow a retry on the next request instead of caching the failure
    throw e;
  }
  return c.conn;
}