-- 1. Server-side passcode: the hash lives in a table no browser role can read.
CREATE TABLE public.private_area_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  passcode_sha256 text NOT NULL
);
GRANT ALL ON public.private_area_settings TO service_role;
ALTER TABLE public.private_area_settings ENABLE ROW LEVEL SECURITY;
INSERT INTO public.private_area_settings (id, passcode_sha256)
VALUES (true, 'a069dec54ebdf0bf3dd969da19c6e5b6b5aae96d43f3ea4f51eca5edc1c473be');

-- 2. Accounts that have proven the passcode to the server.
CREATE TABLE public.private_area_members (
  user_id uuid PRIMARY KEY,
  unlocked_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.private_area_members TO authenticated;
GRANT ALL ON public.private_area_members TO service_role;
ALTER TABLE public.private_area_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read own unlock" ON public.private_area_members
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.private_area_unlocked()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  select exists (select 1 from public.private_area_members where user_id = auth.uid())
$$;
REVOKE EXECUTE ON FUNCTION public.private_area_unlocked() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.private_area_unlocked() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.unlock_private_area(_code text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR _code IS NULL OR _code !~ '^[0-9]{4}$' THEN RETURN false; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.private_area_settings
    WHERE passcode_sha256 = encode(sha256(convert_to('frabbi:' || _code, 'UTF8')), 'hex')
  ) THEN RETURN false; END IF;
  INSERT INTO public.private_area_members (user_id) VALUES (auth.uid()) ON CONFLICT (user_id) DO NOTHING;
  RETURN true;
END $$;
REVOKE EXECUTE ON FUNCTION public.unlock_private_area(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.unlock_private_area(text) TO authenticated, service_role;

-- 3. Recipes and recipe pictures need the server-verified unlock as well as ownership.
ALTER POLICY "Users read own recipes" ON public.recipes USING (user_id = auth.uid() AND (select public.private_area_unlocked()));
ALTER POLICY "Users insert own recipes" ON public.recipes WITH CHECK (user_id = auth.uid() AND (select public.private_area_unlocked()));
ALTER POLICY "Users update own recipes" ON public.recipes USING (user_id = auth.uid() AND (select public.private_area_unlocked())) WITH CHECK (user_id = auth.uid() AND (select public.private_area_unlocked()));
ALTER POLICY "Users delete own recipes" ON public.recipes USING (user_id = auth.uid() AND (select public.private_area_unlocked()));

ALTER POLICY "Users read own recipe images" ON storage.objects USING (bucket_id = 'recipe-images' AND (storage.foldername(name))[1] = auth.uid()::text AND (select public.private_area_unlocked()));
ALTER POLICY "Users upload own recipe images" ON storage.objects WITH CHECK (bucket_id = 'recipe-images' AND (storage.foldername(name))[1] = auth.uid()::text AND (select public.private_area_unlocked()));
ALTER POLICY "Users update own recipe images" ON storage.objects USING (bucket_id = 'recipe-images' AND (storage.foldername(name))[1] = auth.uid()::text AND (select public.private_area_unlocked()));
ALTER POLICY "Users delete own recipe images" ON storage.objects USING (bucket_id = 'recipe-images' AND (storage.foldername(name))[1] = auth.uid()::text AND (select public.private_area_unlocked()));
ALTER POLICY "zenvik_documents_owner" ON storage.objects
  USING (bucket_id = 'zenvik-documents' AND (storage.foldername(name))[1] = auth.uid()::text AND (select public.private_area_unlocked()))
  WITH CHECK (bucket_id = 'zenvik-documents' AND (storage.foldername(name))[1] = auth.uid()::text AND (select public.private_area_unlocked()));

-- 4. Same rule for every owner-scoped ZENVIK table.
DO $$
DECLARE p record; gate text := '(user_id = auth.uid() AND (select public.private_area_unlocked()))';
BEGIN
  FOR p IN SELECT tablename, policyname, qual, with_check FROM pg_policies
           WHERE schemaname = 'public' AND tablename LIKE 'zen\_%'
             AND coalesce(qual, '(user_id = auth.uid())') = '(user_id = auth.uid())'
             AND coalesce(with_check, '(user_id = auth.uid())') = '(user_id = auth.uid())'
  LOOP
    EXECUTE format('ALTER POLICY %I ON public.%I %s %s', p.policyname, p.tablename,
      CASE WHEN p.qual IS NOT NULL THEN 'USING ' || gate ELSE '' END,
      CASE WHEN p.with_check IS NOT NULL THEN 'WITH CHECK ' || gate ELSE '' END);
  END LOOP;
END $$;

-- 5. Role checks: only for the caller's own account, never for signed-out visitors.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
      and (_user_id = auth.uid() or coalesce(auth.role(), '') = 'service_role')
  )
$$;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE roles && array['public', 'anon']::name[] AND concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\(') THEN
    RAISE EXCEPTION 'a policy that calls has_role still applies to anon: add to authenticated before this revoke';
  END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;