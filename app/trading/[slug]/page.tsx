import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllPostSlugs, getDanishSlugForEnglish, getPost } from '@/lib/data';
import { postMetadata } from '@/lib/seo';
import ArticlePage from '@/components/ArticlePage';

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getAllPostSlugs('trading');
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost('trading', slug);
  if (!post) return { title: 'Not Found' };
  const danishSlug = await getDanishSlugForEnglish('trading', slug);
  return postMetadata(post, { danishSlug });
}

export default async function TradingPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost('trading', slug);
  if (!post) notFound();
  return <ArticlePage post={post} />;
}
