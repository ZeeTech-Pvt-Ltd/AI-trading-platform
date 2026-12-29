// Review page banner: the image is decorative, and only the Free Call
// button area inside it is clickable (hotspot overlay, percentage based
// so it stays aligned at any rendered width).
export default function ReviewBanner({ slug, size = '728x90' }: { slug: string; size?: string }) {
  const bannerHref = `https://vectorai360.com/?src=B728&banner=a&page=${slug}&size=${size}`;

  return (
    <div className="btt-review-banner">
      <div className="btt-review-banner__frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/banners/banner-728x90.png"
          alt="Free call with a trading specialist"
          width={728}
          height={90}
          style={{ display: 'block', width: '100%', maxWidth: '728px', height: 'auto' }}
        />
        {/* Hotspot: only this area is clickable. Percentages of the image:
            button spans x 586..711 of 728 and y 25..64 of 90. */}
        <a
          href={bannerHref}
          rel="sponsored noopener noreferrer"
          target="_blank"
          aria-label="Get a free call"
          style={{
            position: 'absolute',
            left: '78%',
            top: '24%',
            width: '22%',
            height: '50%',
          }}
        />
      </div>
      <p className="btt-review-banner__note">Trading involves risk.</p>
    </div>
  );
}
