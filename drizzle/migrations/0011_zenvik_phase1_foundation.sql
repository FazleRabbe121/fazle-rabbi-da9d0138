-- ZENVIK AGENT Phase 1: typed tables, owner-only RLS, CV storage policies.

-- 1. Accounts + profile (role lives in public.user_roles, never here)
CREATE TABLE public.zenvik_users (
  user_id uuid PRIMARY KEY DEFAULT auth.uid(),
  email text NOT NULL,
  display_name text NOT NULL DEFAULT '',
  auth_provider text NOT NULL DEFAULT 'email' CHECK (auth_provider IN ('email','google','lovable','firebase')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','deleted')),
  email_verified boolean NOT NULL DEFAULT false,
  email_verified_at timestamptz,
  default_email_subject text NOT NULL DEFAULT '',
  default_cover_letter text NOT NULL DEFAULT '',
  daily_send_limit integer NOT NULL DEFAULT 40 CHECK (daily_send_limit BETWEEN 1 AND 250),
  min_delay_seconds integer NOT NULL DEFAULT 45 CHECK (min_delay_seconds BETWEEN 10 AND 600),
  headline text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  nationality text NOT NULL DEFAULT '',
  current_country text NOT NULL DEFAULT '',
  setup_wizard_completed boolean NOT NULL DEFAULT false,
  setup_completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.zenvik_users IS 'ZENVIK account profile. Role (user/admin) is read from public.user_roles via has_role(); status and email_verified are backend-written.';
CREATE UNIQUE INDEX zenvik_users_email_lower_idx ON public.zenvik_users (lower(email));
CREATE INDEX zenvik_users_status_idx ON public.zenvik_users (status);

-- Email always comes from the verified sign-in for browser callers.
CREATE OR REPLACE FUNCTION public.zenvik_users_set_email()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' AND auth.uid() IS NOT NULL THEN
    NEW.email := coalesce(auth.jwt() ->> 'email', NEW.email);
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER zenvik_users_set_email BEFORE INSERT ON public.zenvik_users
  FOR EACH ROW EXECUTE FUNCTION public.zenvik_users_set_email();

GRANT SELECT ON public.zenvik_users TO authenticated;
GRANT INSERT (user_id, display_name, auth_provider, default_email_subject, default_cover_letter, daily_send_limit, min_delay_seconds, headline, phone, nationality, current_country, setup_wizard_completed, setup_completed_at, last_login_at)
  ON public.zenvik_users TO authenticated;
GRANT UPDATE (display_name, default_email_subject, default_cover_letter, daily_send_limit, min_delay_seconds, headline, phone, nationality, current_country, setup_wizard_completed, setup_completed_at, last_login_at)
  ON public.zenvik_users TO authenticated;
GRANT ALL ON public.zenvik_users TO service_role;
ALTER TABLE public.zenvik_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY zenvik_users_select_own ON public.zenvik_users FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));
CREATE POLICY zenvik_users_insert_own ON public.zenvik_users FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));
CREATE POLICY zenvik_users_update_own ON public.zenvik_users FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked()))
  WITH CHECK (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));

-- 2. Gmail connections (encrypted tokens: backend only)
CREATE TABLE public.zenvik_user_gmail_connections (
  user_id uuid PRIMARY KEY,
  gmail_address text NOT NULL,
  scopes jsonb NOT NULL DEFAULT '["https://www.googleapis.com/auth/gmail.send"]'::jsonb,
  encrypted_access_token jsonb,
  encrypted_refresh_token jsonb,
  access_token_expires_at bigint NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'disconnected' CHECK (status IN ('connected','expired','revoked','disconnected')),
  last_error text,
  sent_today_count integer NOT NULL DEFAULT 0,
  daily_quota_date date NOT NULL DEFAULT current_date,
  daily_limit integer NOT NULL DEFAULT 40,
  connected_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX zenvik_user_gmail_connections_status_idx ON public.zenvik_user_gmail_connections (status);
GRANT SELECT (user_id, gmail_address, scopes, access_token_expires_at, status, last_error, sent_today_count, daily_quota_date, daily_limit, connected_at, updated_at)
  ON public.zenvik_user_gmail_connections TO authenticated;
GRANT ALL ON public.zenvik_user_gmail_connections TO service_role;
ALTER TABLE public.zenvik_user_gmail_connections ENABLE ROW LEVEL SECURITY;
CREATE POLICY zenvik_gmail_select_own ON public.zenvik_user_gmail_connections FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));

