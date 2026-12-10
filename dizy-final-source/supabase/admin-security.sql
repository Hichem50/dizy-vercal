-- ============================================================================
-- Dizy — sécurité admin : codes de secours 2FA (à exécuter une fois dans Supabase)
-- Table verrouillée : RLS activé SANS aucune policy publique.
-- Seul le service_role (côté serveur) y accède ; anon/authenticated n'y touchent pas.
-- ============================================================================

create table if not exists public.admin_backup_codes (
  code_hash  text primary key,          -- SHA-256 du code (jamais le code en clair)
  used_at    timestamptz,               -- null = encore valable ; sinon déjà consommé
  created_at timestamptz not null default now()
);

alter table public.admin_backup_codes enable row level security;
-- Aucune policy => anon/authenticated = accès nul. Le serveur utilise service_role.

-- Pour (ré)initialiser les codes : vider puis insérer les nouveaux hachages.
--   delete from public.admin_backup_codes;
--   insert into public.admin_backup_codes (code_hash) values ('<hash1>'), ('<hash2>'), ... ;
