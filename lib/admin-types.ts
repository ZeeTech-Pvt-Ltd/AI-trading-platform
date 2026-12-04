// Shared types for the admin panel. Pure types only — safe to import from
// both Client Components and Server Actions.

export type PostType = 'trading' | 'bitcoin';
export type PostStatus = 'draft' | 'published';

/** The editable fields of a review, matching the `posts` table columns. */
export interface PostInput {
  id?: string;
  type: PostType;
  slug: string;
  title: string;
  seo_title: string;
  description: string;
  excerpt: string;
  content: string;
  author_id: string | null;
  rating_value: number | null;
  verdict: string;
  cta_url: string;
  categories: string[];
  noindex: boolean;
  nofollow: boolean;
}

export interface AdminAuthor {
  id: string;
  slug: string;
  name: string;
}

export interface AdminAuthorFull {
  id: string;
  slug: string;
  name: string;
  avatar: string | null;
  bio: string | null;
  posts?: { count: number }[] | null;
}

export interface AdminPostRow {
  id: string;
  type: PostType;
  slug: string;
  title: string;
  status: PostStatus;
  rating_value: number | null;
  verdict: string | null;
  date: string | null;
  updated_at: string | null;
  deleted_at?: string | null;
  noindex: boolean;
  nofollow: boolean;
  authors?: { name: string } | null;
}

/** Full `posts` row as returned by the database (select *). */
export interface AdminPostFull {
  id: string;
  type: PostType;
  slug: string;
  title: string;
  seo_title: string | null;
  description: string | null;
  excerpt: string | null;
  content: string | null;
  author_id: string | null;
  date: string | null;
  date_modified: string | null;
  reading_time: string | null;
  categories: string[] | null;
  rating_value: number | null;
  verdict: string | null;
  cta_url: string | null;
  og_image: string | null;
  review_json_ld: string | null;
  json_ld: string | null;
  hide_toc: boolean;
  hide_quick_verdict: boolean;
  quick_fact_labels: string[] | null;
  plain_layout: boolean;
  status: PostStatus;
  noindex: boolean;
  nofollow: boolean;
  created_at: string | null;
  updated_at: string | null;
}
