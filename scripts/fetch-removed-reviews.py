#!/usr/bin/env python3
"""Fetch the 9 removed-but-still-live reviews from ai-trading-platform.com and
import them into Supabase as-is (content/rating/verdict unchanged)."""
import json
import re
import html as html_mod
import urllib.request

SLUGS = [
    'dogkernel-review',
    'oraclhashtrx-review',
    'finarvex-review',
    'btc-kzvlax-review',
    'kestrel-spartix-review',
    'wencoin-stx-review',
    'dawn-vermogrove-review',
    'ascend-stocks-trading-review',
    'swing-trading-lab-review',
]

SUPA = 'https://ahpdptpqccoiazeembsg.supabase.co'
KEY = open('.env.local').read().split('SUPABASE_SERVICE_ROLE_KEY=')[1].split('\n')[0].strip()
HEAD = {'apikey': KEY, 'Authorization': f'Bearer {KEY}'}


def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible)'})
    return urllib.request.urlopen(req, timeout=40).read().decode('utf-8')


def extract_balanced_div(h, start):
    depth = 0
    i = start
    while i < len(h):
        if h[i:i+4] == '<div':
            depth += 1
            i += 4
        elif h[i:i+6] == '</div>':
            depth -= 1
            if depth == 0:
                return h[start:i+6]
            i += 6
        else:
            i += 1
    return None


# author slug -> id from the DB
authors_req = urllib.request.Request(f'{SUPA}/rest/v1/authors?select=id,slug', headers=HEAD)
authors = {a['slug']: a['id'] for a in json.load(urllib.request.urlopen(authors_req))}

for slug in SLUGS:
    url = f'https://ai-trading-platform.com/trading/{slug}'
    h = get(url)

    title = html_mod.unescape(re.search(r'<title>([^<]*)</title>', h).group(1))
    desc_m = re.search(r'<meta name="description" content="([^"]*)"', h)
    description = html_mod.unescape(desc_m.group(1)) if desc_m else ''

    json_ld = review_json_ld = date = date_modified = rating = None
    for ld in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, re.DOTALL):
        try:
            obj = json.loads(ld)
            for node in obj.get('@graph', [obj]):
                t = node.get('@type')
                if t == 'Article':
                    json_ld = ld.strip()
                    date = node.get('datePublished')
                    date_modified = node.get('dateModified')
                elif t == 'Review':
                    review_json_ld = ld.strip()
                    rating = node.get('reviewRating', {}).get('ratingValue')
        except Exception:
            pass

    author_m = re.search(r'rel="author" href="/author/([a-z]+)"', h)
    author_slug = author_m.group(1) if author_m else None

    verdict_m = re.search(r'btt-h-badge__dot[^>]*>\s*</span>\s*([A-Za-z ]+)</span>', h)
    verdict = verdict_m.group(1).strip() if verdict_m else None

    rt_m = re.search(r'(\d+) min read', h)
    reading_time = rt_m.group(0) if rt_m else None

    cta_url = None
    lm = re.search(r'Learn More[^<]*</a>', h)
    if lm:
        seg = h[max(0, lm.start()-300):lm.start()+50]
        href_m = re.search(r'href="([^"]+)"', seg)
        if href_m:
            cta_url = html_mod.unescape(href_m.group(1))

    cidx = h.find('<div class="bd-review">')
    content = extract_balanced_div(h, cidx) if cidx >= 0 else ''

    row = {
        'type': 'trading',
        'slug': slug,
        'title': title,
        'seo_title': None,
        'description': description,
        'excerpt': description,  # fallback: meta description as the card excerpt
        'content': content,
        'author_id': authors.get(author_slug),
        'date': date,
        'date_modified': date_modified,
        'reading_time': reading_time,
        'categories': ['trading'],
        'rating_value': float(rating) if rating else None,
        'verdict': verdict,
        'cta_url': cta_url,
        'og_image': None,
        'review_json_ld': review_json_ld,
        'json_ld': json_ld,
        'status': 'published',
        'noindex': False,
        'nofollow': False,
        'updated_at': '2026-12-03T00:00:00+00:00',
    }

    req = urllib.request.Request(
        f'{SUPA}/rest/v1/posts?on_conflict=type,slug',
        data=json.dumps(row).encode('utf-8'),
        headers={**HEAD, 'Content-Type': 'application/json',
                 'Prefer': 'resolution=merge-duplicates,return=minimal'},
        method='POST',
    )
    try:
        urllib.request.urlopen(req, timeout=40)
        print(f'✅ {slug} — rating={rating} verdict={verdict} author={author_slug} content={len(content)}b')
    except Exception as e:
        print(f'❌ {slug} — {e}')

print('\nDone.')
