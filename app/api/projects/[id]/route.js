import db from '@/lib/db';
import Project from '@/models/Project';
import { isAdmin } from '@/lib/auth';
import { destroyImage } from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  if (!(await isAdmin())) return Response.json({ error: 'Unauthorized. Please log in again.' }, { status: 401 });
  try {
    const { id } = await params;
    await db();
    const { title, category, location, description, sizes = [], colors = [], images = [] } = await req.json();
    const p = await Project.findById(id);
    if (!p) return Response.json({ error: 'Not found' }, { status: 404 });

    // images that were on the project before but are not in the new list
    const keep = new Set(images.map(i => i.publicId));
    const removed = (p.images || []).filter(i => !keep.has(i.publicId));

    Object.assign(p, { title, category, location, description, sizes, colors, images });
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
    const p = await Project.findByIdAndDelete(id);
    await Promise.all((p?.images || []).map(i => destroyImage(i.publicId)));
    return Response.json({ ok: true });
  } catch (e) {
    console.error(e);
    return Response.json({ error: e.message }, { status: 400 });
  }
}