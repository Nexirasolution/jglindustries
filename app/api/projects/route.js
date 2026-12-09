import db from '@/lib/db';
import Project from '@/models/Project';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await db();
    return Response.json(await Project.find().sort('-createdAt').lean());
  } catch (e) {
    console.error(e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  if (!(await isAdmin())) return Response.json({ error: 'Unauthorized. Please log in again.' }, { status: 401 });
  try {
    await db();
    const { title, category, location, description, sizes = [], colors = [], images = [] } = await req.json();
    const p = await Project.create({ title, category, location, description, sizes, colors, images });
    return Response.json(p);
  } catch (e) {
    console.error(e);
    return Response.json({ error: e.message }, { status: 400 });
  }
}