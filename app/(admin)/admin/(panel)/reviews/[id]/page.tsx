import { notFound } from 'next/navigation';
import ReviewEditorForm from '@/components/admin/ReviewEditorForm';
import { getAdminPost, listAuthors } from '@/lib/admin';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit review — Admin' };

export default async function EditReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [post, authors] = await Promise.all([getAdminPost(id), listAuthors()]);
  if (!post) notFound();
  return <ReviewEditorForm initial={post} authors={authors} />;
}
