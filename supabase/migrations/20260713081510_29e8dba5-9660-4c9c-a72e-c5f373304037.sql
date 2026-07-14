
CREATE OR REPLACE FUNCTION public.claim_admin(_secret text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_count INT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Must be authenticated';
  END IF;

  SELECT count(*) INTO admin_count FROM public.user_roles WHERE role = 'admin';

  -- Bootstrap: first admin is free; otherwise require the shared secret.
  IF admin_count > 0 AND _secret IS DISTINCT FROM 'classpulse-admin' THEN
    RAISE EXCEPTION 'Invalid secret';
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (auth.uid(), 'admin')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN true;
END;
$$;
