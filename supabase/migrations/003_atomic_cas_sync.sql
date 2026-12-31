-- Migration 003: Controle Atômico de Concorrência (CAS) para integridade multi-dispositivo
-- Preserva integralmente a tabela, autenticação por secret_hash SHA-256, RLS deny_direct_access e permissões existentes.

alter table public.lexis_personal_sync
  add column if not exists rev bigint not null default 0;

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
  select payload, updated_at, rev into v_row
  from public.lexis_personal_sync
  where workspace_id = 'luiz-2027' and secret_hash = v_hash;

  if not found then
    raise exception 'invalid_sync_key';
  end if;

  return jsonb_build_object(
    'payload', v_row.payload,
    'updated_at', v_row.updated_at,
    'rev', v_row.rev
  );
end;
$$;

-- Remove sobrecarga antiga de 3 argumentos para evitar ambiguidade ao adotar parâmetro default p_expected_rev
drop function if exists public.lexis_push(text, jsonb, timestamptz);

create or replace function public.lexis_push(
  p_secret text,
  p_payload jsonb,
  p_updated_at timestamptz,
  p_expected_rev bigint default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
  v_cur record;
  v_new_rev bigint;
  v_new_updated_at timestamptz;
begin
  v_hash := encode(digest(coalesce(p_secret, ''), 'sha256'), 'hex');

  if p_expected_rev is null then
    update public.lexis_personal_sync
    set payload = p_payload,
        updated_at = coalesce(p_updated_at, now()),
        rev = rev + 1
    where workspace_id = 'luiz-2027' and secret_hash = v_hash
    returning rev, updated_at into v_new_rev, v_new_updated_at;

    if not found then
      raise exception 'invalid_sync_key';
    end if;

    return jsonb_build_object('ok', true, 'rev', v_new_rev, 'updated_at', v_new_updated_at);
  end if;

  -- Atualização atômica condicionada à versão esperada (Compare-And-Swap)
  update public.lexis_personal_sync
  set payload = p_payload,
      updated_at = coalesce(p_updated_at, now()),
      rev = rev + 1
  where workspace_id = 'luiz-2027'
    and secret_hash = v_hash
    and rev = p_expected_rev
  returning rev, updated_at into v_new_rev, v_new_updated_at;

  if found then
    return jsonb_build_object('ok', true, 'rev', v_new_rev, 'updated_at', v_new_updated_at);
  end if;

  -- Diferencia chave inválida de conflito de versão concorrente
  select payload, updated_at, rev into v_cur
  from public.lexis_personal_sync
  where workspace_id = 'luiz-2027' and secret_hash = v_hash;

  if not found then
    raise exception 'invalid_sync_key';
  end if;

  return jsonb_build_object(
    'ok', false,
    'conflict', true,
    'rev', v_cur.rev,
    'payload', v_cur.payload,
    'updated_at', v_cur.updated_at
  );
end;
$$;

revoke all on function public.lexis_pull(text) from public;
revoke all on function public.lexis_push(text, jsonb, timestamptz, bigint) from public;
grant execute on function public.lexis_pull(text) to anon, authenticated;
grant execute on function public.lexis_push(text, jsonb, timestamptz, bigint) to anon, authenticated;
