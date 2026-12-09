import { NextResponse, type NextRequest } from 'next/server';
import removed from './content/removed-slugs.json';

// Reviews removed from the site. They return 410 Gone so search engines drop
// them, instead of a 404 or a redirect to the homepage.
const REMOVED = new Set<string>(removed as string[]);

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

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
  matcher: ['/trading/:path*', '/da/trading/:path*'],
};
