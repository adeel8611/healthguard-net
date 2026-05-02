-- =========================================
-- ENUMS
-- =========================================
create type public.app_role as enum ('admin', 'doctor', 'patient');
create type public.appointment_status as enum ('pending', 'confirmed', 'completed', 'cancelled');
create type public.urgency_level as enum ('low', 'moderate', 'high', 'emergency');

-- =========================================
-- PROFILES
-- =========================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  date_of_birth date,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "Profiles are viewable by authenticated users"
  on public.profiles for select to authenticated using (true);
create policy "Users can insert own profile"
  on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update to authenticated using (auth.uid() = id);

-- =========================================
-- USER ROLES (separate table for security)
-- =========================================
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique(user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.user_roles where user_id = _user_id and role = _role
  )
$$;

create or replace function public.get_user_roles(_user_id uuid)
returns setof app_role
language sql stable security definer set search_path = public
as $$
  select role from public.user_roles where user_id = _user_id
$$;

create policy "Users can view own roles"
  on public.user_roles for select to authenticated using (auth.uid() = user_id);
create policy "Admins can view all roles"
  on public.user_roles for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can manage roles"
  on public.user_roles for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- =========================================
-- DOCTORS
-- =========================================
create table public.doctors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  specialization text not null,
  bio text,
  experience_years int default 0,
  consultation_fee numeric(10,2) default 0,
  location text,
  available_days text[] default array[]::text[],
  rating numeric(3,2) default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.doctors enable row level security;

create policy "Doctors are viewable by authenticated users"
  on public.doctors for select to authenticated using (true);
create policy "Doctors can insert own record"
  on public.doctors for insert to authenticated
  with check (auth.uid() = user_id and public.has_role(auth.uid(), 'doctor'));
create policy "Doctors can update own record"
  on public.doctors for update to authenticated using (auth.uid() = user_id);
create policy "Admins manage doctors"
  on public.doctors for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- =========================================
-- APPOINTMENTS
-- =========================================
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references auth.users(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  scheduled_at timestamptz not null,
  reason text,
  status appointment_status not null default 'pending',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.appointments enable row level security;

create policy "Patient sees own appointments"
  on public.appointments for select to authenticated using (auth.uid() = patient_id);
create policy "Doctor sees own appointments"
  on public.appointments for select to authenticated
  using (exists (select 1 from public.doctors d where d.id = doctor_id and d.user_id = auth.uid()));
create policy "Admin sees all appointments"
  on public.appointments for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Patient creates appointments"
  on public.appointments for insert to authenticated with check (auth.uid() = patient_id);
create policy "Patient updates own appointments"
  on public.appointments for update to authenticated using (auth.uid() = patient_id);
create policy "Doctor updates own appointments"
  on public.appointments for update to authenticated
  using (exists (select 1 from public.doctors d where d.id = doctor_id and d.user_id = auth.uid()));

-- =========================================
-- MEDICINES (public catalog)
-- =========================================
create table public.medicines (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  generic_name text,
  category text,
  usage text,
  dosage text,
  side_effects text,
  precautions text,
  created_at timestamptz not null default now()
);
alter table public.medicines enable row level security;
create index medicines_name_idx on public.medicines using gin (to_tsvector('english', name || ' ' || coalesce(generic_name,'')));

create policy "Medicines viewable by authenticated"
  on public.medicines for select to authenticated using (true);
create policy "Admins manage medicines"
  on public.medicines for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- =========================================
-- MEDICINE FAVORITES
-- =========================================
create table public.medicine_favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  medicine_id uuid not null references public.medicines(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, medicine_id)
);
alter table public.medicine_favorites enable row level security;

create policy "Users manage own favorites"
  on public.medicine_favorites for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- =========================================
-- MEDICINE REMINDERS
-- =========================================
create table public.medicine_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  medicine_id uuid references public.medicines(id) on delete set null,
  medicine_name text not null,
  dosage text,
  times text[] not null default array[]::text[],  -- e.g., ['08:00','20:00']
  days_of_week int[] not null default array[0,1,2,3,4,5,6], -- 0=Sun..6=Sat
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.medicine_reminders enable row level security;

create policy "Users manage own reminders"
  on public.medicine_reminders for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- =========================================
-- LAB REPORTS
-- =========================================
create table public.lab_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  report_type text,
  file_path text not null,
  file_type text,
  notes text,
  extracted_data jsonb,
  report_date date,
  created_at timestamptz not null default now()
);
alter table public.lab_reports enable row level security;

create policy "Users manage own reports"
  on public.lab_reports for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- =========================================
-- SYMPTOM CHECKS
-- =========================================
create table public.symptom_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  symptoms text not null,
  age int,
  result jsonb,
  urgency urgency_level,
  created_at timestamptz not null default now()
);
alter table public.symptom_checks enable row level security;

