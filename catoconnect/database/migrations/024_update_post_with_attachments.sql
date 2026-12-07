CREATE OR REPLACE FUNCTION public.update_post_with_attachments(
    p_post_id UUID,
    p_content TEXT,
    p_category_id INTEGER,
    p_keep_ids UUID[],
    p_new_attachments JSONB
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
    -- Verificar que el usuario sea propietario.
    PERFORM id
    FROM public.posts
    WHERE id = p_post_id
      AND user_id = auth.uid()
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'No tienes permiso para editar esta publicación';
    END IF;

    -- Eliminar los adjuntos que no se conservarán.
    DELETE FROM public.post_attachments
    WHERE post_id = p_post_id
      AND NOT (id = ANY(p_keep_ids));

    -- Registrar las nuevas imágenes.
    INSERT INTO public.post_attachments (
        post_id,
        file_path,
        position
    )
    SELECT
        p_post_id,
        attachment.file_path,
        attachment.position
    FROM jsonb_to_recordset(p_new_attachments)
    AS attachment (
        file_path TEXT,
        position INTEGER
    );

    -- Verificar el límite de imágenes.
    IF (
        SELECT COUNT(*)
        FROM public.post_attachments
        WHERE post_id = p_post_id
    ) > 5 THEN
        RAISE EXCEPTION
            'Solo puedes agregar hasta 5 imágenes';
    END IF;

    -- Evitar publicaciones vacías.
    IF TRIM(COALESCE(p_content, '')) = ''
       AND NOT EXISTS (
           SELECT 1
           FROM public.post_attachments
           WHERE post_id = p_post_id
       )
    THEN
        RAISE EXCEPTION
            'Agrega texto o al menos una imagen';
    END IF;

    -- Actualizar el contenido y la categoría.
    UPDATE public.posts
    SET
        content = p_content,
        category_id = p_category_id
    WHERE id = p_post_id;

END;
$$;

REVOKE EXECUTE ON FUNCTION
public.update_post_with_attachments(
    UUID, TEXT, INTEGER, UUID[], JSONB
)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION
public.update_post_with_attachments(
    UUID, TEXT, INTEGER, UUID[], JSONB
)
TO authenticated;