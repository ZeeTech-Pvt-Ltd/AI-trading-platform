import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { site } from '@/lib/site';
import { getTypePages } from '@/lib/data';
import Archive from '@/components/Archive';
import ArchiveReviewsPromo from '@/components/ArchiveReviewsPromo';

export const revalidate = 60;

export async function generateStaticParams() {
  const pages = await getTypePages('bitcoin');
  return pages.slice(1).map((_, i) => ({ page: String(i + 2) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  return {
    title: `Bitcoin Articles | Page ${page}`,
    description: `Page ${page} of our Bitcoin development articles: protocol, Bitcoin Core, transaction fees and the open-source ecosystem, from ${site.name}.`,
    alternates: { canonical: `/articles/page/${page}` },
    robots: { index: false, follow: true },
  };
}

export default async function ArticlesNumbered({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pages = await getTypePages('bitcoin');
  const n = Number.parseInt(page, 10);
  if (Number.isNaN(n) || n < 2 || n > pages.length) notFound();

  return (
    <Archive
      cards={pages[n - 1]}
      kicker="Articles"
      title={`Bitcoin Articles | Page ${n}`}
      description="Deep technical writing on Bitcoin Core development and the open-source ecosystem."
      current={n}
      total={pages.length}
      base="/articles"
      columns={3}
      extra={<ArchiveReviewsPromo />}
    />
  );
}
