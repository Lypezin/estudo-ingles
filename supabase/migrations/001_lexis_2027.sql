-- Lexis 2027 · Schema Supabase com RLS (Row Level Security)
-- Sincronização completa entre Casa, Trabalho e Celular (offline-first + cloud)

create table if not exists public.lexis_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.lexis_state enable row level security;

create policy "Users can view own lexis_state"
  on public.lexis_state for select
  using (auth.uid() = user_id);

create policy "Users can insert own lexis_state"
  on public.lexis_state for insert
  with check (auth.uid() = user_id);

create policy "Users can update own lexis_state"
  on public.lexis_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Tabela dedicada de cartões FSRS para consultas, estatísticas e histórico de revisão
create table if not exists public.lexis_cards (
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id text not null,
  deck text not null,
  term text not null,
  context text not null default '',
  meaning text not null,
  notes text not null default '',
  source text not null default 'Mineração',
  state smallint not null default 0,
  due timestamptz not null default now(),
  stability double precision not null default 0,
  difficulty double precision not null default 0,
  elapsed_days integer not null default 0,
  scheduled_days integer not null default 0,
  reps integer not null default 0,
  lapses integer not null default 0,
  last_review timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, card_id)
);

alter table public.lexis_cards enable row level security;

create policy "Users manage own lexis_cards"
  on public.lexis_cards for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists idx_lexis_cards_due on public.lexis_cards (user_id, due);
create index if not exists idx_lexis_cards_deck on public.lexis_cards (user_id, deck);

-- Log de atividade diária (Mapa de calor + histórico de imersão)
create table if not exists public.lexis_activity (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  study_min integer not null default 0,
  immersion_min integer not null default 0,
  reviews integer not null default 0,
  words_read integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table public.lexis_activity enable row level security;

create policy "Users manage own lexis_activity"
  on public.lexis_activity for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
