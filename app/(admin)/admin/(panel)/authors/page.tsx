import Link from 'next/link';
import { listAuthorsAdmin } from '@/lib/admin';
import AuthorRowActions from '@/components/admin/AuthorRowActions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Authors — Admin' };

export default async function AuthorsPage() {
  const authors = await listAuthorsAdmin();

  return (
    <div>
      <div className="reviews-head">
        <h1>Authors</h1>
        <Link className="a-btn a-btn-primary" href="/admin/authors/new">
          + New author
        </Link>
      </div>

      {authors.length === 0 ? (
        <div className="empty">No authors yet.</div>
      ) : (
        <table className="reviews-table">
          <thead>
            <tr>
              <th>SR#</th>
              <th>Name</th>
              <th>Slug</th>
              <th>Posts</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {authors.map((a, i) => (
              <tr key={a.id}>
                <td className="sr">{i + 1}</td>
                <td>{a.name}</td>
                <td>{a.slug}</td>
                <td>{a.posts?.[0]?.count ?? 0}</td>
                <td>
                  <AuthorRowActions id={a.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
