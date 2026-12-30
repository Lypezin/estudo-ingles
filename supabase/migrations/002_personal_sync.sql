-- Migration 002: Sincronização Pessoal Direta (sem tela de login, protegida por chave secreta SHA-256 + RLS)
create extension if not exists pgcrypto;

create table if not exists public.lexis_personal_sync (
  workspace_id text primary key,
  secret_hash text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.lexis_personal_sync enable row level security;

drop policy if exists "deny_direct_access" on public.lexis_personal_sync;
create policy "deny_direct_access" on public.lexis_personal_sync
  for all using (false) with check (false);

-- Exemplo de inicialização (substitua SEU_SEGREDO antes de executar manualmente):
-- insert into public.lexis_personal_sync (workspace_id, secret_hash, payload, updated_at)
-- values ('luiz-2027', encode(digest('SEU_SEGREDO', 'sha256'), 'hex'), '{}'::jsonb, '1970-01-01T00:00:00Z'::timestamptz)
-- on conflict (workspace_id) do nothing;

create or replace function public.lexis_pull(p_secret text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
  v_row record;
begin
  v_hash := encode(digest(coalesce(p_secret, ''), 'sha256'), 'hex');
  select payload, updated_at into v_row
  from public.lexis_personal_sync
  where workspace_id = 'luiz-2027' and secret_hash = v_hash;

  if not found then
    raise exception 'invalid_sync_key';
  end if;

  return jsonb_build_object('payload', v_row.payload, 'updated_at', v_row.updated_at);
end;
$$;

create or replace function public.lexis_push(p_secret text, p_payload jsonb, p_updated_at timestamptz)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
  v_count int;
begin
  v_hash := encode(digest(coalesce(p_secret, ''), 'sha256'), 'hex');
  update public.lexis_personal_sync
  set payload = p_payload, updated_at = coalesce(p_updated_at, now())
  where workspace_id = 'luiz-2027' and secret_hash = v_hash;

  get diagnostics v_count = row_count;
  if v_count = 0 then
    raise exception 'invalid_sync_key';
  end if;

  return jsonb_build_object('ok', true, 'updated_at', coalesce(p_updated_at, now()));
end;
$$;

revoke all on function public.lexis_pull(text) from public;
revoke all on function public.lexis_push(text, jsonb, timestamptz) from public;
grant execute on function public.lexis_pull(text) to anon, authenticated;
grant execute on function public.lexis_push(text, jsonb, timestamptz) to anon, authenticated;
