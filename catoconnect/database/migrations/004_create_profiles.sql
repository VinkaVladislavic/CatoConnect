CREATE TABLE public.profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    full_name TEXT NOT NULL,
    campus_id INTEGER,
    career_id INTEGER,

    academic_status TEXT NOT NULL DEFAULT 'student',
    bio TEXT,
    avatar_path TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT profiles_campus_career_fkey
        FOREIGN KEY (campus_id, career_id)
        REFERENCES public.campus_careers(campus_id, career_id),

    CONSTRAINT profiles_academic_data_check
        CHECK (
            (campus_id IS NULL AND career_id IS NULL)
            OR
            (campus_id IS NOT NULL AND career_id IS NOT NULL)
        ),

    CONSTRAINT profiles_academic_status_check
        CHECK (academic_status IN ('student', 'alumni')),

    CONSTRAINT profiles_full_name_check
        CHECK (char_length(trim(full_name)) BETWEEN 1 AND 150),

    CONSTRAINT profiles_bio_check
        CHECK (char_length(bio) <= 500)
);

ALTER TABLE public.profiles
ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_select
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY profiles_update_own
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);