-- 3. Per-user Gemini key (encrypted key: backend only)
CREATE TABLE public.zenvik_user_gemini_configs (
  user_id uuid PRIMARY KEY,
  encrypted_api_key jsonb,
  key_masked text,
  selected_model text NOT NULL DEFAULT 'gemini-4-hydrogen',
  status text NOT NULL DEFAULT 'unconfigured' CHECK (status IN ('unconfigured','connected','invalid','quota_exceeded','error')),
  last_verified_at timestamptz,
  last_tested_at timestamptz,
  last_used_at timestamptz,
  last_error text,
  total_requests integer NOT NULL DEFAULT 0,
  total_errors integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT (user_id, key_masked, selected_model, status, last_verified_at, last_tested_at, last_used_at, last_error, total_requests, total_errors, updated_at)
  ON public.zenvik_user_gemini_configs TO authenticated;
GRANT ALL ON public.zenvik_user_gemini_configs TO service_role;
ALTER TABLE public.zenvik_user_gemini_configs ENABLE ROW LEVEL SECURITY;
CREATE POLICY zenvik_gemini_select_own ON public.zenvik_user_gemini_configs FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));

-- 4. CV metadata
CREATE TABLE public.zenvik_user_cvs (
  id text NOT NULL DEFAULT gen_random_uuid()::text,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL,
  target_role text,
  file_name text NOT NULL,
  mime_type text NOT NULL DEFAULT 'application/pdf',
  file_size_bytes integer NOT NULL DEFAULT 0,
  storage_path text,
  content_sha256 text,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, id)
);
CREATE INDEX zenvik_user_cvs_user_idx ON public.zenvik_user_cvs (user_id, is_default DESC, updated_at DESC);
CREATE UNIQUE INDEX zenvik_user_cvs_one_default_idx ON public.zenvik_user_cvs (user_id) WHERE is_default;

-- 5. Applications
CREATE TABLE public.zenvik_job_applications (
  id text NOT NULL DEFAULT gen_random_uuid()::text,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  job_id text,
  company text NOT NULL,
  position text NOT NULL,
  recipient_email text NOT NULL,
  subject text NOT NULL,
  cover_letter text NOT NULL,
  cv_id text,
  cv_title text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','queued','sending','sent','failed')),
  gmail_message_id text,
  gmail_thread_id text,
  sender_gmail text,
  error_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz,
  PRIMARY KEY (user_id, id)
);
CREATE INDEX zenvik_job_applications_user_status_idx ON public.zenvik_job_applications (user_id, status, created_at DESC);

-- 6. Saved jobs
CREATE TABLE public.zenvik_saved_jobs (
  id text NOT NULL DEFAULT gen_random_uuid()::text,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  job_id text NOT NULL,
  employer text NOT NULL,
  title text NOT NULL,
  country text NOT NULL,
  city text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  application_url text NOT NULL DEFAULT '',
  recipient_email text,
  sponsorship_status text NOT NULL DEFAULT 'unverified',
  verification_status text NOT NULL DEFAULT 'verified',
  saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, id),
  UNIQUE (user_id, job_id)
);
CREATE INDEX zenvik_saved_jobs_user_idx ON public.zenvik_saved_jobs (user_id, saved_at DESC);

