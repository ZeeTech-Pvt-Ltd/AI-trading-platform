'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deletePost, restorePost, trashPost } from '@/app/(admin)/admin/(panel)/actions';

export default function PostRowActions({ id, trashed }: { id: string; trashed?: boolean }) {
  const router = useRouter();

  async function run(
    fn: (id: string) => Promise<{ ok: boolean; error?: string }>,
    message: string,
  ) {
    if (!window.confirm(message)) return;
    const res = await fn(id);
    if (!res.ok) window.alert(res.error ?? 'Something went wrong.');
    router.refresh();
  }

  return (
    <div className="row-actions">
      <Link className="a-btn a-btn-sm" href={`/admin/preview/${id}`} target="_blank">
        Preview
      </Link>
      {!trashed && (
        <Link className="a-btn a-btn-sm" href={`/admin/reviews/${id}`}>
          Edit
        </Link>
      )}
      {trashed ? (
        <button
          type="button"
          className="a-btn a-btn-sm"
          onClick={() => run(restorePost, 'Restore this review?')}
        >
          Restore
        </button>
      ) : (
        <button
          type="button"
          className="a-btn a-btn-sm"
          onClick={() => run(trashPost, 'Move this review to trash?')}
        >
          Trash
        </button>
      )}
      <button
        type="button"
        className="a-btn a-btn-sm a-btn-danger"
        onClick={() => run(deletePost, 'Permanently delete this review? This cannot be undone.')}
      >
        Delete
      </button>
    </div>
  );
}
