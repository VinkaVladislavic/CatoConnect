CREATE TABLE public.space_members (
    space_id UUID NOT NULL
        REFERENCES public.spaces(id)
        ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    PRIMARY KEY (space_id, user_id)
);

CREATE INDEX space_members_user_idx
ON public.space_members (user_id);

ALTER TABLE public.space_members
ENABLE ROW LEVEL SECURITY;

CREATE POLICY space_members_select
ON public.space_members
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY space_members_insert_own
ON public.space_members
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY space_members_delete_own
ON public.space_members
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

GRANT SELECT, INSERT, DELETE
ON public.space_members
TO authenticated;