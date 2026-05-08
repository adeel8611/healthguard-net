-- Create anonymous_uploads table for tracking uploads without authentication
create table public.anonymous_uploads (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('dresses', 'cars', 'accessories')),
  session_id uuid not null,
  description text,
  files_count int not null check (files_count > 0),
  files_metadata jsonb not null,
  uploaded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Enable RLS
alter table public.anonymous_uploads enable row level security;

-- Allow anyone to insert
create policy "allow_anonymous_insert" on public.anonymous_uploads
  for insert
  with check (true);

-- Allow anyone to read
create policy "allow_anonymous_read" on public.anonymous_uploads
  for select
  using (true);

-- Create index on category for faster queries
create index idx_anonymous_uploads_category on public.anonymous_uploads(category);
create index idx_anonymous_uploads_uploaded_at on public.anonymous_uploads(uploaded_at desc);
