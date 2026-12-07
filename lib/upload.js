export async function uploadImage(file) {
  const res = await fetch('/api/sign', { cache: 'no-store' });
  const sg = await res.json().catch(() => ({}));
  if (!res.ok || !sg.signature) {
    throw new Error(sg.error || `Could not get upload signature (${res.status})`);
  }

  const fd = new FormData();
  fd.append('file', file);
  fd.append('api_key', sg.apiKey);
  fd.append('timestamp', sg.timestamp);
  fd.append('signature', sg.signature);
  fd.append('folder', sg.folder);

  const r = await fetch(`https://api.cloudinary.com/v1_1/${sg.cloudName}/image/upload`, {
    method: 'POST',
    body: fd,
  });
  const d = await r.json().catch(() => ({}));
  if (!d.secure_url) throw new Error(d.error?.message || 'Upload failed');
  return { url: d.secure_url, publicId: d.public_id };
}