import { unstable_cache } from 'next/cache';
import { db } from './supabase';

export type Card = {
  type: 'trading' | 'bitcoin';
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  authorSlug: string;
  date: string;
  dateModified?: string;
  readingTime: string;
  ratingValue?: string;
  verdict?: string;
  noindex: boolean;
};

export type Post = {
  type: 'trading' | 'bitcoin';
  slug: string;
  title: string;
  description: string;
  author: string;
  authorSlug: string;
  date: string;
  dateModified?: string;
  readingTime: string;
  categories: string[];
  excerpt: string;
  content: string;
  jsonLd: string;
  seoTitle?: string;
  reviewJsonLd?: string;
  ogImage: string;
  ctaUrl?: string;
  hideToc?: boolean;
  hideQuickVerdict?: boolean;
  quickFactLabels?: string[];
  plainLayout?: boolean;
  noindex: boolean;
};

export type Author = {
  slug: string;
  name: string;
  avatar: string;
  bio?: string;
  pages: Card[][];
};

export const POSTS_PER_PAGE = 9;

const POST_SELECT =
  'id, type, slug, title, seo_title, description, excerpt, content, date, date_modified, reading_time, categories, rating_value, verdict, cta_url, og_image, review_json_ld, json_ld, hide_toc, hide_quick_verdict, quick_fact_labels, plain_layout, noindex, authors(name, slug)';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToCard(row: any): Card {
  return {
    type: row.type,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt ?? '',
    author: row.authors?.name ?? '',
    authorSlug: row.authors?.slug ?? '',
    date: row.date ?? '',
    dateModified: row.date_modified ?? undefined,
    readingTime: row.reading_time ?? '',
    ratingValue: row.rating_value != null ? String(row.rating_value) : undefined,
    verdict: row.verdict ?? undefined,
    noindex: row.noindex ?? false,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToPost(row: any): Post {
  return {
    type: row.type,
    slug: row.slug,
    title: row.title,
    description: row.description ?? '',
    author: row.authors?.name ?? '',
    authorSlug: row.authors?.slug ?? '',
    date: row.date ?? '',
    dateModified: row.date_modified ?? undefined,
    readingTime: row.reading_time ?? '',
    categories: row.categories ?? [],
    excerpt: row.excerpt ?? '',
    content: row.content ?? '',
    jsonLd: row.json_ld ?? '',
    seoTitle: row.seo_title ?? undefined,
    reviewJsonLd: row.review_json_ld ?? undefined,
    ogImage: row.og_image ?? '',
    ctaUrl: row.cta_url ?? undefined,
    hideToc: row.hide_toc ?? undefined,
    hideQuickVerdict: row.hide_quick_verdict ?? undefined,
    quickFactLabels: row.quick_fact_labels ?? undefined,
    plainLayout: row.plain_layout ?? undefined,
    noindex: row.noindex ?? false,
  };
}

/** All published, non-deleted posts as cards. */
export const getAllCards = unstable_cache(
  async (): Promise<Card[]> => {
    const { data } = await db
      .from('posts')
      .select(POST_SELECT)
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('date', { ascending: false });
    return (data ?? []).map(rowToCard);
  },
  ['posts', 'cards'],
  { tags: ['posts'], revalidate: 60 },
);

export const getAllPosts = unstable_cache(
  async (): Promise<Post[]> => {
    const { data } = await db
      .from('posts')
      .select(POST_SELECT)
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('date', { ascending: false });
    return (data ?? []).map(rowToPost);
  },
  ['posts', 'all'],
  { tags: ['posts'], revalidate: 60 },
);

export const getPost = unstable_cache(
  async (type: string, slug: string): Promise<Post | null> => {
    const { data } = await db
      .from('posts')
      .select(POST_SELECT)
      .eq('type', type)
      .eq('slug', slug)
      .eq('status', 'published')
      .is('deleted_at', null)
      .single();
    return data ? rowToPost(data) : null;
  },
  ['posts', 'post'],
  { tags: ['posts'], revalidate: 60 },
);

export const getAllPostSlugs = unstable_cache(
  async (type: string): Promise<string[]> => {
    const { data } = await db
      .from('posts')
      .select('slug')
      .eq('type', type)
      .eq('status', 'published')
      .is('deleted_at', null);
    return (data ?? []).map((r) => r.slug as string);
  },
  ['posts', 'slugs'],
  { tags: ['posts'], revalidate: 60 },
);

export const getAuthors = unstable_cache(
  async (): Promise<Record<string, Author>> => {
    const { data } = await db.from('authors').select('id, slug, name, avatar, bio').order('name');
    const cards = await getAllCards();
    const out: Record<string, Author> = {};
    for (const a of data ?? []) {
      const authorCards = cards.filter((c) => c.authorSlug === a.slug);
      const pages: Card[][] = [];
      for (let i = 0; i < authorCards.length; i += POSTS_PER_PAGE) {
        pages.push(authorCards.slice(i, i + POSTS_PER_PAGE));
      }
      out[a.slug] = {
        slug: a.slug,
        name: a.name,
        avatar: a.avatar ?? '',
        bio: a.bio ?? undefined,
        pages,
      };
    }
    return out;
  },
  ['authors'],
  { tags: ['authors', 'posts'], revalidate: 60 },
);

export async function getHomePages(): Promise<Card[][]> {
  const all = await getAllCards();
  const pages: Card[][] = [];
  for (let i = 0; i < all.length; i += POSTS_PER_PAGE) {
    pages.push(all.slice(i, i + POSTS_PER_PAGE));
  }
  return pages;
}

export async function getCard(type: string, slug: string): Promise<Card | undefined> {
  const all = await getAllCards();
  return all.find((c) => c.type === type && c.slug === slug);
}

export async function getTypePages(type: 'trading' | 'bitcoin'): Promise<Card[][]> {
  const all = (await getAllCards()).filter((c) => c.type === type);
  const pages: Card[][] = [];
  for (let i = 0; i < all.length; i += POSTS_PER_PAGE) {
    pages.push(all.slice(i, i + POSTS_PER_PAGE));
  }
  return pages;
}

export async function getTopRatedCards(count = 5): Promise<Card[]> {
  const all = await getAllCards();
  return all
    .filter((c) => c.type === 'trading' && c.ratingValue)
    .sort((a, b) => {
      const byRating = Number.parseFloat(b.ratingValue!) - Number.parseFloat(a.ratingValue!);
      if (byRating !== 0) return byRating;
      return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
    })
    .slice(0, count);
}

export async function getLastUpdatedDate(): Promise<string> {
  const all = await getAllCards();
  return all.reduce((latest, c) => (c.date > latest ? c.date : latest), '');
}

export async function getAuthor(slug: string): Promise<Author | undefined> {
  const authors = await getAuthors();
  return authors[slug];
}

// Danish content is no longer part of the site.
export async function getDanishPost(_type: string, _slug: string): Promise<Post | null> {
  return null;
}

export async function getAllDanishPostSlugs(_type: string): Promise<string[]> {
  return [];
}

export async function getDanishSlugForEnglish(
  _type: string,
  _englishSlug: string,
): Promise<string | undefined> {
  return undefined;
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export async function getRelatedCards(
  type: 'trading' | 'bitcoin',
  slug: string,
  count = 6,
): Promise<Card[]> {
  const all = (await getAllCards()).filter((c) => c.type === type);
  if (all.length <= 1) return [];
  const idx = all.findIndex((c) => c.slug === slug);
  const start = idx === -1 ? 0 : idx;
  const n = all.length;
  const ringCount = Math.ceil(count / 2);
  const seen = new Set<string>([slug]);
  const out: Card[] = [];

  for (let k = 1; out.length < ringCount && k < n; k++) {
    const c = all[(start + k) % n];
    if (!seen.has(c.slug)) {
      seen.add(c.slug);
      out.push(c);
    }
  }

  const baseHash = hashString(slug);
  for (let k = 0; out.length < count && k < n; k++) {
    const jump = 1 + ((baseHash + k * 104729) % (n - 1));
    const c = all[(start + jump) % n];
    if (!seen.has(c.slug)) {
      seen.add(c.slug);
      out.push(c);
    }
  }

  return out;
}

export async function getReviewsForArticle(_articleSlug: string, count = 3): Promise<Card[]> {
  const all = (await getAllCards()).filter((c) => c.type === 'trading');
  return all.slice(0, count);
}
