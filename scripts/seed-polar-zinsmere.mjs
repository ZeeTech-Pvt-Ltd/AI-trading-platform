// Seeds the 5 authors + the Polar Zinsmere review (as a DRAFT, no rating)
// into Supabase so the admin panel can be tested end-to-end.
// Run: node --env-file=.env.local scripts/seed-polar-zinsmere.mjs
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing env. Run: node --env-file=.env.local scripts/seed-polar-zinsmere.mjs');
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

const authors = [
  { slug: 'danielcarter', name: 'Daniel Carter' },
  { slug: 'jameswhitmore', name: 'James Whitmore' },
  { slug: 'oliviabennett', name: 'Olivia Bennett' },
  { slug: 'michaelbrooks', name: 'Michael Brooks' },
  { slug: 'sophiareynolds', name: 'Sophia Reynolds' },
];

for (const a of authors) {
  const { error } = await db.from('authors').upsert(a, { onConflict: 'slug' });
  if (error) console.error('author upsert failed:', a.slug, error.message);
}
console.log('✅ Authors upserted:', authors.length);

const { data: authorRow } = await db
  .from('authors')
  .select('id')
  .eq('slug', 'oliviabennett')
  .single();

const content = `
<p>Polar Zinsmere describes itself as an "AI trading platform for Australian investors". It says its software scans markets and places trades automatically, using rules set by the user. The site is aimed at AUD users.</p>
<p><strong>Status:</strong> this is an unpublished draft. We could not verify who operates the platform, and a regulator alert for a similar name needs manual confirmation.</p>

<h2>At a glance</h2>
<table><thead><tr><th>Item</th><th>What the platform states</th><th>Verified?</th></tr></thead><tbody>
<tr><td>Operator (legal entity)</td><td>Not stated on the site</td><td>No</td></tr>
<tr><td>Licence (AFSL) / regulator</td><td>None stated</td><td>No</td></tr>
<tr><td>Minimum deposit</td><td>AU$250</td><td>No (site claim)</td></tr>
<tr><td>Fees</td><td>"No registration fees", "no subscription"</td><td>No (site claim)</td></tr>
<tr><td>Withdrawals</td><td>"Most requests processed within 1 business day"</td><td>No (site claim)</td></tr>
<tr><td>Markets</td><td>Crypto, stocks and ETFs, forex</td><td>No (site claim)</td></tr>
<tr><td>Support</td><td>24/7</td><td>No (site claim)</td></tr>
</tbody></table>

<h2>How it works</h2>
<p>According to the site, the user creates an account, sets goals and a risk level, funds the account, and the AI trades on the user's behalf.</p>

<h2>Warning signals</h2>
<ol>
<li><strong>Regulator alert found.</strong> An IOSCO I-SCAN search returned an entry titled "Polar Zinsmere (amberwoodroutek.com)" describing an ASIC alert about an unregistered entity. The page could not be opened directly, so this has not been confirmed.</li>
<li><strong>No licence or entity shown.</strong> The site does not name a licensed Australian entity or an AFSL number.</li>
<li><strong>Promises of ease and returns.</strong> The site uses "AI does the trading" and "Transparent performance". No audited track record was found.</li>
<li><strong>Self-published review.</strong> The site hosts its own review that calls the platform "legitimate".</li>
<li><strong>Unverified social proof.</strong> "Join Australians using the platform" with no named users or sources.</li>
</ol>

<h2>Is Polar Zinsmere legit or a scam?</h2>
<p>We cannot answer this yet. The site shows no licence, and a regulator alert was reported for a similar name. Until the ASIC Financial Services Register and the alerts lists are checked, we cannot say whether the platform is legitimate.</p>

<h2>Benefits (as the platform states them)</h2>
<ul>
<li>Automated trading with no chart-watching (site claim)</li>
<li>Live dashboard (site claim)</li>
<li>Risk controls and stop-loss rules (site claim)</li>
</ul>

<h2>Limitations and risks</h2>
<ul>
<li>The site itself says capital is at risk and profits are not guaranteed.</li>
<li>Automated tools can lose money, and the site's risk disclosure lists outages, price feed errors and payment delays.</li>
<li>Crypto and forex carry high price swings.</li>
</ul>

<h2>Frequently asked questions</h2>
<h3>Is Polar Zinsmere licensed by ASIC?</h3>
<p>The site does not show a licence. Check the ASIC Financial Services Register before doing anything.</p>
<h3>What is the minimum deposit for Polar Zinsmere?</h3>
<p>The site states AU$250.</p>
<h3>How do I withdraw money from Polar Zinsmere?</h3>
<p>The site says most withdrawals are processed within 1 business day and requires a two-factor code.</p>
<h3>How do I check if an AI trading platform is licensed in Australia?</h3>
<p>Search the ASIC Financial Services Register for the firm name and AFSL number, and check the ASIC MoneySmart alerts list. Do not send money to a firm you cannot find.</p>
`;

const post = {
  type: 'trading',
  slug: 'polar-zinsmere-review',
  title: 'Polar Zinsmere Review 2026: Is It Safe?',
  seo_title: 'Polar Zinsmere Review 2026: Is It Safe?',
  description: '',
  excerpt:
    'Polar Zinsmere calls itself an AI trading platform for Australian investors. We found no licence or operator name on its site, and a regulator alert needs confirmation before any verdict.',
  content,
  author_id: authorRow?.id ?? null,
  date: null,
  reading_time: '7 min read',
  categories: ['trading'],
  rating_value: null,
  verdict: null,
  cta_url: null,
  status: 'draft',
  noindex: false,
  nofollow: false,
  updated_at: new Date().toISOString(),
};

const { data, error } = await db.from('posts').upsert(post, { onConflict: 'type,slug' }).select('id, slug, title, status').single();
if (error) {
  console.error('❌ post upsert failed:', error.message);
} else {
  console.log('✅ Post seeded:', data);
}
