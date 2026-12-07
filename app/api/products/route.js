import db from '@/lib/db';
import Product from '@/models/Product';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await db();
    return Response.json(await Product.find().sort('-createdAt').lean());
  } catch (e) {
    console.error(e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  if (!(await isAdmin())) return Response.json({ error: 'Unauthorized. Please log in again.' }, { status: 401 });
  try {
    await db();
    const { name, category, size, color, description, images = [] } = await req.json();
    const p = await Product.create({ name, category, size, color, description, images });
    return Response.json(p);
  } catch (e) {
    console.error(e);
    return Response.json({ error: e.message }, { status: 400 });
  }
}