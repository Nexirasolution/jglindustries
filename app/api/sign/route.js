import crypto from 'crypto';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdmin())) return Response.json({ error: 'Unauthorized. Please log in again.' }, { status: 401 });

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY || process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !secret) {
    return Response.json({ error: 'Cloudinary env vars are missing on the server' }, { status: 500 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'jgl-projects';
  const signature = crypto.createHash('sha1')
    .update(`folder=${folder}&timestamp=${timestamp}${secret}`)
    .digest('hex');

  return Response.json({ timestamp, folder, signature, cloudName, apiKey });
}