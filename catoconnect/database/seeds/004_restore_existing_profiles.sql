INSERT INTO public.profiles (
    id,
    full_name
)
SELECT
    id,
    COALESCE(
        NULLIF(trim(raw_user_meta_data ->> 'nombre'), ''),
        'Usuario'
    )
FROM auth.users
ON CONFLICT (id) DO NOTHING;