-- ============================================================================
-- Dizy — Avis de boutique (à exécuter une fois dans Supabase SQL Editor)
--  • store_reviews  : note + commentaire PUBLICS, UNIQUEMENT par un acheteur vérifié
--                     (contrôle fait côté serveur), modérables par l'admin (hidden).
--  • store_feedback : message PRIVÉ au vendeur (suggestions / critiques), non public.
-- RLS activé SANS policy publique : tout passe par le serveur (service_role) après
-- vérification de l'identité et de l'achat réel. anon/authenticated = accès nul direct.
-- ============================================================================

create table if not exists public.store_reviews (
  id          uuid primary key default gen_random_uuid(),
  store_id    uuid not null references public.stores(id) on delete cascade,
  buyer_id    uuid not null references public.users(id) on delete cascade,
  rating      integer not null check (rating between 1 and 5),
  comment     text,
  seller_reply text,
  verified    boolean not null default false,  -- true = acheteur réel (badge « vérifié »)
  hidden      boolean not null default false,  -- modération admin
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (store_id, buyer_id)                  -- un seul avis par acheteur et par boutique
);
create index if not exists idx_store_reviews_store on public.store_reviews(store_id);
alter table public.store_reviews enable row level security;

create table if not exists public.store_feedback (
  id         uuid primary key default gen_random_uuid(),
  store_id   uuid not null references public.stores(id) on delete cascade,
  sender_id  uuid references public.users(id) on delete set null,  -- null si compte supprimé
  message    text not null,
  read       boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_store_feedback_store on public.store_feedback(store_id);
alter table public.store_feedback enable row level security;
