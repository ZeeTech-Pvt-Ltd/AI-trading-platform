import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTypePages } from '@/lib/data';
import Archive from '@/components/Archive';

export const revalidate = 60;

export async function generateStaticParams() {
  const pages = await getTypePages('trading');
  return pages.slice(1).map((_, i) => ({ page: String(i + 2) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  return {
    title: `AI Trading Platform Reviews | Page ${page}`,
    description: `Page ${page} of our independent AI trading platform reviews: minimum deposits, fees and what we could confirm about each platform, rated for 2026.`,
    alternates: { canonical: `/reviews/page/${page}` },
    robots: { index: false, follow: true },
  };
}

export default async function ReviewsNumbered({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pages = await getTypePages('trading');
  const n = Number.parseInt(page, 10);
  if (Number.isNaN(n) || n < 2 || n > pages.length) notFound();

  return (
    <Archive
      cards={pages[n - 1]}
      kicker="Reviews"
      title={`AI Trading Platform Reviews | Page ${n}`}
      description="Independent, fact-checked reviews of AI trading platforms."
      current={n}
      total={pages.length}
      base="/reviews"
      columns={3}
    />
  );
}
