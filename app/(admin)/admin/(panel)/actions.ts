'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/lib/supabase';
import { createSupabaseServer } from '@/lib/supabase/server';
import type { PostInput } from '@/lib/admin-types';

export async function signOut() {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  redirect('/admin/login');
}

export async function upsertPost(
  input: PostInput,
  publish: boolean,
): Promise<{ ok: boolean; id?: string; error?: string }> {
  if (!input.title.trim()) return { ok: false, error: 'Title is required.' };
  if (!input.slug.trim()) return { ok: false, error: 'Slug is required.' };
  if (publish && !input.content.trim()) return { ok: false, error: 'Add some content before publishing.' };

  const status = publish ? 'published' : 'draft';
  const now = new Date().toISOString();

  // Preserve the original publish date when re-saving an existing post.
  const existing = input.id
    ? (await db.from('posts').select('date, status').eq('id', input.id).maybeSingle()).data
    : null;

  const payload = {
    type: input.type,
    slug: input.slug,
    title: input.title,
    seo_title: input.seo_title || null,
    description: input.description || null,
    excerpt: input.excerpt || null,
    content: input.content,
    author_id: input.author_id || null,
    rating_value: input.rating_value,
    verdict: input.verdict || null,
    cta_url: input.cta_url || null,
    categories: input.categories?.length ? input.categories : null,
    noindex: input.noindex,
    nofollow: input.nofollow,
    status,
    date: existing?.date ?? (status === 'published' ? now : null),
    date_modified: now,
    updated_at: now,
  };

  const result = input.id
    ? await db.from('posts').update(payload).eq('id', input.id).select('id').single()
    : await db.from('posts').insert(payload).select('id').single();

  if (result.error) {
    return { ok: false, error: result.error.message };
  }

  revalidatePath('/admin/reviews');
  revalidateTag('posts');
  if (status === 'published') revalidatePath(`/trading/${input.slug}`);

  return { ok: true, id: result.data.id };
}

export async function deletePost(id: string): Promise<{ ok: boolean; error?: string }> {
  const { error } = await db.from('posts').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/reviews');
  revalidatePath('/admin/reviews/trash');
  revalidateTag('posts');
  return { ok: true };
}

export async function trashPost(id: string): Promise<{ ok: boolean; error?: string }> {
  const { error } = await db
    .from('posts')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/reviews');
  revalidatePath('/admin/reviews/trash');
  revalidateTag('posts');
  return { ok: true };
}

export async function restorePost(id: string): Promise<{ ok: boolean; error?: string }> {
  const { error } = await db.from('posts').update({ deleted_at: null }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/reviews');
  revalidatePath('/admin/reviews/trash');
  revalidateTag('posts');
  return { ok: true };
}

export async function upsertAuthor(input: {
  id?: string;
  slug: string;
  name: string;
  avatar?: string;
  bio?: string;
}): Promise<{ ok: boolean; id?: string; error?: string }> {
  if (!input.name.trim()) return { ok: false, error: 'Name is required.' };
  if (!input.slug.trim()) return { ok: false, error: 'Slug is required.' };

  const payload = {
    slug: input.slug.trim(),
    name: input.name.trim(),
    avatar: input.avatar?.trim() || null,
    bio: input.bio?.trim() || null,
  };

  const result = input.id
    ? await db.from('authors').update(payload).eq('id', input.id).select('id').single()
    : await db.from('authors').insert(payload).select('id').single();

  if (result.error) return { ok: false, error: result.error.message };
  revalidatePath('/admin/authors');
  revalidateTag('authors');
  revalidateTag('posts');
  return { ok: true, id: result.data.id };
}

export async function deleteAuthor(id: string): Promise<{ ok: boolean; error?: string }> {
  const { error } = await db.from('authors').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin/authors');
  revalidateTag('authors');
  revalidateTag('posts');
  return { ok: true };
}
