GRANT SELECT ON public.campuses
TO anon, authenticated;

GRANT SELECT ON public.careers
TO anon, authenticated;

GRANT SELECT ON public.campus_careers
TO anon, authenticated;

GRANT SELECT ON public.profiles
TO authenticated;

GRANT UPDATE (
    full_name,
    campus_id,
    career_id,
    bio,
    avatar_path
)
ON public.profiles
TO authenticated;