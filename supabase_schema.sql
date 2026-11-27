-- ============================================================================
-- FITCOREL - SCHEMA COMPLETO PARA SUPABASE / LOVABLE.APP
-- Cole e execute este script inteiro no SQL Editor do seu projeto Supabase.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Tabela de Contas / Licencas
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  client_name text not null,
  phone text default '',
  plan_type text not null default 'trial_7d' check (plan_type in ('trial_7d', 'mensal', 'trimestral', 'anual', 'vitalicio')),
  status text not null default 'active' check (status in ('active', 'blocked')),
  expires_at timestamptz not null,
  max_pcs integer not null default 2,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Tabela de Log de PCs usados por conta
create table if not exists public.account_devices (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.accounts(id) on delete cascade,
  machine_id text not null,
  pc_name text not null default 'PC',
  os_info text default '',
  app_version text default '',
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  login_count integer not null default 1,
  unique (account_id, machine_id)
);

-- 3. Tabela de Versoes / Atualizacoes do Aplicativo Desktop
create table if not exists public.app_releases (
  id uuid primary key default gen_random_uuid(),
  version text not null unique,
  download_url text not null default '',
  release_notes text not null default '',
  mandatory boolean not null default false,
  active boolean not null default true,
  published_at timestamptz not null default now()
);

-- Indices para consultas rapidas
create index if not exists idx_accounts_email on public.accounts (lower(email));
create index if not exists idx_devices_account on public.account_devices (account_id);
create index if not exists idx_releases_active on public.app_releases (active, published_at desc);

-- Trigger de updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_accounts_updated_at on public.accounts;
create trigger trg_accounts_updated_at
before update on public.accounts
for each row execute function public.set_updated_at();

-- ============================================================================
-- SEGURANCA (RLS) - Somente admins autenticados leem/editam as tabelas direto
-- ============================================================================
alter table public.accounts enable row level security;
alter table public.account_devices enable row level security;
alter table public.app_releases enable row level security;

drop policy if exists "Admin full access accounts" on public.accounts;
create policy "Admin full access accounts"
on public.accounts for all
to authenticated
using (true)
with check (true);

drop policy if exists "Admin full access devices" on public.account_devices;
create policy "Admin full access devices"
on public.account_devices for all
to authenticated
using (true)
with check (true);

drop policy if exists "Admin full access releases" on public.app_releases;
create policy "Admin full access releases"
on public.app_releases for all
to authenticated
using (true)
with check (true);

-- ============================================================================
-- FUNCOES RPC PARA O PAINEL ADMIN (criacao com senha criptografada bcrypt)
-- ============================================================================
create or replace function public.admin_create_account(
  p_email text,
  p_password text,
  p_client_name text,
  p_phone text default '',
  p_plan_type text default 'trial_7d',
  p_expires_at timestamptz default (now() + interval '7 days'),
  p_max_pcs integer default 2,
  p_notes text default ''
)
returns public.accounts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.accounts;
begin
  if auth.role() <> 'authenticated' then
    raise exception 'Acesso negado: apenas administradores autenticados.';
  end if;

  insert into public.accounts (
    email, password_hash, client_name, phone, plan_type, status, expires_at, max_pcs, notes
  )
  values (
    lower(trim(p_email)),
    crypt(p_password, gen_salt('bf')),
    trim(p_client_name),
    coalesce(trim(p_phone), ''),
    p_plan_type,
    'active',
    p_expires_at,
    greatest(1, coalesce(p_max_pcs, 2)),
    coalesce(p_notes, '')
  )
  returning * into v_row;

  return v_row;
end;
$$;

