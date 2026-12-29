import type { Post } from '@/lib/data';
import { getRelatedCards, getReviewsForArticle, getCard, getTopRatedCards } from '@/lib/data';
import { brandName, ratingVerdict } from '@/lib/format';
import { enrichJsonLd } from '@/lib/schema';
import { site } from '@/lib/site';
import { buildToc } from '@/lib/toc';
import Byline from './Byline';
import Breadcrumbs from './Breadcrumbs';
import JsonLd from './JsonLd';
import CtaScrollHandler from './CtaScrollHandler';
import LeadFormLazy from './LeadFormLazy';
import PostCard from './PostCard';
import leadFormSlugs from '../content/lead-form-slugs.json';
import ReviewCtaBar from './ReviewCtaBar';
import ReviewPopup from './ReviewPopup';
import ReviewBanner from './ReviewBanner';

// The 10 review pages selected for the banner size test.
const BANNER_SLUGS = new Set([
  'zephgain-review',
  'vertex-quantitative-review',
  'beyond-tomorrow-review',
  'true-invest-review',
  'aiexk-review',
  'etoro-review',
  'talverio-zunpaxi-review',
  'pro-trader-ai-review',
  'meer-dividbrook-review',
  'carlos-capital-review',
]);
import TableOfContents from './TableOfContents';
import TopRatedWidget from './TopRatedWidget';

// Reviews whose CTA buttons open the offer directly instead of scrolling to the lead form.
const DIRECT_CTA_SLUGS = new Set(['pro-trader-ai-review', 'talverio-zunpaxi-review']);

// Reviews with a "scam/avoid" verdict have no affiliate offer: the sidebar CTA
// points to the reviews index instead of an external sign-up.
const NO_AFFILIATE_SLUGS = new Set(['quantum-ai-review']);

async function ReviewSidebar({ post }: { post: Post }) {
  const card = await getCard(post.type, post.slug);
  const name = brandName(post.title);
  const verdict = ratingVerdict(card?.ratingValue, card?.verdict);
  const noAffiliate = NO_AFFILIATE_SLUGS.has(post.slug);
  const affiliate = noAffiliate
    ? '#lead-form'
    : post.ctaUrl || `https://vectorai360.com/?f=${post.slug.replace(/-review$/, '')}&subid=BIT&src=ATP`;

  return (
    <aside className="btt-article__sidebar">
      <div className="btt-side-card">
        {card?.ratingValue ? (
          <>
            <span className="btt-side-card__label">Our score</span>
            <span className="btt-side-card__score">{card.ratingValue}<span>/5</span></span>
            <span className={`btt-h-badge btt-h-badge--${verdict.tone}`}>
              <span className="btt-h-badge__dot" aria-hidden="true" />
              {verdict.label}
            </span>
          </>
        ) : null}
        <a
          className="btt-h-btn btt-h-btn--primary btt-side-card__cta"
          href={affiliate}
          rel={noAffiliate ? undefined : 'sponsored nofollow noopener noreferrer'}
          target={noAffiliate ? undefined : '_blank'}
        >
          {noAffiliate ? 'Compare Platforms →' : 'Learn More →'}
        </a>
        <dl className="btt-side-card__facts">
          <div>
            <dt>Reviewed by</dt>
            <dd>{post.author}</dd>
          </div>
          <div>
            <dt>Reading time</dt>
            <dd>{post.readingTime}</dd>
          </div>
        </dl>
      </div>

      <TopRatedWidget cards={await getTopRatedCards(5)} excludeSlug={post.slug} />
    </aside>
  );
}

