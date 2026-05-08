
-- Roles enum + table
create type public.app_role as enum ('admin', 'vendor', 'customer');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  unique (user_id, role)
);

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

-- Categories
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  icon text,
  cover_url text,
  created_at timestamptz not null default now()
);

-- Products
create table public.products (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  description text,
  price_per_day numeric(10,2) not null check (price_per_day >= 0),
  location text,
  images text[] not null default '{}',
  is_available boolean not null default true,
  is_approved boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on public.products (category_id);
create index on public.products (vendor_id);

-- Bookings
create type public.booking_status as enum ('pending', 'confirmed', 'cancelled', 'completed');

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  customer_id uuid not null references auth.users(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  total_price numeric(10,2) not null,
  status booking_status not null default 'pending',
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create index on public.bookings (product_id);
create index on public.bookings (customer_id);

-- Reviews
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  customer_id uuid not null references auth.users(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (product_id, customer_id)
);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger products_updated before update on public.products
  for each row execute function public.set_updated_at();

-- Profile + default role on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email), new.raw_user_meta_data->>'avatar_url');
  insert into public.user_roles (user_id, role) values (new.id, 'customer');
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;

-- profiles policies
create policy "Profiles viewable by everyone" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- user_roles policies
create policy "Users view own roles" on public.user_roles for select using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));
create policy "Users add own non-admin role" on public.user_roles for insert with check (auth.uid() = user_id and role <> 'admin');
create policy "Admins manage roles" on public.user_roles for all using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- categories policies
create policy "Categories viewable by everyone" on public.categories for select using (true);
create policy "Admins manage categories" on public.categories for all using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- products policies
create policy "Approved products viewable by everyone" on public.products for select using (is_approved or auth.uid() = vendor_id or public.has_role(auth.uid(),'admin'));
create policy "Vendors create their products" on public.products for insert with check (auth.uid() = vendor_id and public.has_role(auth.uid(),'vendor'));
create policy "Vendors update own products" on public.products for update using (auth.uid() = vendor_id or public.has_role(auth.uid(),'admin'));
create policy "Vendors delete own products" on public.products for delete using (auth.uid() = vendor_id or public.has_role(auth.uid(),'admin'));

-- bookings policies
create policy "Customer or vendor view booking" on public.bookings for select using (
  auth.uid() = customer_id
  or exists (select 1 from public.products p where p.id = product_id and p.vendor_id = auth.uid())
  or public.has_role(auth.uid(),'admin')
);
create policy "Customer creates booking" on public.bookings for insert with check (auth.uid() = customer_id);
create policy "Customer or vendor updates booking" on public.bookings for update using (
  auth.uid() = customer_id
  or exists (select 1 from public.products p where p.id = product_id and p.vendor_id = auth.uid())
);

-- reviews policies
create policy "Reviews viewable by everyone" on public.reviews for select using (true);
create policy "Customers create review" on public.reviews for insert with check (auth.uid() = customer_id);
create policy "Customers update own review" on public.reviews for update using (auth.uid() = customer_id);
create policy "Customers delete own review" on public.reviews for delete using (auth.uid() = customer_id);

-- Storage bucket for product images
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public can view product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "Authenticated upload product images" on storage.objects for insert with check (bucket_id = 'product-images' and auth.uid() is not null);
create policy "Owners manage product images" on storage.objects for update using (bucket_id = 'product-images' and auth.uid() = owner) with check (bucket_id = 'product-images');
create policy "Owners delete product images" on storage.objects for delete using (bucket_id = 'product-images' and auth.uid() = owner);

-- Seed categories
insert into public.categories (slug, name, description, icon) values
  ('dresses', 'Dresses', 'Wedding, formal & casual attire', 'sparkles'),
  ('cars', 'Cars', 'Economy & luxury vehicles', 'car'),
  ('accessories', 'Accessories', 'Bags, jewelry & more', 'gem'),
  ('electronics', 'Electronics', 'Cameras, drones, gear', 'camera');