-- 7. Job preferences
CREATE TABLE public.zenvik_job_preferences (
  user_id uuid PRIMARY KEY DEFAULT auth.uid(),
  preferred_countries jsonb NOT NULL DEFAULT '[]'::jsonb,
  preferred_cities jsonb NOT NULL DEFAULT '[]'::jsonb,
  job_categories jsonb NOT NULL DEFAULT '[]'::jsonb,
  employment_types jsonb NOT NULL DEFAULT '[]'::jsonb,
  sponsorship_required boolean NOT NULL DEFAULT true,
  relocation_support boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Personal AI memory
CREATE TABLE public.zenvik_personal_ai_memory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  kind text NOT NULL DEFAULT 'memory',
  memory_key text NOT NULL,
  content text NOT NULL DEFAULT '',
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, kind, memory_key)
);

-- 9. ZENVIK recipes (separate from the portfolio Recipe Book)
CREATE TABLE public.zenvik_recipes (
  id text NOT NULL DEFAULT gen_random_uuid()::text,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  category text,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, id)
);
CREATE INDEX zenvik_recipes_user_idx ON public.zenvik_recipes (user_id, updated_at DESC);

-- Owner full access for tables 4-9
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['zenvik_user_cvs','zenvik_job_applications','zenvik_saved_jobs','zenvik_job_preferences','zenvik_personal_ai_memory','zenvik_recipes'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked())) WITH CHECK (user_id = (select auth.uid()) AND (select public.private_area_unlocked()))', t || '_owner_all', t);
  END LOOP;
END $$;

-- 10. Email delivery history (backend-written; owner reads)
CREATE TABLE public.zenvik_email_history (
  id text NOT NULL DEFAULT gen_random_uuid()::text,
  user_id uuid NOT NULL,
  application_id text,
  dedup_key text NOT NULL,
  sender_gmail text NOT NULL,
  recipient_email text NOT NULL,
  company text,
  position text,
  subject text NOT NULL,
  cover_letter_snippet text NOT NULL DEFAULT '',
  cv_id text NOT NULL,
  cv_filename text NOT NULL,
  cv_content_hash text NOT NULL,
  status text NOT NULL CHECK (status IN ('queued','sending','sent','failed')),
  http_status integer,
  gmail_message_id text,
  gmail_thread_id text,
  error_reason text,
  retry_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, id)
);
CREATE INDEX zenvik_email_history_user_dedup_idx ON public.zenvik_email_history (user_id, dedup_key);
CREATE INDEX zenvik_email_history_user_time_idx ON public.zenvik_email_history (user_id, created_at DESC);

-- 11. AI history (backend-written; owner reads and may delete)
CREATE TABLE public.zenvik_ai_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  provider text NOT NULL CHECK (provider IN ('Gemini','OpenAI','Grok','LovableAI','DeterministicFallback')),
  model text NOT NULL,
  operation text NOT NULL,
  prompt_summary text NOT NULL,
  response_summary text NOT NULL,
  latency_ms integer NOT NULL DEFAULT 0,
  status text NOT NULL CHECK (status IN ('success','fallback','error')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX zenvik_ai_history_user_idx ON public.zenvik_ai_history (user_id, created_at DESC);

-- 12. Notifications (backend-written; owner reads, marks read, deletes)
CREATE TABLE public.zenvik_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL DEFAULT 'info' CHECK (type IN ('info','success','warning','error')),
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX zenvik_notifications_user_idx ON public.zenvik_notifications (user_id, read, created_at DESC);

-- 13. Interview sessions (backend-written and graded; owner reads)
CREATE TABLE public.zenvik_interview_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  kind text NOT NULL DEFAULT 'interview',
  title text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('scheduled','in_progress','completed','cancelled')),
  score numeric,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX zenvik_interview_sessions_user_idx ON public.zenvik_interview_sessions (user_id, created_at DESC);

