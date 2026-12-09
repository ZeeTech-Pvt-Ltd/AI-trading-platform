'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

// The form (and react-phone-input-2) is heavy — load it only when the reader
// scrolls near it, so it never blocks the initial page load.
const LeadForm = dynamic(() => import('./LeadForm'), { ssr: false });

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
