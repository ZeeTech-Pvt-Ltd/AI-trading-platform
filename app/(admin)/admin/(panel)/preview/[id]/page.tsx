import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdminPost } from '@/lib/admin';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Preview — Admin' };

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getAdminPost(id);
  if (!post) notFound();

  return (
    <div className="preview-page">
      <div className="preview-topbar">
        <Link className="a-btn a-btn-ghost" href="/admin/reviews">
          ← Back
        </Link>
        <span className={`status-pill status-${post.status}`}>{post.status}</span>
        <Link className="a-btn a-btn-sm" href={`/admin/reviews/${post.id}`}>
          Edit
        </Link>
      </div>

      <article className="preview-article">
        <h1>{post.title}</h1>
        <div className="preview-meta">
          {post.rating_value != null && <span>⭐ {post.rating_value} / 5</span>}
          {post.verdict && <span>Verdict: {post.verdict}</span>}
          {post.date && <span>Published: {new Date(post.date).toLocaleDateString()}</span>}
          <span>Type: {post.type === 'trading' ? 'Review' : 'Article'}</span>
        </div>
        <div className="preview-body" dangerouslySetInnerHTML={{ __html: post.content ?? '' }} />
      </article>
    </div>
  );
}
