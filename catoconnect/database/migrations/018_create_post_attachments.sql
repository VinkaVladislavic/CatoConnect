CREATE TABLE public.post_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    post_id UUID NOT NULL
        REFERENCES public.posts(id)
        ON DELETE CASCADE,

    file_path TEXT NOT NULL UNIQUE,

    position INTEGER NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT attachments_position_check
        CHECK (position BETWEEN 1 AND 5),

    CONSTRAINT attachments_unique_position
        UNIQUE (post_id, position)
);

ALTER TABLE public.post_attachments
ENABLE ROW LEVEL SECURITY;

CREATE POLICY attachments_select
ON public.post_attachments
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY attachments_insert_own
ON public.post_attachments
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.posts p
        WHERE p.id = post_id
        AND p.user_id = auth.uid()
    )
    AND split_part(file_path, '/', 1) = auth.uid()::text
    AND split_part(file_path, '/', 2) = post_id::text
);

CREATE POLICY attachments_delete_own
ON public.post_attachments
FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.posts p
        WHERE p.id = post_id
        AND p.user_id = auth.uid()
    )
);

GRANT SELECT, INSERT, DELETE
ON public.post_attachments
TO authenticated;