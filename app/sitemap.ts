import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { getAllCards, getLastUpdatedDate } from '@/lib/data';
import { isIndexablePost } from '@/lib/indexable';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastUpdated = await getLastUpdatedDate();
  const homeLastModified = lastUpdated ? new Date(lastUpdated) : undefined;

  const entries: MetadataRoute.Sitemap = [
    { url: site.url, lastModified: homeLastModified, changeFrequency: 'daily', priority: 1 },
  ];

  // Only the allowlisted reviews + the single allowlisted article are indexed.
  for (const card of await getAllCards()) {
    if (!isIndexablePost(card.type, card.slug)) continue;
    entries.push({
      url: `${site.url}/${card.type}/${card.slug}`,
      lastModified: card.dateModified || card.date
        ? new Date(card.dateModified || card.date!)
        : undefined,
      changeFrequency: 'monthly',
      priority: card.type === 'trading' ? 0.8 : 0.6,
    });
  }

  return entries;
}
