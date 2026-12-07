import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/auth';
import Panel from '@/components/AdminPanel';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin | JGL Industries', robots: 'noindex' };

export default async function Admin() {
  if (!(await isAdmin())) redirect('/admin/login');
  return <Panel />;
}