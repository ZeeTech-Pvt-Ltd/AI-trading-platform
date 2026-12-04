import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { site } from '@/lib/site';
import { getAuthors, getAuthor } from '@/lib/data';
import AuthorHero from '@/components/AuthorHero';
import PostStream from '@/components/PostStream';
import Pagination from '@/components/Pagination';

export const revalidate = 60;

export async function generateStaticParams() {
  const authors = await getAuthors();
  return Object.keys(authors).map((author) => ({ author }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ author: string }>;
}): Promise<Metadata> {
  const { author } = await params;
  const a = await getAuthor(author);
  if (!a) return { title: 'Not Found' };
  const total = a.pages.reduce((sum, p) => sum + p.length, 0);
  return {
    title: `${a.name} | ${site.name}`,
    description: a.bio || `${a.name} has written ${total} reviews on ${site.name}. Each one covers the deposit, fees and sign-up checks for that platform.`,
    alternates: { canonical: `/author/${author}` },
    robots: { index: false, follow: true },
  };
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ author: string }>;
}) {
  const { author } = await params;
  const a = await getAuthor(author);
  if (!a) notFound();

  const cards = a.pages[0] ?? [];
  const total = a.pages.reduce((sum, p) => sum + p.length, 0);

  return (
    <main id="primary" className="lucky-site-main btt-home">
      <AuthorHero name={a.name} avatar={a.avatar} count={total} bio={a.bio} />
      <div className="lucky-container btt-home__container">
        <PostStream cards={cards} featured />
        <Pagination current={1} total={a.pages.length} base={`/author/${author}`} />
      </div>
    </main>
  );
}
