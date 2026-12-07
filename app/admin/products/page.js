'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { uploadImage } from '@/lib/upload';
import s from '@/components/admin.module.css';

const empty = { name: '', category: 'Tiles', size: '', color: '', description: '' };

async function readError(r, fallback) {
  const d = await r.json().catch(() => ({}));
  return d.error || `${fallback} (${r.status})`;
}

export default function ProductsAdmin() {
  const [f, setF] = useState(empty);
  const [files, setFiles] = useState([]);
  const [existing, setExisting] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () =>
    fetch('/api/products', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error('Could not load products'))))
      .then(setList)
      .catch(x => setMsg(x.message));

  useEffect(() => { load(); }, []);

  function reset(form) {
    setF(empty); setFiles([]); setExisting([]); setEditingId(null);
    form?.reset();
  }

  function startEdit(p) {
    setEditingId(p._id);
    setF({
      name: p.name || '', category: p.category || 'Tiles',
      size: p.size || '', color: p.color || '', description: p.description || '',
    });
    setExisting(p.images || []);
    setFiles([]);
    setMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true); setMsg(files.length ? 'Uploading images...' : 'Saving...');
    try {
      const uploaded = [];
      for (const file of files) uploaded.push(await uploadImage(file));
      const images = [...existing, ...uploaded];

      setMsg('Saving...');
      const r = await fetch(editingId ? `/api/products/${editingId}` : '/api/products', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, images }),
      });
      if (!r.ok) throw new Error(await readError(r, 'Could not save product'));

      setMsg(editingId ? 'Product updated' : 'Product published');
      reset(form);
      await load();
    } catch (x) {
      setMsg(x.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  async function del(id) {
    if (!confirm('Delete this product and its images?')) return;
    const r = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (!r.ok) { setMsg(await readError(r, 'Could not delete')); return; }
    if (id === editingId) reset();
    load();
  }

  const set = k => e => setF({ ...f, [k]: e.target.value });
  const removeExisting = publicId => setExisting(existing.filter(i => i.publicId !== publicId));

  return (
    <section className="sec"><div className="wrap">
      <h1>Admin: products</h1>
      <p><Link href="/admin">← Manage projects</Link></p>

      <form onSubmit={submit} className={s.form}>
        {editingId && <p><strong>Editing product</strong></p>}
        <input required placeholder="Product name" value={f.name} onChange={set('name')} />
        <select value={f.category} onChange={set('category')}>
          {['Tiles', 'Interlock'].map(c => <option key={c}>{c}</option>)}
        </select>
        <input placeholder="Size (e.g. 600 x 600 mm)" value={f.size} onChange={set('size')} />
        <input placeholder="Color (e.g. Ivory, Grey)" value={f.color} onChange={set('color')} />
        <textarea rows="4" placeholder="Description" value={f.description} onChange={set('description')} />

        {editingId && existing.length > 0 && (
          <div className={s.thumbs}>
            {existing.map(i => (
              <div key={i.publicId} className={s.thumb}>
                <img src={i.url} alt="" loading="lazy" />
                <button type="button" className={s.remove}
                  onClick={() => removeExisting(i.publicId)} aria-label="Remove photo">✕</button>
              </div>
            ))}
          </div>
        )}

        <input className={s.file} type="file" accept="image/*" multiple
          onChange={e => setFiles([...e.target.files])} />
        {files.length > 0 && <small className={s.hint}>{files.length} new photo{files.length > 1 ? 's' : ''} selected</small>}
        {editingId && <small className={s.hint}>New photos are added to the ones above. The first photo is the cover.</small>}

        <div className={s.actions}>
          <button className="btn" disabled={busy}>
            {busy ? 'Working...' : editingId ? 'Save changes' : 'Publish product'}
          </button>
          {editingId && (
            <button type="button" className="btn ghost" onClick={e => reset(e.currentTarget.form)}>
              Cancel edit
            </button>
          )}
        </div>
        {msg && <p>{msg}</p>}
      </form>

      <h2>Published products</h2>
      {!list.length && <p>No products yet. Add your first one above.</p>}
      {list.map(p => (
        <div className={s.item} key={p._id}>
          <span className={s.info}>
            {p.name} <small>({p.category}{p.size ? `, ${p.size}` : ''}, {p.images?.length || 0} photos)</small>
          </span>
          <span className={s.itemActions}>
            <button className="btn ghost" onClick={() => startEdit(p)}>Edit</button>
            <button className="btn ghost" onClick={() => del(p._id)}>Delete</button>
          </span>
        </div>
      ))}
    </div></section>
  );
}