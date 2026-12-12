-- Aenne Burda 3D Exhibition — public, read-only research content
create table if not exists public.exhibition_chambers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  order_index integer not null unique check (order_index between 0 and 5),
  era_label text not null,
  title text not null,
  subtitle text not null,
  film_perspective text not null,
  historical_reality text not null,
  key_quote text not null,
  camera_position jsonb not null
);

create table if not exists public.chamber_hotspots (
  id uuid primary key default gen_random_uuid(),
  chamber_id uuid not null references public.exhibition_chambers(id) on delete cascade,
  title text not null,
  film_timestamp text,
  scene_analysis text not null,
  historical_context text not null,
  apa_citations text[] not null default '{}',
  position_3d jsonb not null
);

create table if not exists public.bibliography_entries (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('Primärquelle', 'Sekundärliteratur')),
  citation_text text not null unique,
  doi_or_url text
);

create index if not exists chamber_hotspots_chamber_idx on public.chamber_hotspots(chamber_id);

alter table public.exhibition_chambers enable row level security;
alter table public.chamber_hotspots enable row level security;
alter table public.bibliography_entries enable row level security;

create policy "exhibition_chambers_public_read" on public.exhibition_chambers
  for select to anon, authenticated using (true);
create policy "chamber_hotspots_public_read" on public.chamber_hotspots
  for select to anon, authenticated using (true);
create policy "bibliography_entries_public_read" on public.bibliography_entries
  for select to anon, authenticated using (true);

revoke insert, update, delete on public.exhibition_chambers from anon, authenticated;
revoke insert, update, delete on public.chamber_hotspots from anon, authenticated;
revoke insert, update, delete on public.bibliography_entries from anon, authenticated;
grant select on public.exhibition_chambers to anon, authenticated;
grant select on public.chamber_hotspots to anon, authenticated;
grant select on public.bibliography_entries to anon, authenticated;

-- Public archival/texture bucket. Supabase Storage public-object endpoints answer
-- cross-origin GET/HEAD requests with Access-Control-Allow-Origin: *.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'exhibition-assets',
  'exhibition-assets',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "exhibition_assets_public_read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'exhibition-assets');
