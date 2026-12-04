CREATE TABLE public.campuses (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

ALTER TABLE public.campuses
ENABLE ROW LEVEL SECURITY;

CREATE POLICY campuses_select
ON public.campuses
FOR SELECT
TO anon, authenticated
USING (true);