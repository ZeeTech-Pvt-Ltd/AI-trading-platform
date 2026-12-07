import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { getAllCards, getLastUpdatedDate } from '@/lib/data';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastUpdated = await getLastUpdatedDate();
  const homeLastModified = lastUpdated ? new Date(lastUpdated) : undefined;

  const entries: MetadataRoute.Sitemap = [
    { url: site.url, lastModified: homeLastModified, changeFrequency: 'daily', priority: 1 },
  ];

  // Only posts whose `noindex` is false are indexed.
  for (const card of await getAllCards()) {
    if (card.noindex) continue;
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
