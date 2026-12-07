-- Codici di recupero: leggibili e scrivibili solo dalle funzioni (service role)
create table if not exists public.recovery_codes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  code_hash text not null,
  fails int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now()
);
alter table public.recovery_codes enable row level security;
-- nessuna policy: gli utenti normali non vedono nulla
