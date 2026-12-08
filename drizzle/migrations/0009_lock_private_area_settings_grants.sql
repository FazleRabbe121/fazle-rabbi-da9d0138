REVOKE ALL ON public.private_area_settings FROM anon, authenticated, public;
REVOKE ALL ON public.private_area_members FROM anon, public;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.private_area_members FROM authenticated;