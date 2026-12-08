ALTER POLICY "Signed-in users read categories" ON public.categories
  USING (auth.uid() IS NOT NULL AND (select public.private_area_unlocked()));