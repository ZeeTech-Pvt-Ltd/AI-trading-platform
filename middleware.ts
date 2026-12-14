import { NextResponse, type NextRequest } from 'next/server';
import removed from './content/removed-slugs.json';

// Reviews removed from the site. They return 410 Gone so search engines drop
// them, instead of a 404 or a redirect to the homepage.
const REMOVED = new Set<string>(removed as string[]);

// Regions we don't serve (unwanted bot traffic). ISO 3166-1 alpha-2 codes.
// Add more codes here, e.g. 'RU', 'CN', to block those regions too.
const BLOCKED_COUNTRIES = new Set<string>(['SG']); // Singapore

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Block unwanted regions before they reach the app.
  const country = request.headers.get('x-vercel-ip-country');
  if (country && BLOCKED_COUNTRIES.has(country)) {
    return new NextResponse('Forbidden', {
      status: 403,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' },
    });
  }

  // Removed reviews return 410 Gone so search engines drop them.
  const gone = (() => {
    const match = path.match(/^\/(?:da\/)?trading\/([^/]+?)\/?$/);
    return !!match && REMOVED.has(match[1]);
  })();

  if (gone) {
    return new NextResponse('Gone', {
      status: 410,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' },
    });
  }

  return NextResponse.next();
}

export const config = {
  // Run on every page route (but not static assets, API or SEO files).
  matcher: ['/((?!_next/|api/|images/|favicon|icon-|apple-touch|robots|sitemap|feed).*)'],
};
