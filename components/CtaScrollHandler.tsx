'use client';

import { useEffect } from 'react';

// Every outbound CTA on the page (sidebar, quick verdict, banner/bar buttons)
// scrolls down to the lead form instead of navigating away. Kept separate from
// the (lazy-loaded) form so the behaviour works even before the form hydrates.
export default function CtaScrollHandler() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const target = e.target as Element | null;
      const anchor = target?.closest?.('a[rel*="sponsored"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const form = document.getElementById('lead-form');
      if (!form) return;
      e.preventDefault();
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