create or replace function public.admin_update_account_password(
  p_account_id uuid,
  p_new_password text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() <> 'authenticated' then
    raise exception 'Acesso negado.';
  end if;

  update public.accounts
     set password_hash = crypt(p_new_password, gen_salt('bf')),
         updated_at = now()
   where id = p_account_id;

  return found;
end;
$$;

-- ============================================================================
-- FUNCAO RPC PARA LOGIN DO APLICATIVO DESKTOP (FitCorel/app.py)
-- Registra automaticamente o PC usado e valida vencimento e limite de PCs.
-- ============================================================================
create or replace function public.desktop_login(
  p_email text,
  p_password text,
  p_machine_id text,
  p_pc_name text default 'PC',
  p_os_info text default '',
  p_app_version text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_acc public.accounts;
  v_dev_exists boolean;
  v_pcs_count integer;
  v_days_left integer;
begin
  select * into v_acc
    from public.accounts
   where lower(email) = lower(trim(p_email))
   limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'message', 'E-mail ou senha inválidos.');
  end if;

  if v_acc.password_hash <> crypt(p_password, v_acc.password_hash) then
    return jsonb_build_object('ok', false, 'message', 'E-mail ou senha inválidos.');
  end if;

  if v_acc.status <> 'active' then
    return jsonb_build_object('ok', false, 'message', 'Esta conta está bloqueada. Entre em contato com o suporte.');
  end if;

  if v_acc.plan_type <> 'vitalicio' and v_acc.expires_at < now() then
    return jsonb_build_object(
      'ok', false,
      'message', 'Seu plano ou período de teste expirou em ' || to_char(v_acc.expires_at at time zone 'America/Sao_Paulo', 'DD/MM/YYYY') || '. Solicite a renovação.'
    );
  end if;

  select exists(
    select 1 from public.account_devices
     where account_id = v_acc.id and machine_id = p_machine_id
  ) into v_dev_exists;

  select count(*) into v_pcs_count
    from public.account_devices
   where account_id = v_acc.id;

  if not v_dev_exists and v_acc.max_pcs > 0 and v_pcs_count >= v_acc.max_pcs then
    return jsonb_build_object(
      'ok', false,
      'message', 'Limite de computadores atingido (' || v_pcs_count || '/' || v_acc.max_pcs || ' PCs). Solicite ao administrador para liberar um PC no painel.'
    );
  end if;

  insert into public.account_devices (
    account_id, machine_id, pc_name, os_info, app_version, first_seen_at, last_seen_at, login_count
  )
  values (
    v_acc.id, p_machine_id, coalesce(nullif(trim(p_pc_name), ''), 'PC'), coalesce(p_os_info, ''), coalesce(p_app_version, ''), now(), now(), 1
  )
  on conflict (account_id, machine_id) do update
    set pc_name = excluded.pc_name,
        os_info = excluded.os_info,
        app_version = excluded.app_version,
        last_seen_at = now(),
        login_count = public.account_devices.login_count + 1;

  select count(*) into v_pcs_count
    from public.account_devices
   where account_id = v_acc.id;

  v_days_left := greatest(0, ceil(extract(epoch from (v_acc.expires_at - now())) / 86400.0)::int);

  return jsonb_build_object(
    'ok', true,
    'message', 'Acesso liberado.',
    'account', jsonb_build_object(
      'id', v_acc.id,
      'email', v_acc.email,
      'client_name', v_acc.client_name,
      'plan_type', v_acc.plan_type,
      'status', v_acc.status,
      'expires_at', v_acc.expires_at,
      'days_left', v_days_left,
      'pcs_count', v_pcs_count,
      'max_pcs', v_acc.max_pcs
    )
  );
end;
$$;

-- ============================================================================
-- FUNCAO RPC PARA VERIFICACAO DE ATUALIZACAO AO INICIAR O APP
-- ============================================================================
create or replace function public.check_app_update()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rel public.app_releases;
begin
  select * into v_rel
    from public.app_releases
   where active = true
   order by published_at desc
   limit 1;

  if not found then
    return jsonb_build_object('version', '');
  end if;

  return jsonb_build_object(
    'version', v_rel.version,
    'download_url', v_rel.download_url,
    'release_notes', v_rel.release_notes,
    'mandatory', v_rel.mandatory,
    'published_at', v_rel.published_at
  );
end;
$$;

-- Permissoes de execucao das RPCs
grant execute on function public.desktop_login(text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.check_app_update() to anon, authenticated;
grant execute on function public.admin_create_account(text, text, text, text, text, timestamptz, integer, text) to authenticated;
grant execute on function public.admin_update_account_password(uuid, text) to authenticated;

-- Versao inicial padrao
insert into public.app_releases (version, download_url, release_notes, mandatory, active)
values (
  '7.1.0',
  '',
  'Versão inicial com sistema de login, registro de PCs, tela de Visão Geral e verificação de atualizações.',
  false,
  true
)
on conflict (version) do nothing;
