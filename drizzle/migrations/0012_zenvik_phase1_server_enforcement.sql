ALTER TABLE public.zenvik_discovered_jobs ADD COLUMN user_id uuid DEFAULT auth.uid();
COMMENT ON TABLE public.zenvik_discovered_jobs IS 'Account-scoped discovered job results. Backend must derive user_id from a verified account; no shared user rows.';
CREATE INDEX zenvik_discovered_jobs_user_idx ON public.zenvik_discovered_jobs (user_id, discovered_at DESC);
CREATE UNIQUE INDEX zenvik_discovered_jobs_user_external_idx ON public.zenvik_discovered_jobs (user_id, source, external_id);
ALTER TABLE public.zenvik_discovered_jobs DROP CONSTRAINT zenvik_discovered_jobs_source_external_id_key;
ALTER POLICY zenvik_discovered_jobs_member_select ON public.zenvik_discovered_jobs
  USING (user_id = (select auth.uid()) AND (select public.private_area_unlocked()));
CREATE OR REPLACE FUNCTION public.zenvik_discovered_jobs_owner_guard()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.user_id IS NULL THEN RAISE EXCEPTION 'Verified account owner required' USING ERRCODE='23502'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER zenvik_discovered_jobs_owner_guard BEFORE INSERT OR UPDATE ON public.zenvik_discovered_jobs
  FOR EACH ROW EXECUTE FUNCTION public.zenvik_discovered_jobs_owner_guard();

ALTER POLICY zenvik_admin_settings_admin_select ON public.zenvik_admin_settings USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
ALTER POLICY zenvik_admin_settings_admin_update ON public.zenvik_admin_settings USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
ALTER POLICY zenvik_audit_logs_admin_select ON public.zenvik_audit_logs USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE OR REPLACE FUNCTION public.zenvik_cv_path_guard()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.storage_path IS NOT NULL AND split_part(NEW.storage_path,'/',1) <> NEW.user_id::text THEN
    RAISE EXCEPTION 'CV storage path must belong to the account' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER zenvik_cv_path_guard BEFORE INSERT OR UPDATE ON public.zenvik_user_cvs
  FOR EACH ROW EXECUTE FUNCTION public.zenvik_cv_path_guard();

CREATE OR REPLACE FUNCTION public.zenvik_guest_timer_guard()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.created_at := clock_timestamp();
    NEW.duration_seconds := 180;
    NEW.expires_at := NEW.created_at + interval '180 seconds';
    NEW.cooldown_until := NEW.expires_at + interval '1800 seconds';
    NEW.last_active_at := NEW.created_at;
  ELSE
    NEW.created_at := OLD.created_at;
    NEW.duration_seconds := OLD.duration_seconds;
    NEW.expires_at := OLD.expires_at;
    NEW.client_fingerprint := OLD.client_fingerprint;
    NEW.cooldown_until := OLD.cooldown_until;
  END IF;
  IF NEW.expires_at <= clock_timestamp() AND NEW.status = 'active' THEN NEW.status := 'expired'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER zenvik_guest_timer_guard BEFORE INSERT OR UPDATE ON public.zenvik_guest_sessions
  FOR EACH ROW EXECUTE FUNCTION public.zenvik_guest_timer_guard();
CREATE OR REPLACE FUNCTION public.zenvik_guest_session_valid(_guest_id text, _client_fingerprint text)
RETURNS boolean LANGUAGE sql VOLATILE SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.zenvik_guest_sessions
    WHERE guest_id = _guest_id AND client_fingerprint = _client_fingerprint
      AND status = 'active' AND expires_at > clock_timestamp());
$$;
REVOKE ALL ON FUNCTION public.zenvik_guest_session_valid(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.zenvik_guest_session_valid(text,text) TO service_role;

CREATE OR REPLACE FUNCTION public.zenvik_oauth_state_timer_guard()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.created_at := clock_timestamp();
    NEW.expires_at := NEW.created_at + interval '10 minutes';
    NEW.used_at := NULL;
  ELSE
    NEW.created_at := OLD.created_at;
    NEW.expires_at := OLD.expires_at;
    NEW.state_hash := OLD.state_hash;
    NEW.user_id := OLD.user_id;
    IF OLD.used_at IS NOT NULL THEN NEW.used_at := OLD.used_at; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER zenvik_oauth_state_timer_guard BEFORE INSERT OR UPDATE ON public.zenvik_oauth_states
  FOR EACH ROW EXECUTE FUNCTION public.zenvik_oauth_state_timer_guard();
CREATE OR REPLACE FUNCTION public.zenvik_consume_oauth_state(_state_hash text)
RETURNS SETOF public.zenvik_oauth_states LANGUAGE sql VOLATILE SET search_path = public AS $$
  UPDATE public.zenvik_oauth_states SET used_at = clock_timestamp()
    WHERE state_hash = _state_hash AND used_at IS NULL AND expires_at > clock_timestamp()
    RETURNING *;
$$;
REVOKE ALL ON FUNCTION public.zenvik_consume_oauth_state(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.zenvik_consume_oauth_state(text) TO service_role;

CREATE TABLE public.zenvik_health_probes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), value text NOT NULL);
GRANT ALL ON public.zenvik_health_probes TO service_role;
ALTER TABLE public.zenvik_health_probes ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.zenvik_health_probe()
RETURNS boolean LANGUAGE plpgsql SET search_path = public AS $$
DECLARE probe_id uuid := gen_random_uuid(); probe_value text := gen_random_uuid()::text; read_value text;
BEGIN
  INSERT INTO public.zenvik_health_probes(id,value) VALUES (probe_id,probe_value);
  SELECT value INTO read_value FROM public.zenvik_health_probes WHERE id=probe_id;
  DELETE FROM public.zenvik_health_probes WHERE id=probe_id;
  RETURN read_value = probe_value;
END $$;
REVOKE ALL ON FUNCTION public.zenvik_health_probe() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.zenvik_health_probe() TO service_role;