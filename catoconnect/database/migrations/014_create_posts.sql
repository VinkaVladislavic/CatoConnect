CREATE TABLE public.posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    space_id UUID
        REFERENCES public.spaces(id)
        ON DELETE CASCADE,

    category_id INTEGER NOT NULL
        REFERENCES public.categories(id),

    content TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT posts_content_check
        CHECK (char_length(trim(content)) BETWEEN 1 AND 3000)
);

CREATE INDEX posts_user_idx
ON public.posts (user_id);

CREATE INDEX posts_space_created_idx
ON public.posts (space_id, created_at DESC);

CREATE TRIGGER posts_set_updated_at
BEFORE UPDATE ON public.posts
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.posts
ENABLE ROW LEVEL SECURITY;

CREATE POLICY posts_select
ON public.posts
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY posts_insert_own
ON public.posts
FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = user_id
    AND (
        space_id IS NULL
        OR EXISTS (
            SELECT 1
            FROM public.space_members sm
            WHERE sm.space_id = posts.space_id
            AND sm.user_id = auth.uid()
        )
    )
);

CREATE POLICY posts_update_own
ON public.posts
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY posts_delete_own
ON public.posts
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

GRANT SELECT, INSERT, DELETE
ON public.posts
TO authenticated;

REVOKE UPDATE ON public.posts
FROM authenticated;

GRANT UPDATE (content, category_id)
ON public.posts
TO authenticated;