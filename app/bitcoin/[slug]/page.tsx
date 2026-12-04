import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllPostSlugs, getPost } from '@/lib/data';
import { postMetadata } from '@/lib/seo';
import ArticlePage from '@/components/ArticlePage';

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getAllPostSlugs('bitcoin');
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost('bitcoin', slug);
  if (!post) return { title: 'Not Found' };
  return postMetadata(post);
}

export default async function BitcoinPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost('bitcoin', slug);
  if (!post) notFound();
  return <ArticlePage post={post} />;
}