create policy "Users manage own symptom checks"
  on public.symptom_checks for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- =========================================
-- MESSAGES (basic chat)
-- =========================================
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  receiver_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;

create policy "Users see own messages"
  on public.messages for select to authenticated
  using (auth.uid() = sender_id or auth.uid() = receiver_id);
create policy "Users send messages as themselves"
  on public.messages for insert to authenticated with check (auth.uid() = sender_id);
create policy "Receiver can mark read"
  on public.messages for update to authenticated using (auth.uid() = receiver_id);

-- =========================================
-- TRIGGERS
-- =========================================
-- updated_at maintenance
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end$$;

create trigger trg_profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger trg_doctors_updated before update on public.doctors for each row execute function public.set_updated_at();
create trigger trg_appointments_updated before update on public.appointments for each row execute function public.set_updated_at();
create trigger trg_reminders_updated before update on public.medicine_reminders for each row execute function public.set_updated_at();

-- New user trigger: create profile + default patient role
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email))
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, coalesce((new.raw_user_meta_data->>'role')::app_role, 'patient'))
  on conflict (user_id, role) do nothing;

  return new;
end$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- =========================================
-- STORAGE BUCKETS
-- =========================================
insert into storage.buckets (id, name, public) values ('lab-reports', 'lab-reports', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Lab reports: each user can only access their own folder (folder name = user id)
create policy "Users read own lab reports"
  on storage.objects for select to authenticated
  using (bucket_id = 'lab-reports' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users upload own lab reports"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'lab-reports' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users delete own lab reports"
  on storage.objects for delete to authenticated
  using (bucket_id = 'lab-reports' and (storage.foldername(name))[1] = auth.uid()::text);

-- Avatars (public bucket)
create policy "Avatars readable by anyone"
  on storage.objects for select using (bucket_id = 'avatars');
create policy "Users upload own avatar"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users update own avatar"
  on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- =========================================
-- SEED MEDICINES
-- =========================================
insert into public.medicines (name, generic_name, category, usage, dosage, side_effects, precautions) values
('Paracetamol 500mg', 'Acetaminophen', 'Analgesic', 'Relieves mild to moderate pain and reduces fever.', '1-2 tablets every 4-6 hours. Max 8/day.', 'Nausea, rash, liver toxicity at high doses.', 'Avoid alcohol. Do not exceed recommended dose.'),
('Ibuprofen 400mg', 'Ibuprofen', 'NSAID', 'Reduces pain, inflammation and fever.', '1 tablet every 6-8 hours with food.', 'Stomach upset, heartburn, dizziness.', 'Avoid if you have ulcers or kidney disease.'),
('Amoxicillin 500mg', 'Amoxicillin', 'Antibiotic', 'Treats bacterial infections.', '1 capsule three times daily for 7 days.', 'Diarrhea, rash, allergic reactions.', 'Complete the full course. Tell your doctor about allergies.'),
('Cetirizine 10mg', 'Cetirizine', 'Antihistamine', 'Relieves allergy symptoms like sneezing and itching.', '1 tablet daily.', 'Drowsiness, dry mouth.', 'May affect ability to drive.'),
('Omeprazole 20mg', 'Omeprazole', 'Proton pump inhibitor', 'Reduces stomach acid; treats reflux and ulcers.', '1 capsule daily before breakfast.', 'Headache, abdominal pain.', 'Long-term use may affect bone density.'),
('Metformin 500mg', 'Metformin', 'Antidiabetic', 'Helps control blood sugar in type 2 diabetes.', '1 tablet twice daily with meals.', 'Nausea, diarrhea, metallic taste.', 'Monitor kidney function. Avoid excessive alcohol.'),
('Atorvastatin 20mg', 'Atorvastatin', 'Statin', 'Lowers cholesterol and reduces cardiovascular risk.', '1 tablet at night.', 'Muscle pain, headache.', 'Report unexplained muscle pain to doctor.'),
('Loratadine 10mg', 'Loratadine', 'Antihistamine', 'Non-drowsy allergy relief.', '1 tablet daily.', 'Headache, fatigue.', 'Reduce dose if you have liver disease.'),
('Aspirin 75mg', 'Acetylsalicylic Acid', 'Antiplatelet', 'Low-dose for heart protection.', '1 tablet daily.', 'Bleeding risk, stomach irritation.', 'Avoid if you have bleeding disorders.'),
('Salbutamol Inhaler', 'Albuterol', 'Bronchodilator', 'Relieves asthma symptoms.', '1-2 puffs as needed.', 'Tremor, fast heartbeat.', 'Carry inhaler at all times if asthmatic.');