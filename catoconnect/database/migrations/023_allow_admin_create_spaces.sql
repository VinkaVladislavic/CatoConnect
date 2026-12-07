CREATE POLICY spaces_insert_admin
ON public.spaces
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
        AND role = 'admin'
    )
);

GRANT INSERT ON public.spaces
TO authenticated;