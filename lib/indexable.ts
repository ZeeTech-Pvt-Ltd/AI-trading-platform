// Central allowlist of the only pages this site wants indexed.
// Everything else (all other reviews, articles, compare pages, author/listing
// pages) is noindex.

export const INDEXABLE_TRADING_SLUGS = new Set([
  'dogkernel-review',
  'oraclhashtrx-review',
  'zenvaultex-review',
  'finarvex-review',
  'lavandbit-review',
  'carlos-capital-review',
  'btc-kzvlax-review',
  'kestrel-spartix-review',
  'zevrio-capture-review',
  'wencoin-stx-review',
  'pure-creditholm-review',
  'dawn-vermogrove-review',
  'ascend-stocks-trading-review',
  'swing-trading-lab-review',
]);

export const INDEXABLE_BITCOIN_SLUGS = new Set([
  'whats-new-in-bitcoin-core-v0-15-part-5-6a9cfa85821f',
]);

export function isIndexablePost(type: string, slug: string): boolean {
  if (type === 'trading') return INDEXABLE_TRADING_SLUGS.has(slug);
  if (type === 'bitcoin') return INDEXABLE_BITCOIN_SLUGS.has(slug);
  return false;
}

export const INDEX = { index: true, follow: true } as const;
export const NOINDEX = { index: false, follow: true } as const;
