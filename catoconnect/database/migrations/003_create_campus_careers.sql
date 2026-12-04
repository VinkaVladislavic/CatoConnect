CREATE TABLE public.campus_careers (
    campus_id INTEGER NOT NULL,
    career_id INTEGER NOT NULL,

    PRIMARY KEY (campus_id, career_id),

    FOREIGN KEY (campus_id)
        REFERENCES public.campuses(id),

    FOREIGN KEY (career_id)
        REFERENCES public.careers(id)
);

ALTER TABLE public.campus_careers
ENABLE ROW LEVEL SECURITY;

CREATE POLICY campus_careers_select
ON public.campus_careers
FOR SELECT
TO anon, authenticated
USING (true);