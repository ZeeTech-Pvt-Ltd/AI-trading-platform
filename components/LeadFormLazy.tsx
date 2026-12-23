'use client';

import { useEffect, useRef, useState } from 'react';
import LeadForm from './LeadForm';

// The lead form loads only when the reader scrolls near it, so it never
// blocks the initial page load. It's a lightweight plain-HTML form, so we
// import it directly instead of via next/dynamic (whose ssr:false Suspense
// boundary was streaming the page <head> metadata into the <body>).
export default function LeadFormLazy({
  postSlug,
  defaultCountry,
}: {
  postSlug: string;
  defaultCountry?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (load || !ref.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setLoad(true);
          obs.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [load]);

  return (
    <div id="lead-form" ref={ref}>
      {load ? <LeadForm postSlug={postSlug} defaultCountry={defaultCountry} /> : null}
    </div>
  );
}