export default async function ArticlePage({ post, locale = 'en' }: { post: Post; locale?: 'en' | 'da' }) {
  const classes = ['btt-article', 'hentry', ...post.categories.map((c) => `category-${c}`)].join(
    ' ',
  );

  const isTrading = post.type === 'trading';
  const kicker = isTrading ? 'Platform Review' : 'Bitcoin Article';
  const section = isTrading ? 'Reviews' : 'Articles';
  const sectionHref = isTrading ? '/reviews' : '/articles';
  const { items: tocItems, html } = buildToc(post.content);

  const card = isTrading ? await getCard(post.type, post.slug) : undefined;
  const name = isTrading ? brandName(post.title) : '';
  const verdict = ratingVerdict(card?.ratingValue, card?.verdict);
  const noAffiliate = NO_AFFILIATE_SLUGS.has(post.slug);
  const affiliate = isTrading
    ? noAffiliate
      ? '#lead-form'
      : post.ctaUrl || `https://vectorai360.com/?f=${post.slug.replace(/-review$/, '')}&subid=BIT&src=ATP`
    : '';
  const relatedCards = isTrading ? await getRelatedCards('trading', post.slug, 6) : [];
  const articleReviews = !isTrading ? await getReviewsForArticle(post.slug, 3) : [];

  const main = (
    <div className="btt-article__main">
      <Breadcrumbs section={section} sectionHref={sectionHref} title={post.title} />

      <header className="btt-article__header">
        <p className="btt-article__kicker">{kicker}</p>
        <h1 className="btt-article__title">{post.title}</h1>
        <Byline
          author={post.author}
          authorSlug={post.authorSlug}
          date={post.date}
          readingTime={post.readingTime}
        />
      </header>

      {post.excerpt ? (
        <div className="btt-excerpt" dangerouslySetInnerHTML={{ __html: post.excerpt }} />
      ) : null}

      {post.hideToc ? null : (
        <TableOfContents items={tocItems} label={isTrading ? 'In this review' : 'In this article'} />
      )}

      <div
        className={`btt-article__content lucky-entry-content${post.plainLayout ? ' bd-plain' : ''}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {isTrading && BANNER_SLUGS.has(post.slug) ? (
        <ReviewBanner slug={post.slug} />
      ) : null}

      {isTrading && leadFormSlugs.includes(post.slug) ? (
        <>
          {DIRECT_CTA_SLUGS.has(post.slug) ? null : <CtaScrollHandler />}
          <LeadFormLazy postSlug={post.slug} />
        </>
      ) : null}

      {!isTrading ? (
        <section className="btt-article-crosslink" aria-label="AI trading platform reviews">
          <h2 className="btt-article-crosslink__title">Looking to trade instead?</h2>
          <p className="btt-article-crosslink__desc">
            We also review AI-powered trading platforms. Here are a few worth a look.
          </p>
          <div className="btt-stream__grid">
            {articleReviews.map((c) => (
              <PostCard key={`${c.type}/${c.slug}`} card={c} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );

  return (
    <main id="primary" className="lucky-site-main btt-single">
      <article className={classes}>
        <div className="btt-article__inner">
          {isTrading ? (
            <div className="btt-article__layout">
              {main}
              <ReviewSidebar post={post} />
            </div>
          ) : (
            main
          )}
        </div>
      </article>
      {isTrading ? (
        <>
          <ReviewCtaBar slug={post.slug} name={name} href={affiliate} score={card?.ratingValue} />
          <ReviewPopup slug={post.slug} name={name} href={affiliate} />
        </>
      ) : null}
      {post.type === 'trading' ? (
        <section className="btt-related" aria-label="More platform reviews">
          <div className="btt-related__inner">
            <h2 className="btt-related__title">More Platform Reviews</h2>
            <div className="btt-stream__grid btt-stream__grid--3">
              {relatedCards.map((c) => (
                <PostCard key={`${c.type}/${c.slug}`} card={c} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
      {post.jsonLd ? (
        <JsonLd data={enrichJsonLd(post.jsonLd, post.dateModified ?? post.date, `${site.url}/${post.type}/${post.slug}/opengraph-image`)} />
      ) : null}
      {post.reviewJsonLd ? (
        <JsonLd data={enrichJsonLd(post.reviewJsonLd, post.dateModified ?? post.date)} />
      ) : null}
    </main>
  );
}
