CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    selected_campus INTEGER;
    selected_career INTEGER;
BEGIN
    selected_campus :=
        (NEW.raw_user_meta_data ->> 'campus_id')::INTEGER;

    selected_career :=
        (NEW.raw_user_meta_data ->> 'career_id')::INTEGER;

    IF selected_campus IS NULL OR selected_career IS NULL THEN
        RAISE EXCEPTION 'La sede y la carrera son obligatorias paracompletar el formulario de registro.';
    END IF;

    INSERT INTO public.profiles (
        id,
        full_name,
        campus_id,
        career_id
    )
    VALUES (
        NEW.id,
        trim(NEW.raw_user_meta_data ->> 'nombre'),
        selected_campus,
        selected_career
    );

    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();