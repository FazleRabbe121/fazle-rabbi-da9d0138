CREATE TABLE public.zen_workspace_documents (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL DEFAULT auth.uid(), source text NOT NULL DEFAULT 'workspace', source_id text NOT NULL, data jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id,source,source_id));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.zen_workspace_documents TO authenticated;
GRANT ALL ON public.zen_workspace_documents TO service_role;
ALTER TABLE public.zen_workspace_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY zen_workspace_owner ON public.zen_workspace_documents FOR ALL TO authenticated USING (user_id=auth.uid()) WITH CHECK(user_id=auth.uid());
CREATE TRIGGER zen_workspace_touch BEFORE UPDATE ON public.zen_workspace_documents FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TABLE public.zen_oauth_states (state_hash text PRIMARY KEY,user_id uuid NOT NULL, data jsonb NOT NULL, expires_at timestamptz NOT NULL DEFAULT now()+interval '10 minutes',created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.zen_oauth_states TO service_role;
ALTER TABLE public.zen_oauth_states ENABLE ROW LEVEL SECURITY;