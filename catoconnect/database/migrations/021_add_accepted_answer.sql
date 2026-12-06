ALTER TABLE public.posts
ADD COLUMN accepted_comment_id UUID
REFERENCES public.comments(id)
ON DELETE SET NULL;

GRANT UPDATE (accepted_comment_id)
ON public.posts
TO authenticated;

CREATE OR REPLACE FUNCTION public.validate_accepted_answer()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN

    IF NOT EXISTS (
        SELECT 1
        FROM public.categories
        WHERE id = NEW.category_id
        AND name = 'Preguntas'
    ) THEN

        NEW.accepted_comment_id := NULL;

    END IF;

    IF NEW.accepted_comment_id IS NOT NULL THEN

        IF NOT EXISTS (
            SELECT 1
            FROM public.comments
            WHERE id = NEW.accepted_comment_id
            AND post_id = NEW.id
        ) THEN

            RAISE EXCEPTION
                'El comentario no pertenece a esta publicación';

        END IF;

    END IF;

    RETURN NEW;

END;
$$;

CREATE TRIGGER posts_validate_accepted_answer
BEFORE INSERT OR UPDATE
ON public.posts
FOR EACH ROW
EXECUTE FUNCTION public.validate_accepted_answer();