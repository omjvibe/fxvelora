-- Allow authenticated users to query admin_users; row access remains restricted by RLS.
GRANT SELECT ON public.admin_users TO authenticated;
