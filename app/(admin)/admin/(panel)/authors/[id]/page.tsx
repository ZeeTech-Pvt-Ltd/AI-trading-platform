import { notFound } from 'next/navigation';
import { getAuthor } from '@/lib/admin';
import AuthorForm from '@/components/admin/AuthorForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit author — Admin' };

export default async function EditAuthorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const author = await getAuthor(id);
  if (!author) notFound();
  return <AuthorForm initial={author} />;
}
