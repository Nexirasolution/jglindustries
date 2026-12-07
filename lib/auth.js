import crypto from 'crypto';
import { cookies } from 'next/headers';

export const token = () => {
  if (!process.env.AUTH_SECRET || !process.env.ADMIN_PASSWORD) {
    throw new Error('AUTH_SECRET or ADMIN_PASSWORD is not set');
  }
  return crypto.createHmac('sha256', process.env.AUTH_SECRET)
    .update(process.env.ADMIN_PASSWORD)
    .digest('hex');
};

// Async: works on Next 14 and 15. Always call it as `await isAdmin()`.
export const isAdmin = async () => {
  try {
    const jar = await cookies();
    const value = jar.get('jgl_admin')?.value;
    if (!value) return false;
    const a = Buffer.from(value);
    const b = Buffer.from(token());
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
};