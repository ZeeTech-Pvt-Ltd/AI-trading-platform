import fs from 'node:fs';
import path from 'node:path';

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

const CONTENT_DIR = path.join(process.cwd(), 'content');

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function readJson(rel: string): any {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, rel), 'utf8'));
}

type ManifestCard = {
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
};

type ManifestAuthor = {
  slug: string;
  name: string;
  avatar: string;
  bio?: string;
};

type Manifest = {
  homePages: ManifestCard[][];
  authors: Record<string, ManifestAuthor>;
};

// The reviews currently shown on the site. Everything else returns 410 via
// middleware (see content/removed-slugs.json) and is kept out of the sitemap.
const LIVE_SLUGS: string[] = readJson('live-slugs.json');
const liveSet = new Set<string>(LIVE_SLUGS);

const manifest: Manifest = readJson('manifest.json');

function toCard(c: ManifestCard): Card {
  return {
    type: c.type,
    slug: c.slug,
    title: c.title,
    excerpt: c.excerpt ?? '',
    author: c.author ?? '',
    authorSlug: c.authorSlug ?? '',
    date: c.date ?? '',
    dateModified: c.dateModified,
    readingTime: c.readingTime ?? '',
    ratingValue: c.ratingValue,
    verdict: c.verdict,
    noindex: c.type === 'bitcoin',
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toPost(j: any): Post {
  return {
    type: j.type,
    slug: j.slug,
    title: j.title,
    description: j.description ?? '',
    author: j.author ?? '',
    authorSlug: j.authorSlug ?? '',
    date: j.date ?? '',
    dateModified: j.dateModified,
    readingTime: j.readingTime ?? '',
    categories: j.categories ?? [],
    excerpt: j.excerpt ?? '',
    content: j.content ?? '',
    jsonLd: j.jsonLd ?? '',
    seoTitle: j.seoTitle,
    reviewJsonLd: j.reviewJsonLd,
    ogImage: j.ogImage ?? '',
    ctaUrl: j.ctaUrl,
    hideToc: j.hideToc,
    hideQuickVerdict: j.hideQuickVerdict,
    quickFactLabels: j.quickFactLabels,
    plainLayout: j.plainLayout,
    noindex: j.type === 'bitcoin',
  };
}

const liveCards: Card[] = manifest.homePages
  .flat()
  .filter((c) => liveSet.has(c.slug))
  .map(toCard);

function readPost(type: string, slug: string): Post | null {
  try {
    return toPost(readJson(path.join('posts', type, `${slug}.json`)));
  } catch {
    return null;
  }
}

/** All live posts as cards (homepage / archives). */
export async function getAllCards(): Promise<Card[]> {
  return liveCards;
}

/** All live posts in full (used where the full content is needed). */
export async function getAllPosts(): Promise<Post[]> {
  return liveCards.map((c) => readPost(c.type, c.slug)).filter((p): p is Post => p !== null);
}

export async function getPost(type: string, slug: string): Promise<Post | null> {
  if (!liveSet.has(slug)) return null;
  return readPost(type, slug);
}

export async function getAllPostSlugs(type: string): Promise<string[]> {
  return liveCards.filter((c) => c.type === type).map((c) => c.slug);
}

export async function getAuthors(): Promise<Record<string, Author>> {
  const out: Record<string, Author> = {};
  for (const a of Object.values(manifest.authors)) {
    const authorCards = liveCards.filter((c) => c.authorSlug === a.slug);
    const pages: Card[][] = [];
    for (let i = 0; i < authorCards.length; i += POSTS_PER_PAGE) {
      pages.push(authorCards.slice(i, i + POSTS_PER_PAGE));
    }
    out[a.slug] = {
      slug: a.slug,
      name: a.name,
      avatar: a.avatar ?? '',
      bio: a.bio,
      pages,
    };
  }
  return out;
}

export async function getHomePages(): Promise<Card[][]> {
  const pages: Card[][] = [];
  for (let i = 0; i < liveCards.length; i += POSTS_PER_PAGE) {
    pages.push(liveCards.slice(i, i + POSTS_PER_PAGE));
  }
  return pages;
}

export async function getCard(type: string, slug: string): Promise<Card | undefined> {
  return liveCards.find((c) => c.type === type && c.slug === slug);
}

export async function getTypePages(type: 'trading' | 'bitcoin'): Promise<Card[][]> {
  const all = liveCards.filter((c) => c.type === type);
  const pages: Card[][] = [];
  for (let i = 0; i < all.length; i += POSTS_PER_PAGE) {
    pages.push(all.slice(i, i + POSTS_PER_PAGE));
  }
  return pages;
}

export async function getTopRatedCards(count = 5): Promise<Card[]> {
  return liveCards
    .filter((c) => c.type === 'trading' && c.ratingValue)
    .sort((a, b) => {
      const byRating = Number.parseFloat(b.ratingValue!) - Number.parseFloat(a.ratingValue!);
      if (byRating !== 0) return byRating;
      return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
    })
    .slice(0, count);
}

export async function getLastUpdatedDate(): Promise<string> {
  return liveCards.reduce((latest, c) => (c.date > latest ? c.date : latest), '');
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
  const all = liveCards.filter((c) => c.type === type);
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
  const all = liveCards.filter((c) => c.type === 'trading');
  return all.slice(0, count);
}
