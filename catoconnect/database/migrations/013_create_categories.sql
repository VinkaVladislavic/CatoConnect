CREATE TABLE public.categories (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

ALTER TABLE public.categories
ENABLE ROW LEVEL SECURITY;

CREATE POLICY categories_select
ON public.categories
FOR SELECT
TO authenticated
USING (true);

GRANT SELECT ON public.categories
TO authenticated;