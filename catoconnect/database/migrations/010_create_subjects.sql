CREATE TABLE public.subjects (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

ALTER TABLE public.subjects
ENABLE ROW LEVEL SECURITY;

CREATE POLICY subjects_select
ON public.subjects
FOR SELECT
TO authenticated
USING (true);

GRANT SELECT ON public.subjects
TO authenticated;