CREATE TABLE public.comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    post_id UUID NOT NULL
        REFERENCES public.posts(id)
        ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    content TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT comments_content_check
        CHECK (char_length(trim(content)) BETWEEN 1 AND 1000)
);

CREATE INDEX comments_post_idx
ON public.comments (post_id, created_at);

ALTER TABLE public.comments
ENABLE ROW LEVEL SECURITY;

CREATE POLICY comments_select
ON public.comments
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY comments_insert_own
ON public.comments
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY comments_delete_own
ON public.comments
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

GRANT SELECT, INSERT, DELETE
ON public.comments
TO authenticated;