-- ZENVIK AI 2.0 additive schema for the existing Lovable Cloud PostgreSQL project.
-- Apply through the project's managed database migration workflow. Do not reset existing tables/data.

create table if not exists public.zenvik_fleet_control (
  id boolean primary key default true check (id = true),
  paused boolean not null default false,
  daily_gemini_call_limit integer not null default 30 check (daily_gemini_call_limit between 1 and 500),
  daily_fetch_limit integer not null default 400 check (daily_fetch_limit between 1 and 2000),
  max_sources_per_run integer not null default 4 check (max_sources_per_run between 1 and 4),
  updated_by uuid,
  updated_at timestamptz not null default now()
);
insert into public.zenvik_fleet_control (id) values (true) on conflict (id) do nothing;

create table if not exists public.zenvik_fleet_sources (
  id uuid primary key default gen_random_uuid(),
  source_key text not null unique,
  provider_key text not null check (provider_key in ('arbeitnow','greenhouse','lever','ashby','rss','json_feed','career_page')),
  source_name text not null,
  employer_name text,
  source_url text not null,
  board_identifier text,
  region_key text not null,
  country_codes text[] not null default '{}',
  profession_tags text[] not null default '{}',
  trust_level text not null default 'public_aggregator' check (trust_level in ('official_ats','official_employer','public_aggregator')),
  enabled boolean not null default false,
  approved_at timestamptz,
  robots_required boolean not null default true,
  crawl_delay_seconds integer not null default 3600 check (crawl_delay_seconds between 60 and 86400),
  next_allowed_at timestamptz not null default now(),
  last_success_at timestamptz,
  last_failure_at timestamptz,
  last_http_status integer,
  failure_streak integer not null default 0 check (failure_streak >= 0),
  last_error text,
  source_metadata jsonb not null default '{}'::jsonb,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists zen_fleet_sources_due_idx on public.zenvik_fleet_sources (enabled, approved_at, next_allowed_at);

create table if not exists public.zenvik_fleet_workers (
  id uuid primary key default gen_random_uuid(),
  worker_key text not null unique,
  worker_kind text not null check (worker_kind in ('vacancy_search','source_scout','vacancy_classifier','freshness_validator','deduplicator','location_validator','role_matcher','sponsorship_evidence_auditor','permit_pathway_researcher','contact_verifier','quality_auditor')),
  region_key text not null,
  profession_key text not null default 'all',
  enabled boolean not null default true,
  status text not null default 'idle' check (status in ('idle','running','success','partial','failed','paused')),
  worker_config jsonb not null default '{}'::jsonb,
  cadence_seconds integer not null default 3600 check (cadence_seconds between 60 and 604800),
  next_run_at timestamptz not null default now(),
  last_run_at timestamptz,
  last_error text,
  consecutive_failures integer not null default 0,
  total_runs bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists zen_fleet_workers_due_idx on public.zenvik_fleet_workers (enabled, next_run_at, region_key, profession_key);

create table if not exists public.zenvik_fleet_runs (
  id uuid primary key default gen_random_uuid(),
  trigger_type text not null check (trigger_type in ('manual_admin','scheduled','system_recheck')),
  triggered_by uuid,
  status text not null default 'running' check (status in ('running','success','partial','failed','cancelled')),
  requested_roles text[] not null default '{}',
  requested_country_codes text[] not null default '{}',
  sources_planned integer not null default 0,
  sources_fetched integer not null default 0,
  raw_items_seen integer not null default 0,
  vacancies_saved integer not null default 0,
  vacancies_rejected integer not null default 0,
  pending_ai_review integer not null default 0,
  planner_status text not null default 'pending' check (planner_status in ('pending','success','unavailable')),
  planner_error text,
  source_errors jsonb not null default '[]'::jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  run_metadata jsonb not null default '{}'::jsonb
);
create index if not exists zen_fleet_runs_recent_idx on public.zenvik_fleet_runs (started_at desc);

create table if not exists public.zenvik_fleet_worker_runs (
  id uuid primary key default gen_random_uuid(),
  run_id uuid references public.zenvik_fleet_runs(id) on delete cascade,
  worker_key text not null,
  worker_kind text not null,
  source_key text,
  status text not null check (status in ('running','success','partial','failed','skipped')),
  source_count integer not null default 0,
  items_seen integer not null default 0,
  jobs_upserted integer not null default 0,
  error_message text,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  run_metadata jsonb not null default '{}'::jsonb
);
create index if not exists zen_fleet_worker_runs_recent_idx on public.zenvik_fleet_worker_runs (worker_key, started_at desc);

create table if not exists public.zenvik_fleet_jobs (
  id uuid primary key default gen_random_uuid(),
  stable_key text not null unique,
  source_id uuid references public.zenvik_fleet_sources(id) on delete set null,
  source_key text not null,
  source_provider text not null,
  source_name text not null,
  external_id text not null,
  title text not null,
  employer_name text not null,
  region_key text not null,
  country_code text,
  country_name text,
  city text,
  location_text text,
  profession_tags text[] not null default '{}',
  description_text text not null default '',
  employment_type text,
  salary_text text,
  job_url text not null,
  source_url text not null,
  published_at timestamptz,
  published_date_status text not null default 'unknown' check (published_date_status in ('source_verified','unknown')),
  valid_through timestamptz,
  source_status text not null default 'open' check (source_status in ('open','needs_recheck','closed','expired','removed')),
  freshness_status text not null default 'unknown' check (freshness_status in ('fresh','recent','old','unknown','expired')),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  last_verified_at timestamptz,
  next_verify_at timestamptz not null default now(),
  sponsorship_status text not null default 'unknown' check (sponsorship_status in ('unknown','evidence_found','explicitly_offered','explicitly_not_offered','needs_manual_review')),
  sponsorship_evidence jsonb not null default '[]'::jsonb,
  sponsorship_reason text,
  ai_review_status text not null default 'pending_ai_review' check (ai_review_status in ('pending_ai_review','reviewed','rejected','review_failed')),
  ai_relevance_score integer check (ai_relevance_score between 0 and 100),
  ai_review_reason text,
  ai_reviewed_at timestamptz,
  raw_source_hash text,
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists zen_fleet_jobs_feed_idx on public.zenvik_fleet_jobs (ai_review_status, source_status, freshness_status, region_key, country_code, published_at desc);
create index if not exists zen_fleet_jobs_profession_idx on public.zenvik_fleet_jobs using gin (profession_tags);
create index if not exists zen_fleet_jobs_sponsorship_idx on public.zenvik_fleet_jobs (sponsorship_status, source_status, ai_review_status);
create index if not exists zen_fleet_jobs_reverify_idx on public.zenvik_fleet_jobs (next_verify_at) where source_status in ('open','needs_recheck');

-- Employer/agency leads are not vacancies. No contact email is stored here until a separate verification flow exists.
create table if not exists public.zenvik_fleet_employer_leads (
  id uuid primary key default gen_random_uuid(),
  stable_key text not null unique,
  company_name text not null,
  website_url text not null,
  careers_url text,
  country_code text,
  country_name text,
  city text,
  region_key text not null,
  industry_tags text[] not null default '{}',
  discovered_by_worker text,
  discovery_source text not null,
  lead_type text not null check (lead_type in ('employer','agency')),
  contact_email_candidates jsonb not null default '[]'::jsonb,
  contact_email_status text not null default 'not_found' check (contact_email_status in ('not_found','unverified','manually_verified')),
  lead_status text not null default 'new' check (lead_status in ('new','website_checked','careers_found','source_configured','inactive','needs_review')),
  last_checked_at timestamptz,
  next_check_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists zen_fleet_leads_due_idx on public.zenvik_fleet_employer_leads (region_key, next_check_at, lead_status);

create table if not exists public.zenvik_fleet_ai_cache (
  cache_key text primary key,
  operation text not null,
  response_json jsonb not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists zen_fleet_ai_cache_expiry_idx on public.zenvik_fleet_ai_cache (expires_at);

create table if not exists public.zenvik_fleet_ai_usage (
  id bigint generated always as identity primary key,
  provider text not null default 'gemini',
  operation text not null,
  status text not null check (status in ('success','cached','error')),
  duration_ms integer not null default 0,
  estimated_input_chars integer not null default 0,
  estimated_output_chars integer not null default 0,
  estimated_input_tokens integer not null default 0,
  estimated_output_tokens integer not null default 0,
  error_message text,
  created_at timestamptz not null default now()
);
create index if not exists zen_fleet_ai_usage_recent_idx on public.zenvik_fleet_ai_usage (created_at desc, provider, status);

-- Atomic UTC-day limits prevent parallel requests from exceeding the Gemini/fetch budget.
create table if not exists public.zenvik_fleet_daily_budgets (
  budget_date date primary key default (now() at time zone 'utc')::date,
  gemini_calls_used integer not null default 0 check (gemini_calls_used >= 0),
  fetch_requests_used integer not null default 0 check (fetch_requests_used >= 0),
  updated_at timestamptz not null default now()
);

create or replace function public.zenvik_fleet_reserve_budget(p_kind text, p_units integer default 1)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_limit integer;
  v_used integer := 0;
  v_allowed boolean := false;
  v_today date := (now() at time zone 'utc')::date;
begin
  if p_units is null or p_units < 1 or p_units > 10 then
    raise exception 'Invalid budget units';
  end if;
  insert into public.zenvik_fleet_daily_budgets (budget_date) values (v_today) on conflict (budget_date) do nothing;
  if p_kind = 'gemini' then
    select daily_gemini_call_limit into v_limit from public.zenvik_fleet_control where id = true;
    v_limit := coalesce(v_limit, 30);
    update public.zenvik_fleet_daily_budgets
      set gemini_calls_used = gemini_calls_used + p_units, updated_at = now()
      where budget_date = v_today and gemini_calls_used + p_units <= v_limit
      returning gemini_calls_used into v_used;
    v_allowed := found;
    if not v_allowed then select gemini_calls_used into v_used from public.zenvik_fleet_daily_budgets where budget_date = v_today; end if;
  elsif p_kind = 'fetch' then
    select daily_fetch_limit into v_limit from public.zenvik_fleet_control where id = true;
    v_limit := coalesce(v_limit, 400);
    update public.zenvik_fleet_daily_budgets
      set fetch_requests_used = fetch_requests_used + p_units, updated_at = now()
      where budget_date = v_today and fetch_requests_used + p_units <= v_limit
      returning fetch_requests_used into v_used;
    v_allowed := found;
    if not v_allowed then select fetch_requests_used into v_used from public.zenvik_fleet_daily_budgets where budget_date = v_today; end if;
  else
    raise exception 'Unknown budget kind';
  end if;
  return jsonb_build_object('allowed', v_allowed, 'used', coalesce(v_used, 0), 'limit', v_limit, 'date', v_today);
end;
$$;

revoke all on function public.zenvik_fleet_reserve_budget(text, integer) from public, anon, authenticated;
grant execute on function public.zenvik_fleet_reserve_budget(text, integer) to service_role;

-- A database lease prevents duplicate scheduled crawls when cron delivery overlaps.
create table if not exists public.zenvik_fleet_leases (
  lease_key text primary key,
  lease_token uuid not null,
  expires_at timestamptz not null default to_timestamp(0),
  updated_at timestamptz not null default now()
);

create or replace function public.zenvik_fleet_acquire_lease(p_lease_key text, p_ttl_seconds integer default 1200)
returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_token uuid;
  v_expires timestamptz;
begin
  if p_lease_key is null or length(p_lease_key) < 1 or length(p_lease_key) > 100 then raise exception 'Invalid lease key'; end if;
  insert into public.zenvik_fleet_leases (lease_key, lease_token, expires_at)
    values (p_lease_key, gen_random_uuid(), to_timestamp(0)) on conflict (lease_key) do nothing;
  select expires_at into v_expires from public.zenvik_fleet_leases where lease_key = p_lease_key for update;
  if v_expires > now() then return null; end if;
  v_token := gen_random_uuid();
  update public.zenvik_fleet_leases set lease_token = v_token,
    expires_at = now() + make_interval(secs => greatest(60, least(3600, coalesce(p_ttl_seconds, 1200)))),
    updated_at = now() where lease_key = p_lease_key;
  return v_token;
end;
$$;

create or replace function public.zenvik_fleet_release_lease(p_lease_key text, p_lease_token uuid)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare v_rows integer;
begin
  update public.zenvik_fleet_leases set expires_at = to_timestamp(0), updated_at = now()
    where lease_key = p_lease_key and lease_token = p_lease_token;
  get diagnostics v_rows = row_count;
  return v_rows = 1;
end;
$$;

revoke all on function public.zenvik_fleet_acquire_lease(text, integer) from public, anon, authenticated;
revoke all on function public.zenvik_fleet_release_lease(text, uuid) from public, anon, authenticated;
grant execute on function public.zenvik_fleet_acquire_lease(text, integer) to service_role;
grant execute on function public.zenvik_fleet_release_lease(text, uuid) to service_role;

create table if not exists public.zenvik_fleet_events (
  id bigint generated always as identity primary key,
  level text not null check (level in ('info','warning','error','security')),
  event_type text not null,
  worker_key text,
  source_key text,
  message text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists zen_fleet_events_recent_idx on public.zenvik_fleet_events (created_at desc, level);

create table if not exists public.zenvik_fleet_user_cv_refs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  cv_id text not null,
  title text not null,
  filename text,
  role_target text,
  is_active boolean not null default true,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, cv_id)
);
create index if not exists zen_fleet_cv_refs_user_idx on public.zenvik_fleet_user_cv_refs (user_id, is_active);

create table if not exists public.zenvik_fleet_user_job_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  job_id uuid not null references public.zenvik_fleet_jobs(id) on delete cascade,
  action_type text not null check (action_type in ('saved','applied','dismissed','reported_invalid')),
  application_id text,
  action_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, job_id, action_type)
);
create index if not exists zen_fleet_user_actions_idx on public.zenvik_fleet_user_job_actions (user_id, action_type, created_at desc);

-- 100 durable worker profiles = task definitions/configuration, not 100 always-on processes.
with regions(region_key) as (
  values ('eu_ex_cy'),('cyprus'),('uk'),('australia'),('new_zealand')
), roles(profession_key) as (
  values ('bartender'),('barista'),('waiter'),('chef'),('cook'),('housekeeping'),('maintenance_technician'),('electrician'),('plumber'),('f_and_b_supervisor')
)
insert into public.zenvik_fleet_workers (worker_key, worker_kind, region_key, profession_key, enabled, worker_config)
select 'vacancy:' || region_key || ':' || profession_key, 'vacancy_search', region_key, profession_key, true,
       jsonb_build_object('task','collect public vacancies from approved sources only','ai_authority','Gemini supervisor','output','source evidence only')
from regions cross join roles
on conflict (worker_key) do nothing;

with regions(region_key) as (
  values ('eu_ex_cy'),('cyprus'),('uk'),('australia'),('new_zealand')
), tasks(task_key) as (
  values ('source_scout'),('vacancy_classifier'),('freshness_validator'),('deduplicator'),('location_validator'),('role_matcher'),('sponsorship_evidence_auditor'),('permit_pathway_researcher'),('contact_verifier'),('quality_auditor')
)
insert into public.zenvik_fleet_workers (worker_key, worker_kind, region_key, profession_key, enabled, worker_config)
select 'quality:' || region_key || ':' || task_key, task_key, region_key, 'all', true,
       jsonb_build_object('task',task_key,'authority','Gemini supervisor','output','verifiable evidence or manual-review flag')
from regions cross join tasks
on conflict (worker_key) do nothing;

-- One public European feed is enabled as a starter connector. It is an aggregator, not an official employer source.
-- Its output is never enough to confirm sponsorship. Additional sources require admin approval.
insert into public.zenvik_fleet_sources (
  source_key, provider_key, source_name, source_url, region_key, country_codes, profession_tags,
  trust_level, enabled, approved_at, robots_required, crawl_delay_seconds, source_metadata
) values (
  'arbeitnow:public-europe-feed', 'arbeitnow', 'Arbeitnow public job board API',
  'https://www.arbeitnow.com/api/job-board-api', 'eu_ex_cy', '{}',
  array['bartender','barista','waiter','chef','cook','housekeeping','maintenance_technician','electrician','plumber','f_and_b_supervisor'],
  'public_aggregator', true, now(), true, 3600,
  '{"scope_note":"Public Europe-focused aggregator feed. Country coverage is not uniform. Use exact vacancy URLs and source publication timestamps only; this source alone cannot confirm employer sponsorship.","terms_review":"Review provider terms before high-volume or commercial reuse."}'::jsonb
) on conflict (source_key) do nothing;

-- Restrict all new tables; server routes use authenticated user context and the server-only service client.
do $$ declare t text; begin
  foreach t in array array[
    'zenvik_fleet_control','zenvik_fleet_sources','zenvik_fleet_workers','zenvik_fleet_runs',
    'zenvik_fleet_worker_runs','zenvik_fleet_ai_cache','zenvik_fleet_ai_usage','zenvik_fleet_daily_budgets','zenvik_fleet_leases','zenvik_fleet_events'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from public, anon, authenticated', t);
    execute format('grant all on table public.%I to service_role', t);
  end loop;
end $$;

grant usage, select on sequence public.zenvik_fleet_events_id_seq, public.zenvik_fleet_ai_usage_id_seq to service_role;

alter table public.zenvik_fleet_jobs enable row level security;
revoke all on table public.zenvik_fleet_jobs from public, anon, authenticated;
grant select on table public.zenvik_fleet_jobs to authenticated;
create policy zenvik_fleet_jobs_read_reviewed on public.zenvik_fleet_jobs
  for select to authenticated using (
    (select public.private_area_unlocked())
    and ai_review_status = 'reviewed'
    and source_status = 'open'
    and freshness_status in ('fresh','recent')
    and last_seen_at >= now() - interval '14 days'
  );
grant all on table public.zenvik_fleet_jobs to service_role;

alter table public.zenvik_fleet_employer_leads enable row level security;
revoke all on table public.zenvik_fleet_employer_leads from public, anon, authenticated;
grant select on table public.zenvik_fleet_employer_leads to authenticated;
create policy zenvik_fleet_employer_leads_read on public.zenvik_fleet_employer_leads
  for select to authenticated using ((select public.private_area_unlocked()));
grant all on table public.zenvik_fleet_employer_leads to service_role;

alter table public.zenvik_fleet_user_cv_refs enable row level security;
revoke all on table public.zenvik_fleet_user_cv_refs from public, anon, authenticated;
grant select, insert, update, delete on table public.zenvik_fleet_user_cv_refs to authenticated;
create policy zenvik_fleet_user_cv_refs_owner on public.zenvik_fleet_user_cv_refs
  for all to authenticated using (user_id = (select auth.uid()) and (select public.private_area_unlocked())) with check (user_id = (select auth.uid()) and (select public.private_area_unlocked()));
grant all on table public.zenvik_fleet_user_cv_refs to service_role;

alter table public.zenvik_fleet_user_job_actions enable row level security;
revoke all on table public.zenvik_fleet_user_job_actions from public, anon, authenticated;
grant select, insert, update, delete on table public.zenvik_fleet_user_job_actions to authenticated;
create policy zenvik_fleet_user_job_actions_owner on public.zenvik_fleet_user_job_actions
  for all to authenticated using (user_id = (select auth.uid()) and (select public.private_area_unlocked())) with check (user_id = (select auth.uid()) and (select public.private_area_unlocked()));
grant all on table public.zenvik_fleet_user_job_actions to service_role;
