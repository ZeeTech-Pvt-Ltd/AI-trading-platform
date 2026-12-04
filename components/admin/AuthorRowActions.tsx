'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deleteAuthor } from '@/app/(admin)/admin/(panel)/actions';

export default function AuthorRowActions({ id }: { id: string }) {
  const router = useRouter();

  async function onDelete() {
    if (!window.confirm('Delete this author? Their posts will keep an empty author.')) return;
    const res = await deleteAuthor(id);
    if (!res.ok) window.alert(res.error ?? 'Something went wrong.');
    router.refresh();
  }

  return (
    <div className="row-actions">
      <Link className="a-btn a-btn-sm" href={`/admin/authors/${id}`}>
        Edit
      </Link>
      <button type="button" className="a-btn a-btn-sm a-btn-danger" onClick={onDelete}>
        Delete
      </button>
    </div>
  );
}