GRANT SELECT ON public.zenvik_email_history, public.zenvik_interview_sessions TO authenticated;
GRANT SELECT, DELETE ON public.zenvik_ai_history TO authenticated;
GRANT SELECT, DELETE ON public.zenvik_notifications TO authenticated;
GRANT UPDATE (read) ON public.zenvik_notifications TO authenticated;
GRANT ALL ON public.zenvik_email_history, public.zenvik_interview_sessions, public.zenvik_ai_history, public.zenvik_notifications TO service_role;
ALTER TABLE public.zenvik_email_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zenvik_interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zenvik_ai_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zenvik_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY zenvik_email_history_select_own ON public.zenvik_email_history FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));
CREATE POLICY zenvik_interview_sessions_select_own ON public.zenvik_interview_sessions FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));
CREATE POLICY zenvik_ai_history_select_own ON public.zenvik_ai_history FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));
CREATE POLICY zenvik_ai_history_delete_own ON public.zenvik_ai_history FOR DELETE TO authenticated
  USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));
CREATE POLICY zenvik_notifications_select_own ON public.zenvik_notifications FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));
CREATE POLICY zenvik_notifications_update_own ON public.zenvik_notifications FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked()))
  WITH CHECK (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));
CREATE POLICY zenvik_notifications_delete_own ON public.zenvik_notifications FOR DELETE TO authenticated
  USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));

-- 14. Guest sessions (backend only: server-enforced timer and cooldown)
CREATE TABLE public.zenvik_guest_sessions (
  guest_id text PRIMARY KEY,
  client_fingerprint text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '180 seconds'),
  duration_seconds integer NOT NULL DEFAULT 180 CHECK (duration_seconds BETWEEN 120 AND 240),
  cooldown_until timestamptz,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','expired','ended')),
  emails_sent_count integer NOT NULL DEFAULT 0,
  ai_requests_count integer NOT NULL DEFAULT 0,
  last_active_at timestamptz NOT NULL DEFAULT now(),
  email_history jsonb NOT NULL DEFAULT '[]'::jsonb
);
CREATE INDEX zenvik_guest_sessions_fp_idx ON public.zenvik_guest_sessions (client_fingerprint, created_at DESC);
GRANT ALL ON public.zenvik_guest_sessions TO service_role;
ALTER TABLE public.zenvik_guest_sessions ENABLE ROW LEVEL SECURITY;

-- 15. Gmail OAuth states (backend only: short-lived, single-use)
CREATE TABLE public.zenvik_oauth_states (
  state_hash text PRIMARY KEY,
  user_id uuid NOT NULL,
  redirect_uri text NOT NULL,
  requested_scopes jsonb NOT NULL DEFAULT '[]'::jsonb,
  platform text NOT NULL DEFAULT 'web' CHECK (platform IN ('web','android')),
  app_deep_link text,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '10 minutes'),
  used_at timestamptz
);
CREATE INDEX zenvik_oauth_states_expires_idx ON public.zenvik_oauth_states (expires_at);
CREATE INDEX zenvik_oauth_states_user_idx ON public.zenvik_oauth_states (user_id);
GRANT ALL ON public.zenvik_oauth_states TO service_role;
ALTER TABLE public.zenvik_oauth_states ENABLE ROW LEVEL SECURITY;

-- 16. Admin settings (single row; admins only)
CREATE TABLE public.zenvik_admin_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  gemini_enabled boolean NOT NULL DEFAULT true,
  openai_enabled boolean NOT NULL DEFAULT false,
  grok_enabled boolean NOT NULL DEFAULT false,
  default_provider text NOT NULL DEFAULT 'Gemini' CHECK (default_provider IN ('Gemini','OpenAI','Grok')),
  gemini_model text NOT NULL DEFAULT 'gemini-4-hydrogen',
  openai_model text NOT NULL DEFAULT '',
  grok_model text NOT NULL DEFAULT '',
  fallback_enabled boolean NOT NULL DEFAULT true,
  rate_limit_per_minute integer NOT NULL DEFAULT 60 CHECK (rate_limit_per_minute BETWEEN 1 AND 10000),
  active_job_sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  last_health_check_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.zenvik_admin_settings TO authenticated;
