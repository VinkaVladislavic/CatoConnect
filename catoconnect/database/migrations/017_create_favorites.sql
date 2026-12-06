CREATE TABLE public.favorites (
    post_id UUID NOT NULL
        REFERENCES public.posts(id)
        ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    PRIMARY KEY (post_id, user_id)
);

CREATE INDEX favorites_user_idx
ON public.favorites (user_id);

ALTER TABLE public.favorites
ENABLE ROW LEVEL SECURITY;

CREATE POLICY favorites_select_own
ON public.favorites
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY favorites_insert_own
ON public.favorites
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY favorites_delete_own
ON public.favorites
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

GRANT SELECT, INSERT, DELETE
ON public.favorites
TO authenticated;