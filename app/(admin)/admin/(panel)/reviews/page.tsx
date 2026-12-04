import Link from 'next/link';
import { listAdminPosts } from '@/lib/admin';
import PostRowActions from '@/components/admin/PostRowActions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Reviews — Admin' };

const PAGE_SIZE = 15;

function buildUrl(params: { q?: string; sort?: string; dir?: string; page?: number; type?: string }) {
  const sp = new URLSearchParams();
  if (params.q) sp.set('q', params.q);
  if (params.sort) sp.set('sort', params.sort);
  if (params.dir) sp.set('dir', params.dir);
  if (params.type) sp.set('type', params.type);
  if (params.page && params.page > 1) sp.set('page', String(params.page));
  const qs = sp.toString();
  return qs ? `/admin/reviews?${qs}` : '/admin/reviews';
}

function SortLink({
  label,
  column,
  q,
  sort,
  dir,
}: {
  label: string;
  column: string;
  q: string;
  sort: string;
  dir: string;
}) {
  const active = sort === column;
  const nextDir = active && dir === 'asc' ? 'desc' : 'asc';
  const arrow = active ? (dir === 'asc' ? ' ↑' : ' ↓') : '';
  return (
    <Link
      href={buildUrl({ q, sort: column, dir: nextDir, page: 1 })}
      className={active ? 'is-sorted' : undefined}
    >
      {label}
      {arrow}
    </Link>
  );
}

function pageNumbers(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set<number>([1, total]);
  for (let i = current - 1; i <= current + 1; i++) {
    if (i >= 1 && i <= total) pages.add(i);
  }
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev > 1) out.push('…');
    out.push(p);
    prev = p;
  }
  return out;
}

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; dir?: string; page?: string; type?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q ?? '';
  const sort = sp.sort ?? 'updated';
  const dir = sp.dir === 'asc' ? 'asc' : 'desc';
  const page = Math.max(1, parseInt(sp.page ?? '1', 10) || 1);
  const type = sp.type === 'trading' || sp.type === 'bitcoin' ? sp.type : undefined;

  const { posts, total, totalPages } = await listAdminPosts({
    search: q,
    sort,
    dir,
    page,
    pageSize: PAGE_SIZE,
    type,
  });

  return (
    <div>
      <div className="reviews-head">
        <h1>Posts</h1>
        <div className="reviews-head-actions">
          <Link className="a-btn a-btn-ghost" href="/admin/reviews/trash">
            Trash
          </Link>
          <Link className="a-btn a-btn-primary" href="/admin/reviews/new">
            + New review
          </Link>
        </div>
      </div>

      <div className="reviews-toolbar">
        <div className="type-tabs">
          <Link href={buildUrl({ q, sort, dir })} className={!type ? 'is-active' : undefined}>
            All
          </Link>
          <Link
            href={buildUrl({ q, sort, dir, type: 'trading' })}
            className={type === 'trading' ? 'is-active' : undefined}
          >
            Reviews
          </Link>
          <Link
            href={buildUrl({ q, sort, dir, type: 'bitcoin' })}
            className={type === 'bitcoin' ? 'is-active' : undefined}
          >
            Articles
          </Link>
        </div>
        <form method="GET" action="/admin/reviews" className="reviews-search">
          <input name="q" defaultValue={q} placeholder="Search by title…" aria-label="Search posts by title" />
          {type && <input type="hidden" name="type" value={type} />}
          <button type="submit" className="a-btn a-btn-sm">
            Search
          </button>
        </form>
        {q && (
          <Link className="a-btn a-btn-ghost a-btn-sm" href="/admin/reviews">
            Clear
          </Link>
        )}
        <span className="reviews-count">
          {total} review{total === 1 ? '' : 's'}
        </span>
      </div>

      {posts.length === 0 ? (
        <div className="empty">No reviews found.</div>
      ) : (
        <>
          <table className="reviews-table">
            <thead>
              <tr>
                <th>SR#</th>
                <th>Type</th>
                <th><SortLink label="Title" column="title" q={q} sort={sort} dir={dir} /></th>
                <th><SortLink label="Status" column="status" q={q} sort={sort} dir={dir} /></th>
                <th><SortLink label="Rating" column="rating" q={q} sort={sort} dir={dir} /></th>
                <th>Author</th>
                <th><SortLink label="Updated" column="updated" q={q} sort={sort} dir={dir} /></th>
                <th>SEO</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p, i) => (
                <tr key={p.id}>
                  <td className="sr">{(page - 1) * PAGE_SIZE + i + 1}</td>
                  <td>
                    <span className={`type-pill type-${p.type}`}>
                      {p.type === 'trading' ? 'Review' : 'Article'}
                    </span>
                  </td>
                  <td>
                    <Link className="title" href={`/admin/reviews/${p.id}`}>
                      {p.title}
                    </Link>
                  </td>
                  <td>
                    <span className={`status-pill status-${p.status}`}>{p.status}</span>
                  </td>
                  <td>{p.rating_value ?? '—'}</td>
                  <td>{p.authors?.name ?? '—'}</td>
                  <td>{p.updated_at ? new Date(p.updated_at).toLocaleDateString() : '—'}</td>
                  <td>
                    {p.noindex ? 'noindex' : 'index'} · {p.nofollow ? 'nofollow' : 'follow'}
                  </td>
                  <td>
                    <PostRowActions id={p.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div className="admin-pagination">
              {page > 1 ? (
                <Link className="a-btn a-btn-sm" href={buildUrl({ q, sort, dir, page: page - 1 })}>
                  ← Prev
                </Link>
              ) : (
                <span className="a-btn a-btn-sm is-disabled">← Prev</span>
              )}

              <div className="admin-pagination__pages">
                {pageNumbers(page, totalPages).map((p, i) =>
                  p === '…' ? (
                    <span key={`e${i}`} className="admin-pagination__dots">…</span>
                  ) : (
                    <Link
                      key={p}
                      className={`admin-pagination__page${p === page ? ' is-current' : ''}`}
                      href={buildUrl({ q, sort, dir, page: p })}
                    >
                      {p}
                    </Link>
                  ),
                )}
              </div>

              {page < totalPages ? (
                <Link className="a-btn a-btn-sm" href={buildUrl({ q, sort, dir, page: page + 1 })}>
                  Next →
                </Link>
              ) : (
                <span className="a-btn a-btn-sm is-disabled">Next →</span>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
