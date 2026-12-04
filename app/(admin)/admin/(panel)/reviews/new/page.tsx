import ReviewEditorForm from '@/components/admin/ReviewEditorForm';
import { listAuthors } from '@/lib/admin';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'New review — Admin' };

export default async function NewReviewPage() {
  const authors = await listAuthors();
  return <ReviewEditorForm authors={authors} />;
}
