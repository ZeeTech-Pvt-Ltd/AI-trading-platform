import type { Post } from '@/lib/data';
import { getRelatedCards, getReviewsForArticle, getCard, getTopRatedCards } from '@/lib/data';
import { headers } from 'next/headers';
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
import { quickFacts } from '@/lib/quickFacts';
import TableOfContents from './TableOfContents';
import TopRatedWidget from './TopRatedWidget';

// Reviews whose CTA buttons open the offer directly instead of scrolling to the lead form.
const DIRECT_CTA_SLUGS = new Set(['pro-trader-ai-review']);

async function ReviewSidebar({ post }: { post: Post }) {
  const card = await getCard(post.type, post.slug);
  const name = brandName(post.title);
  const verdict = ratingVerdict(card?.ratingValue, card?.verdict);
  const affiliate =
    post.ctaUrl || `https://vectorai360.com/?f=${post.slug.replace(/-review$/, '')}&subid=BIT&src=ATP`;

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
          rel="sponsored nofollow noopener noreferrer"
          target="_blank"
        >
          Learn More →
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

  // Visitor's country from the edge (Vercel sets x-vercel-ip-country), so the
  // lead form can pre-select the matching calling code.
  const ipCountry = (await headers()).get('x-vercel-ip-country') ?? undefined;

  const card = isTrading ? await getCard(post.type, post.slug) : undefined;
  const name = isTrading ? brandName(post.title) : '';
  const verdict = ratingVerdict(card?.ratingValue, card?.verdict);
  const facts = isTrading
    ? quickFacts(post.content).filter((f) => !post.quickFactLabels || post.quickFactLabels.includes(f.label))
    : [];
  const affiliate = isTrading
    ? post.ctaUrl || `https://vectorai360.com/?f=${post.slug.replace(/-review$/, '')}&subid=BIT&src=ATP`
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

      {isTrading && card?.ratingValue && !post.hideQuickVerdict ? (
        <div className="btt-article__quickverdict">
          <div className="btt-article__quickverdict__score">
            <span className="btt-article__quickverdict__number">{card.ratingValue}</span>
            <span className="btt-article__quickverdict__max">/5</span>
          </div>
          <div className="btt-article__quickverdict__meta">
            <span className={`btt-h-badge btt-h-badge--${verdict.tone}`}>
              <span className="btt-h-badge__dot" aria-hidden="true" />
              {verdict.label}
            </span>
            <span className="btt-article__quickverdict__criteria">
              Rated on ease of use, features, value &amp; support
            </span>
          </div>
          <a
            className="btt-article__quickverdict__cta"
            href={affiliate}
            rel="sponsored nofollow noopener noreferrer"
            target="_blank"
          >
            Open an account →
          </a>
          {facts.length ? (
            <ul className={`btt-article__quickfacts${post.quickFactLabels ? ' btt-article__quickfacts--inline' : ''}`}>
              {facts.map((f) => (
                <li key={f.label}>
                  <span>{f.label}</span>
                  {f.value}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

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

      {isTrading && leadFormSlugs.includes(post.slug) ? (
        <>
          {DIRECT_CTA_SLUGS.has(post.slug) ? null : <CtaScrollHandler />}
          <LeadFormLazy postSlug={post.slug} defaultCountry={ipCountry} />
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
