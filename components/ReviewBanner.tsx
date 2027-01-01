'use client';

// Isolated review-page banner for the banner size test.
//
// Display logic (consistent per visitor via localStorage):
//   - Banner A (dark assets) 50% / Banner B 50%; Banner B splits dark/light 50/50.
//   - Mobile (<768px) always gets 320x100; desktop gets 728x90 or 300x250 (50/50).
// Only the CTA button inside the image is clickable: a transparent anchor
// is positioned over the measured button area with percentage coordinates,
// so it stays aligned at any rendered width. The rest of the image is
// intentionally not clickable.

import { useEffect, useState } from 'react';

type BannerId = 'a' | 'b';
type Landing = 'dark' | 'light';
type Size = '728x90' | '300x250' | '320x100';

interface Assignment {
  banner: BannerId;
  landing: Landing;
  desktopSize: Exclude<Size, '320x100'>;
}

const STORAGE_KEY = 'atp_banner_assign_v1';

// Measured CTA button areas, percentages of each image (see implementation notes).
const HOTSPOTS: Record<string, { left: number; top: number; width: number; height: number }> = {
  'a-dark-728x90': { left: 80.5, top: 28.9, width: 17.3, height: 42.2 },
  'a-dark-300x250': { left: 6.0, top: 71.6, width: 88.0, height: 16.0 },
  'a-dark-320x100': { left: 71.2, top: 33.0, width: 25.9, height: 34.0 },
  'b-dark-728x90': { left: 76.9, top: 21.1, width: 20.7, height: 40.0 },
  'b-dark-300x250': { left: 6.3, top: 73.6, width: 87.3, height: 14.8 },
  'b-dark-320x100': { left: 60.6, top: 57.0, width: 36.2, height: 30.0 },
  'b-light-728x90': { left: 76.9, top: 21.1, width: 20.7, height: 40.0 },
  'b-light-300x250': { left: 6.3, top: 73.6, width: 87.3, height: 14.8 },
  'b-light-320x100': { left: 60.6, top: 57.0, width: 36.2, height: 30.0 },
};

const SIZES: Record<Size, { w: number; h: number }> = {
  '728x90': { w: 728, h: 90 },
  '300x250': { w: 300, h: 250 },
  '320x100': { w: 320, h: 100 },
};

function assignVisitor(): Assignment {
  const banner: BannerId = Math.random() < 0.5 ? 'a' : 'b';
  const landing: Landing = banner === 'a' ? 'dark' : Math.random() < 0.5 ? 'dark' : 'light';
  const desktopSize = Math.random() < 0.5 ? '728x90' : '300x250';
  return { banner, landing, desktopSize };
}

function loadAssignment(): Assignment {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Assignment;
      if (
        (parsed.banner === 'a' || parsed.banner === 'b') &&
        (parsed.landing === 'dark' || parsed.landing === 'light') &&
        (parsed.desktopSize === '728x90' || parsed.desktopSize === '300x250')
      ) {
        return parsed;
      }
    }
  } catch {
    /* fall through to a fresh assignment */
  }
  const fresh = assignVisitor();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    /* storage unavailable — assignment lasts this visit only */
  }
  return fresh;
}

export default function ReviewBanner({ slug }: { slug: string }) {
  const [state, setState] = useState<{ size: Size; assignment: Assignment } | null>(null);

  useEffect(() => {
    const assignment = loadAssignment();
    const size: Size =
      typeof window !== 'undefined' && window.innerWidth < 768
        ? '320x100'
        : assignment.desktopSize;
    setState({ size, assignment });
  }, []);

  // Isolated banner tracking: impression fires once when the banner
  // renders, click fires on the CTA. Both go to the site's existing GA4
  // (window.gtag is defined by the layout's beforeInteractive script).
  useEffect(() => {
    if (!state) return;
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'banner_impression', {
        banner: state.assignment.banner,
        size: state.size,
        source_page: slug,
        destination_url:
          `https://vectorai360.com/?banner=${state.assignment.banner}` +
          `&size=${state.size}&source_page=${slug}` +
          `&landing_version=${state.assignment.landing}` +
          `&v=${state.assignment.landing === 'dark' ? 'a' : 'b'}`,
      });
    }
  }, [state, slug]);

  const handleClick = () => {
    if (!state) return;
    const destination =
      `https://vectorai360.com/?banner=${state.assignment.banner}` +
      `&size=${state.size}&source_page=${slug}` +
      `&landing_version=${state.assignment.landing}` +
      `&v=${state.assignment.landing === 'dark' ? 'a' : 'b'}`;
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'banner_click', {
        banner: state.assignment.banner,
        size: state.size,
        source_page: slug,
        destination_url: destination,
      });
    }
  };

  if (!state) return null;
  const { size, assignment } = state;
  const { banner, landing } = assignment;

  // No ?src= / ?f= here on purpose: the landing keeps its usual
  // offerName untouched; banner attribution travels in the custom2 field
  // via the banner/size/source_page parameters.
  const href =
    `https://vectorai360.com/?banner=${banner}&size=${size}` +
    `&source_page=${slug}&landing_version=${landing}` +
    `&v=${landing === 'dark' ? 'a' : 'b'}`;

  const imageKey = `${banner}-${landing}-${size}`;
  const hotspot = HOTSPOTS[imageKey];
  const dims = SIZES[size];

  return (
    <div className="btt-review-banner">
      <div className={`btt-review-banner__frame btt-review-banner__frame--${size.replace('x', '')}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/banners/banner-${imageKey}.png`}
          alt="Free call with an AI trading specialist"
          width={dims.w}
          height={dims.h}
          style={{ display: 'block', width: '100%', height: 'auto' }}
        />
        <a
          href={href}
          rel="sponsored noopener noreferrer"
          target="_blank"
          aria-label="Get a free call"
          onClick={handleClick}
          style={{
            position: 'absolute',
            left: `${hotspot.left}%`,
            top: `${hotspot.top}%`,
            width: `${hotspot.width}%`,
            height: `${hotspot.height}%`,
          }}
        />
      </div>
      <p className="btt-review-banner__note">Trading involves risk.</p>
    </div>
  );
}
