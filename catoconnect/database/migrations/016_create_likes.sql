CREATE TABLE public.likes (
    post_id UUID NOT NULL
        REFERENCES public.posts(id)
        ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    PRIMARY KEY (post_id, user_id)
);

ALTER TABLE public.likes
ENABLE ROW LEVEL SECURITY;

CREATE POLICY likes_select
ON public.likes
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY likes_insert_own
ON public.likes
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY likes_delete_own
ON public.likes
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

GRANT SELECT, INSERT, DELETE
ON public.likes
TO authenticated;