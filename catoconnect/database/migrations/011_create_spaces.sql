CREATE TABLE public.spaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name TEXT NOT NULL,

    description TEXT,

    type TEXT NOT NULL,

    campus_id INTEGER
        REFERENCES public.campuses(id),

    career_id INTEGER,

    subject_id INTEGER
        REFERENCES public.subjects(id),

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT spaces_type_check
        CHECK (type IN ('career', 'subject', 'interest')),

    CONSTRAINT spaces_campus_career_fkey
        FOREIGN KEY (campus_id, career_id)
        REFERENCES public.campus_careers(campus_id, career_id),

    CONSTRAINT spaces_academic_check
        CHECK (
            (
                type = 'career'
                AND campus_id IS NOT NULL
                AND career_id IS NOT NULL
                AND subject_id IS NULL
            )
            OR
            (
                type = 'subject'
                AND campus_id IS NOT NULL
                AND subject_id IS NOT NULL
                AND career_id IS NULL
            )
            OR
            (
                type = 'interest'
                AND career_id IS NULL
                AND subject_id IS NULL
            )
        )
);
CREATE UNIQUE INDEX spaces_unique_career
ON public.spaces (campus_id, career_id)
WHERE type = 'career';

CREATE UNIQUE INDEX spaces_unique_subject
ON public.spaces (campus_id, subject_id)
WHERE type = 'subject';

ALTER TABLE public.spaces
ENABLE ROW LEVEL SECURITY;

CREATE POLICY spaces_select
ON public.spaces
FOR SELECT
TO authenticated
USING (true);

GRANT SELECT ON public.spaces
TO authenticated;