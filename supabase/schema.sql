-- ============================================================
-- AI Trading Platform — Supabase schema (idempotent)
-- Safe to re-run. Creates tables if missing, adds new columns,
-- then applies grants + row-level security + policies.
-- Run in: Supabase Studio -> SQL Editor -> New query -> Run
-- ============================================================

-- 1. Tables ----------------------------------------------------
create table if not exists public.authors (
  id         uuid primary key default gen_random_uuid(),
  slug       text unique not null,
  name       text not null,
  avatar     text,
  bio        text,
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id                uuid primary key default gen_random_uuid(),
  type              text not null check (type in ('trading','bitcoin')),
  slug              text not null,
  title             text not null,
  seo_title         text,
  description       text,          -- meta description
  excerpt           text,          -- card excerpt
  content           text,          -- review body (HTML)
  author_id         uuid references public.authors(id) on delete set null,
  date              timestamptz,   -- publish date
  date_modified     timestamptz,   -- last modified
  deleted_at        timestamptz,   -- trashed at (soft delete)
  reading_time      text,
  categories        text[],
  rating_value      numeric(2,1) check (rating_value >= 0 and rating_value <= 5),
  verdict           text,
  cta_url           text,
  og_image          text,
  review_json_ld    text,
  json_ld           text,
  hide_toc          boolean not null default false,
  hide_quick_verdict boolean not null default false,
  quick_fact_labels text[],
  plain_layout      boolean not null default false,
  status            text not null default 'draft' check (status in ('draft','published')),
  noindex           boolean not null default false,   -- index / no-index
  nofollow          boolean not null default false,   -- follow / no-follow
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (type, slug)
);

create table if not exists public.removed_slugs (
  slug text primary key
);

-- 2. New columns for tables created before this schema version ------
alter table public.posts
  add column if not exists noindex  boolean not null default false,
  add column if not exists nofollow boolean not null default false,
  add column if not exists deleted_at timestamptz;

-- 3. Grants (PostgREST needs these on every table) ---------------
grant usage on schema public to anon, authenticated, service_role;

grant all privileges on all tables    in schema public to anon, authenticated, service_role;
grant all privileges on all sequences in schema public to anon, authenticated, service_role;

alter default privileges in schema public
  grant all on tables    to anon, authenticated, service_role;
alter default privileges in schema public
  grant all on sequences to anon, authenticated, service_role;

-- 4. Row Level Security ------------------------------------------
alter table public.authors       enable row level security;
alter table public.posts         enable row level security;
alter table public.removed_slugs enable row level security;

-- 5. Policies ----------------------------------------------------
-- Reads go through the public (anon) key. Writes go through the server
-- (service_role, which bypasses RLS), so no public write policies here.

drop policy if exists "authors_public_read" on public.authors;
create policy "authors_public_read" on public.authors
  for select using (true);

drop policy if exists "posts_public_read" on public.posts;
create policy "posts_public_read" on public.posts
  for select using (status = 'published');

drop policy if exists "removed_slugs_public_read" on public.removed_slugs;
create policy "removed_slugs_public_read" on public.removed_slugs
  for select using (true);

-- 6. Image upload storage (for the block editor's image tool) --------
-- Public bucket: anyone can read; only the signed-in admin can write.
insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do nothing;

drop policy if exists "post_images_public_read" on storage.objects;
create policy "post_images_public_read" on storage.objects
  for select using (bucket_id = 'post-images');

drop policy if exists "post_images_auth_upload" on storage.objects;
create policy "post_images_auth_upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'post-images');

drop policy if exists "post_images_auth_update" on storage.objects;
create policy "post_images_auth_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'post-images');

drop policy if exists "post_images_auth_delete" on storage.objects;
create policy "post_images_auth_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'post-images');
