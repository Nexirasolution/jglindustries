import db from '@/lib/db';
import Product from '@/models/Product';
import { isAdmin } from '@/lib/auth';
import { destroyImage } from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  if (!(await isAdmin())) return Response.json({ error: 'Unauthorized. Please log in again.' }, { status: 401 });
  try {
    const { id } = await params;
    await db();
    const { name, category, size, color, description, images = [] } = await req.json();
    const p = await Product.findById(id);
    if (!p) return Response.json({ error: 'Not found' }, { status: 404 });

    const keep = new Set(images.map(i => i.publicId));
    const removed = (p.images || []).filter(i => !keep.has(i.publicId));

    Object.assign(p, { name, category, size, color, description, images });
    await p.save();
    await Promise.all(removed.map(i => destroyImage(i.publicId)));

    return Response.json(p);
  } catch (e) {
    console.error(e);
    return Response.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_, { params }) {
  if (!(await isAdmin())) return Response.json({ error: 'Unauthorized. Please log in again.' }, { status: 401 });
  try {
    const { id } = await params;
    await db();
    const p = await Product.findByIdAndDelete(id);
    await Promise.all((p?.images || []).map(i => destroyImage(i.publicId)));
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return Response.json({ error: e.message }, { status: 400 });
  }
}