GRANT ALL ON public.zenvik_admin_settings TO service_role;
ALTER TABLE public.zenvik_admin_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY zenvik_admin_settings_admin_select ON public.zenvik_admin_settings FOR SELECT TO authenticated
  USING (public.has_role((select auth.uid()), 'admin'::public.app_role));
CREATE POLICY zenvik_admin_settings_admin_update ON public.zenvik_admin_settings FOR UPDATE TO authenticated
  USING (public.has_role((select auth.uid()), 'admin'::public.app_role))
  WITH CHECK (public.has_role((select auth.uid()), 'admin'::public.app_role));
INSERT INTO public.zenvik_admin_settings (id) VALUES (true);

-- 17. Audit logs (backend-written; admins read)
CREATE TABLE public.zenvik_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  level text NOT NULL CHECK (level IN ('info','warn','error','security')),
  category text NOT NULL,
  actor_user_id uuid,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX zenvik_audit_logs_time_idx ON public.zenvik_audit_logs (created_at DESC);
CREATE INDEX zenvik_audit_logs_actor_idx ON public.zenvik_audit_logs (actor_user_id);
GRANT SELECT ON public.zenvik_audit_logs TO authenticated;
GRANT ALL ON public.zenvik_audit_logs TO service_role;
ALTER TABLE public.zenvik_audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY zenvik_audit_logs_admin_select ON public.zenvik_audit_logs FOR SELECT TO authenticated
  USING (public.has_role((select auth.uid()), 'admin'::public.app_role));

-- 18. Discovered jobs (shared index: backend-written; signed-in members read)
CREATE TABLE public.zenvik_discovered_jobs (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  source text NOT NULL,
  external_id text NOT NULL,
  employer text NOT NULL,
  title text NOT NULL,
  country text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT '',
  employment_type text NOT NULL DEFAULT '',
  application_url text NOT NULL DEFAULT '',
  recipient_email text,
  sponsorship_status text NOT NULL DEFAULT 'unverified',
  verification_status text NOT NULL DEFAULT 'unverified',
  description text NOT NULL DEFAULT '',
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  discovered_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  UNIQUE (source, external_id)
);
CREATE INDEX zenvik_discovered_jobs_country_idx ON public.zenvik_discovered_jobs (country, discovered_at DESC);
CREATE INDEX zenvik_discovered_jobs_time_idx ON public.zenvik_discovered_jobs (discovered_at DESC);
GRANT SELECT ON public.zenvik_discovered_jobs TO authenticated;
GRANT ALL ON public.zenvik_discovered_jobs TO service_role;
ALTER TABLE public.zenvik_discovered_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY zenvik_discovered_jobs_member_select ON public.zenvik_discovered_jobs FOR SELECT TO authenticated
  USING ((select public.private_area_unlocked()));

-- updated_at upkeep
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['zenvik_users','zenvik_user_gmail_connections','zenvik_user_gemini_configs','zenvik_user_cvs','zenvik_job_applications','zenvik_job_preferences','zenvik_personal_ai_memory','zenvik_recipes','zenvik_email_history','zenvik_interview_sessions','zenvik_admin_settings'] LOOP
    EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at()', t || '_touch', t);
  END LOOP;
END $$;

-- CV files: each account only inside its own {user_id}/ folder
CREATE POLICY "user-cvs owner read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'user-cvs' AND (storage.foldername(name))[1] = (select auth.uid())::text AND (select public.private_area_unlocked()));
CREATE POLICY "user-cvs owner upload" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'user-cvs' AND (storage.foldername(name))[1] = (select auth.uid())::text AND (select public.private_area_unlocked()));
CREATE POLICY "user-cvs owner delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'user-cvs' AND (storage.foldername(name))[1] = (select auth.uid())::text AND (select public.private_area_unlocked()));