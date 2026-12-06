CREATE OR REPLACE FUNCTION public.claim_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public
AS $$ SELECT auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'::public.app_role) $$;
REVOKE EXECUTE ON FUNCTION public.claim_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_admin() TO service_role;
CREATE OR REPLACE FUNCTION public.zen_certificate_write_guard()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public
AS $$
DECLARE old_certificate boolean := false; new_certificate boolean := false;
BEGIN
  IF TG_OP <> 'INSERT' THEN old_certificate := OLD.source = 'workspace' AND OLD.source_id ~ '^users/[^/]+/certificates(/|$)'; END IF;
  IF TG_OP <> 'DELETE' THEN new_certificate := NEW.source = 'workspace' AND NEW.source_id ~ '^users/[^/]+/certificates(/|$)'; END IF;
  IF old_certificate OR new_certificate THEN
    IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
      RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
    END IF;
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER zen_certificate_write_guard BEFORE INSERT OR UPDATE OR DELETE ON public.zen_workspace_documents
FOR EACH ROW EXECUTE FUNCTION public.zen_certificate_write_guard();