import Link from 'next/link';
import { listAdminPosts } from '@/lib/admin';
import PostRowActions from '@/components/admin/PostRowActions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Trash — Admin' };

export default async function TrashPage() {
  const { posts, total } = await listAdminPosts({ trashed: true, pageSize: 1000 });

  return (
    <div>
      <div className="reviews-head">
        <h1>Trash</h1>
        <Link className="a-btn a-btn-ghost" href="/admin/reviews">
          ← Back to reviews
        </Link>
      </div>

      <div className="reviews-count" style={{ marginBottom: 12 }}>
        {total} trashed review{total === 1 ? '' : 's'}
      </div>

      {posts.length === 0 ? (
        <div className="empty">Trash is empty.</div>
      ) : (
        <table className="reviews-table">
          <thead>
            <tr>
              <th>SR#</th>
              <th>Title</th>
              <th>Status</th>
              <th>Trashed on</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p, i) => (
              <tr key={p.id}>
                <td className="sr">{i + 1}</td>
                <td>{p.title}</td>
                <td>
                  <span className={`status-pill status-${p.status}`}>{p.status}</span>
                </td>
                <td>{p.deleted_at ? new Date(p.deleted_at).toLocaleDateString() : '—'}</td>
                <td>
                  <PostRowActions id={p.id} trashed />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
