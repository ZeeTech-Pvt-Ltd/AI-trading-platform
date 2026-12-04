'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import HtmlEditor from './HtmlEditor';
import { upsertPost } from '@/app/(admin)/admin/(panel)/actions';
import type { AdminAuthor, AdminPostFull, PostInput } from '@/lib/admin-types';

const RATINGS = Array.from({ length: 31 }, (_, i) => ((20 + i) / 10).toFixed(1));
const VERDICTS = ['Recommended', 'Solid Option', 'Worth Considering', 'Worth Testing', 'Worth a Small Test', 'Not Recommended'];

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export default function ReviewEditorForm({
  initial,
  authors,
}: {
  initial?: AdminPostFull | null;
  authors: AdminAuthor[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<PostInput>({
    id: initial?.id,
    type: initial?.type ?? 'trading',
    slug: initial?.slug ?? '',
    title: initial?.title ?? '',
    seo_title: initial?.seo_title ?? '',
    description: initial?.description ?? '',
    excerpt: initial?.excerpt ?? '',
    content: initial?.content ?? '',
    author_id: initial?.author_id ?? null,
    rating_value: initial?.rating_value ?? null,
    verdict: initial?.verdict ?? '',
    cta_url: initial?.cta_url ?? '',
    categories: initial?.categories ?? [],
    noindex: initial?.noindex ?? false,
    nofollow: initial?.nofollow ?? false,
  });
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [saving, setSaving] = useState<'draft' | 'published' | null>(null);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);

  // Keep the editor's initial value stable so TinyMCE never resets the cursor
  // on every keystroke (it calls setContent() when initialValue changes).
  const initialContentRef = useRef(initial?.content ?? '');

  const set = (patch: Partial<PostInput>) => setForm((f) => ({ ...f, ...patch }));

  const onTitleChange = (title: string) => {
    set({ title });
    if (!slugTouched) set({ slug: slugify(title) });
  };

  async function save(publish: boolean) {
    setSaving(publish ? 'published' : 'draft');
    setError('');
    const payload: PostInput = { ...form, slug: form.slug.trim() || slugify(form.title) };
    const result = await upsertPost(payload, publish);
    setSaving(null);
    if (!result.ok) {
      setError(result.error ?? 'Something went wrong.');
      return;
    }
    if (result.id && !form.id) {
      // New post only — navigate to its edit page so the id/slug are reflected.
      router.push(`/admin/reviews/${result.id}`);
    } else {
      // Existing post — stay on the page and just refresh server data.
      router.refresh();
    }
  }

  return (
    <div>
      <div className="editor-topbar">
        <div className="left">
          <Link className="a-btn a-btn-ghost" href="/admin/reviews">← Back</Link>
          {initial ? (
            <span className={`status-pill status-${initial.status}`}>{initial.status}</span>
          ) : (
            <span className="status-pill status-draft">new</span>
          )}
        </div>
        <div className="actions">
          <button type="button" className="a-btn" onClick={() => setPreview(true)}>
            Preview
          </button>
          <button
            type="button"
            className="a-btn"
            disabled={saving !== null}
            onClick={() => save(false)}
          >
            {saving === 'draft' ? 'Saving…' : 'Save draft'}
          </button>
          <button
            type="button"
            className="a-btn a-btn-green"
            disabled={saving !== null}
            onClick={() => save(true)}
          >
            {saving === 'published' ? 'Publishing…' : 'Publish'}
          </button>
        </div>
      </div>

      {error && <div className="login-err">{error}</div>}

      <div className="editor-grid">
        {/* Main column */}
        <div className="editor-col">
          <div className="editor-card">
            <h3>Review title</h3>
            <input
              className="title-input"
              value={form.title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Review title"
            />
          </div>

          <div className="editor-card">
            <h3>Content</h3>
            <HtmlEditor
              initialHtml={initialContentRef.current}
              onChange={(html) => set({ content: html })}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div className="editor-col">
          <div className="editor-card">
            <h3>SEO</h3>
            <div className="a-field">
              <label>Slug (URL)</label>
              <input
                className="a-input"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set({ slug: slugify(e.target.value) });
                }}
                placeholder="auto-from-title"
              />
              <span className="a-hint">/trading/&lt;slug&gt;</span>
            </div>
            <div className="a-field">
              <label>Meta title</label>
              <input
                className="a-input"
                value={form.seo_title}
                onChange={(e) => set({ seo_title: e.target.value })}
                placeholder="Shorter browser title (optional)"
              />
              <span className={`a-charcount${form.seo_title.length > 60 ? ' over' : ''}`}>
                {form.seo_title.length} / 60
              </span>
            </div>
            <div className="a-field">
              <label>Meta description</label>
              <textarea
                className="a-textarea"
                value={form.description}
                onChange={(e) => set({ description: e.target.value })}
                placeholder="Keyword-first summary for search results"
              />
              <span className={`a-charcount${form.description.length > 160 ? ' over' : ''}`}>
                {form.description.length} chars
              </span>
            </div>
            <div className="a-field">
              <label>Card excerpt</label>
              <textarea
                className="a-textarea"
                value={form.excerpt}
                onChange={(e) => set({ excerpt: e.target.value })}
                placeholder="Short teaser shown on cards"
              />
            </div>
          </div>

          <div className="editor-card">
            <h3>Review details</h3>
            <div className="a-field">
              <label>Rating</label>
              <select
                className="a-select"
                value={form.rating_value ?? ''}
                onChange={(e) =>
                  set({ rating_value: e.target.value === '' ? null : Number(e.target.value) })
                }
              >
                <option value="">— none —</option>
                {RATINGS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="a-field">
              <label>Verdict</label>
              <select
                className="a-select"
                value={form.verdict}
                onChange={(e) => set({ verdict: e.target.value })}
              >
                <option value="">— none —</option>
                {VERDICTS.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
            <div className="a-field">
              <label>Author</label>
              <select
                className="a-select"
                value={form.author_id ?? ''}
                onChange={(e) => set({ author_id: e.target.value || null })}
              >
                <option value="">— none —</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
            <div className="a-field">
              <label>CTA / affiliate URL</label>
              <input
                className="a-input"
                value={form.cta_url}
                onChange={(e) => set({ cta_url: e.target.value })}
                placeholder="https://…"
              />
            </div>
          </div>

          <div className="editor-card">
            <h3>Categories</h3>
            <div className="a-field">
              <input
                className="a-input"
                value={form.categories.join(', ')}
                onChange={(e) =>
                  set({ categories: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })
                }
                placeholder="trading, ai, …"
              />
              <span className="a-hint">Comma-separated</span>
            </div>
          </div>

          <div className="editor-card">
            <h3>Indexing</h3>
            <label className="a-check">
              <input
                type="checkbox"
                checked={form.noindex}
                onChange={(e) => set({ noindex: e.target.checked })}
              />
              No-index (hide from search engines)
            </label>
            <label className="a-check">
              <input
                type="checkbox"
                checked={form.nofollow}
                onChange={(e) => set({ nofollow: e.target.checked })}
              />
              No-follow (don't follow links on this page)
            </label>
          </div>
        </div>
      </div>

      {preview && (
        <div className="preview-overlay" onClick={() => setPreview(false)}>
          <div className="preview-card" onClick={(e) => e.stopPropagation()}>
            <div className="p-close">
              <button type="button" onClick={() => setPreview(false)}>Close preview</button>
            </div>
            <div className="p-meta">
              {form.rating_value ? `${form.rating_value} / 5 · ` : ''}
              {form.verdict || 'No verdict'} · {form.author_id ? 'Author selected' : 'No author'}
            </div>
            <h1>{form.title || 'Untitled review'}</h1>
            <div className="p-body" dangerouslySetInnerHTML={{ __html: form.content }} />
          </div>
        </div>
      )}
    </div>
  );
}
