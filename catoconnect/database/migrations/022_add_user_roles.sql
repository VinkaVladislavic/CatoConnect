ALTER TABLE public.profiles
ADD COLUMN role TEXT NOT NULL DEFAULT 'user'
CHECK (role IN ('user', 'admin'));

REVOKE UPDATE ON public.profiles
FROM PUBLIC, anon, authenticated;

REVOKE UPDATE (role) ON public.profiles
FROM PUBLIC, anon, authenticated;

GRANT UPDATE (
    full_name,
    campus_id,
    career_id,
    bio,
    avatar_path
)
ON public.profiles
TO authenticated;