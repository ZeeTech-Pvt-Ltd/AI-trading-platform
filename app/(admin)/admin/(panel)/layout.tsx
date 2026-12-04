import { redirect } from 'next/navigation';
import { createSupabaseServer } from '@/lib/supabase/server';
import AdminNav from '@/components/admin/AdminNav';
import { signOut } from './actions';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/admin/login');

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">AI Trading Platform</div>
        <AdminNav />
        <div className="admin-sidebar-foot">
          <span className="email">{user.email}</span>
          <form action={signOut}>
            <button type="submit" className="a-btn a-btn-sm" style={{ width: '100%' }}>
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
