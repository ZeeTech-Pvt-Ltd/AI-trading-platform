import { db } from './supabase';
import type { AdminAuthor, AdminAuthorFull, AdminPostFull, AdminPostRow } from './admin-types';

// Server-only data helpers for the admin panel. All queries go through the
// service_role client, which bypasses Row Level Security (safe here because
// these are only called from server components / server actions).

export async function listAuthors(): Promise<AdminAuthor[]> {
  const { data } = await db
    .from('authors')
    .select('id, slug, name')
    .order('name', { ascending: true });
  return (data ?? []) as AdminAuthor[];
}

export interface AdminPostListResult {
  posts: AdminPostRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export async function listAdminPosts(
  params: {
    search?: string;
    sort?: string;
    dir?: 'asc' | 'desc';
    page?: number;
    pageSize?: number;
    trashed?: boolean;
    type?: 'trading' | 'bitcoin';
  } = {},
): Promise<AdminPostListResult> {
  const search = (params.search ?? '').trim();
  const dir = params.dir === 'asc' ? 'asc' : 'desc';
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.max(1, params.pageSize ?? 20);

  const sortCols: Record<string, string> = {
    title: 'title',
    status: 'status',
    rating: 'rating_value',
    updated: 'updated_at',
  };
  const sortCol = sortCols[params.sort ?? ''] ?? 'updated_at';

  const base = db
    .from('posts')
    .select(
      'id, type, slug, title, status, rating_value, verdict, date, updated_at, deleted_at, noindex, nofollow, authors(name)',
      { count: 'exact' },
    );

  let filtered = params.trashed ? base.not('deleted_at', 'is', null) : base.is('deleted_at', null);
  if (params.type) filtered = filtered.eq('type', params.type);
  if (search) filtered = filtered.ilike('title', `%${search}%`);

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, count, error } = await filtered
    .order(sortCol, { ascending: dir === 'asc' })
    .range(from, to);

  if (error) throw error;

  const total = count ?? 0;
  return {
    posts: (data ?? []) as unknown as AdminPostRow[],
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAdminPost(id: string): Promise<AdminPostFull | null> {
  const { data } = await db.from('posts').select('*').eq('id', id).single();
  return (data as AdminPostFull | null) ?? null;
}

export async function listAuthorsAdmin(): Promise<AdminAuthorFull[]> {
  const { data } = await db
    .from('authors')
    .select('id, slug, name, avatar, bio, posts(count)')
    .order('name', { ascending: true });
  return (data ?? []) as unknown as AdminAuthorFull[];
}

export async function getAuthor(id: string): Promise<AdminAuthorFull | null> {
  const { data } = await db.from('authors').select('*').eq('id', id).single();
  return (data as AdminAuthorFull | null) ?? null;
}
