-- À coller dans Supabase > SQL Editor > Run (une seule fois).
-- Crée la table des animés publiés et protège l'écriture : seul l'admin peut publier, modifier ou supprimer.
-- Tout le monde peut lire.

create table if not exists public.titles (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null,
  description text not null default '',
  poster text not null default '',
  genres text not null default '',
  year int,
  status text not null default 'live' check (status in ('live','coming')),
  release_date date,
  episodes jsonb not null default '[]'::jsonb
);

alter table public.titles enable row level security;

drop policy if exists "lecture publique" on public.titles;
drop policy if exists "admin ajoute" on public.titles;
drop policy if exists "admin modifie" on public.titles;
drop policy if exists "admin supprime" on public.titles;

create policy "lecture publique" on public.titles for select using (true);

-- L'admin est reconnu par son e-mail (vérifié par Supabase). Pour changer d'admin, remplace l'adresse ci-dessous
-- ET dans config.js (ADMIN_EMAIL).
create policy "admin ajoute" on public.titles for insert to authenticated
  with check (lower(auth.jwt() ->> 'email') = 'mpiekonare06@gmail.com');
create policy "admin modifie" on public.titles for update to authenticated
  using (lower(auth.jwt() ->> 'email') = 'mpiekonare06@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'mpiekonare06@gmail.com');
create policy "admin supprime" on public.titles for delete to authenticated
  using (lower(auth.jwt() ->> 'email') = 'mpiekonare06@gmail.com');
