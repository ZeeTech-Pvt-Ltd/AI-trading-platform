// Imports every post from content/posts/* (trading + bitcoin) into Supabase
// exactly as it is in the JSON — content, ratings, verdicts unchanged.
// Run: node --env-file=.env.local scripts/import-all-posts.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing env. Run: node --env-file=.env.local scripts/import-all-posts.mjs');
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

const CONTENT_DIR = path.join(process.cwd(), 'content');

// 1. Author id by slug (authors table is already seeded)
const { data: authors } = await db.from('authors').select('id, slug');
const authorIdBySlug = Object.fromEntries((authors ?? []).map((a) => [a.slug, a.id]));

// 2. Manifest cards -> rating / verdict / excerpt per (type:slug)
const manifest = JSON.parse(
  fs.readFileSync(path.join(CONTENT_DIR, 'manifest.json'), 'utf8'),
);
const cardByKey = new Map(
  manifest.homePages.flat().map((c) => [`${c.type}:${c.slug}`, c]),
);

// 3. Read every JSON post
const rows = [];
for (const [dir, type] of [
  ['posts/trading', 'trading'],
  ['posts/bitcoin', 'bitcoin'],
]) {
  const fullDir = path.join(CONTENT_DIR, dir);
  if (!fs.existsSync(fullDir)) continue;
  for (const file of fs.readdirSync(fullDir)) {
    if (!file.endsWith('.json')) continue;
    const j = JSON.parse(fs.readFileSync(path.join(fullDir, file), 'utf8'));
    const card = cardByKey.get(`${type}:${j.slug}`);
    rows.push({
      type: j.type ?? type,
      slug: j.slug,
      title: j.title,
      seo_title: j.seoTitle ?? null,
      description: j.description ?? null,
      excerpt: card?.excerpt || j.excerpt || null,
      content: j.content ?? '',
      author_id: authorIdBySlug[j.authorSlug] ?? null,
      date: j.date ?? null,
      date_modified: j.dateModified ?? null,
      reading_time: j.readingTime ?? null,
      categories: j.categories ?? [],
      rating_value: card?.ratingValue != null ? Number(card.ratingValue) : null,
      verdict: card?.verdict ?? null,
      cta_url: j.ctaUrl ?? null,
      og_image: j.ogImage ?? null,
      review_json_ld: j.reviewJsonLd ?? null,
      json_ld: j.jsonLd ?? null,
      status: 'published',
      noindex: false,
      nofollow: false,
      updated_at: new Date().toISOString(),
    });
  }
}

// 4. Upsert (idempotent — safe to re-run)
let ok = 0;
let failed = 0;
for (const row of rows) {
  const { error } = await db.from('posts').upsert(row, { onConflict: 'type,slug' });
  if (error) {
    failed++;
    console.error('❌', row.slug, '-', error.message);
  } else {
    ok++;
  }
}
console.log(`\n✅ Imported ${ok} posts, ${failed} failed (total ${rows.length})`);
