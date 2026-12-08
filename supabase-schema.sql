-- =========================================================================
-- Momenta Photobooth & Videobooth — Supabase Cloud Sync Schema (100% Gratis)
-- =========================================================================
-- Jalankan SQL ini satu kali di Supabase Dashboard -> SQL Editor -> Run.
-- Setelah selesai, tambahkan VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
-- pada GitHub Repository Secrets (Settings -> Secrets and variables -> Actions),
-- lalu jalankan ulang deploy GitHub Pages agar semua undangan, pesanan,
-- dan RSVP tersinkron otomatis di semua HP & Laptop!

create table if not exists public.momenta_settings (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists public.momenta_invitations (
  slug text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);

create table if not exists public.momenta_orders (
  id text primary key,
  data jsonb not null,
  created_at timestamptz default now()
);

create table if not exists public.momenta_rsvps (
  id text primary key,
  invitation_slug text not null,
  name text not null,
  attendance text not null,
  message text not null default '',
  created_at timestamptz default now()
);

create index if not exists idx_momenta_rsvps_slug
  on public.momenta_rsvps (invitation_slug, created_at desc);

-- Grant API access for anon & authenticated roles
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.momenta_settings to anon, authenticated;
grant select, insert, update, delete on public.momenta_invitations to anon, authenticated;
grant select, insert, update, delete on public.momenta_orders to anon, authenticated;
grant select, insert, update, delete on public.momenta_rsvps to anon, authenticated;

-- Enable Row Level Security with public access policies for static frontend
alter table public.momenta_settings enable row level security;
alter table public.momenta_invitations enable row level security;
alter table public.momenta_orders enable row level security;
alter table public.momenta_rsvps enable row level security;

drop policy if exists "momenta_settings_all" on public.momenta_settings;
create policy "momenta_settings_all"
  on public.momenta_settings for all using (true) with check (true);

drop policy if exists "momenta_invitations_all" on public.momenta_invitations;
create policy "momenta_invitations_all"
  on public.momenta_invitations for all using (true) with check (true);

drop policy if exists "momenta_orders_all" on public.momenta_orders;
create policy "momenta_orders_all"
  on public.momenta_orders for all using (true) with check (true);

drop policy if exists "momenta_rsvps_all" on public.momenta_rsvps;
create policy "momenta_rsvps_all"
  on public.momenta_rsvps for all using (true) with check (true);
