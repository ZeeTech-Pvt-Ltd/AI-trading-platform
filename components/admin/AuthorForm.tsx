'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { upsertAuthor } from '@/app/(admin)/admin/(panel)/actions';
import type { AdminAuthorFull } from '@/lib/admin-types';

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export default function AuthorForm({ initial }: { initial?: AdminAuthorFull | null }) {
  const router = useRouter();
  const [form, setForm] = useState({
    id: initial?.id,
    name: initial?.name ?? '',
    slug: initial?.slug ?? '',
    avatar: initial?.avatar ?? '',
    bio: initial?.bio ?? '',
  });
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const onNameChange = (name: string) => {
    setForm((f) => ({ ...f, name }));
    if (!slugTouched) setForm((f) => ({ ...f, slug: slugify(name) }));
  };

  async function save() {
    setSaving(true);
    setError('');
    const res = await upsertAuthor({
      ...form,
      slug: form.slug.trim() || slugify(form.name),
    });
    if (!res.ok) {
      setError(res.error ?? 'Something went wrong.');
      setSaving(false);
      return;
    }
    router.push('/admin/authors');
    router.refresh();
  }

  return (
    <div>
      <div className="editor-topbar">
        <div className="left">
          <Link className="a-btn a-btn-ghost" href="/admin/authors">
            ← Back
          </Link>
        </div>
        <div className="actions">
          <button type="button" className="a-btn a-btn-primary" disabled={saving} onClick={save}>
            {saving ? 'Saving…' : 'Save author'}
          </button>
        </div>
      </div>

      {error && <div className="login-err">{error}</div>}

      <div className="editor-card" style={{ maxWidth: 640 }}>
        <div className="a-field">
          <label>Name</label>
          <input
            className="a-input"
            value={form.name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Author name"
          />
        </div>
        <div className="a-field">
          <label>Slug (URL)</label>
          <input
            className="a-input"
            value={form.slug}
            onChange={(e) => {
              setSlugTouched(true);
              setForm((f) => ({ ...f, slug: slugify(e.target.value) }));
            }}
            placeholder="auto-from-name"
          />
        </div>
        <div className="a-field">
          <label>Avatar URL</label>
          <input
            className="a-input"
            value={form.avatar}
            onChange={(e) => setForm((f) => ({ ...f, avatar: e.target.value }))}
            placeholder="https://…"
          />
        </div>
        <div className="a-field">
          <label>Bio</label>
          <textarea
            className="a-textarea"
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            placeholder="Short author bio"
          />
        </div>
      </div>
    </div>
  );
}
