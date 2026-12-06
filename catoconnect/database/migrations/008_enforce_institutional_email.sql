CREATE OR REPLACE FUNCTION public.enforce_ucb_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF NEW.email IS NULL
       OR NEW.email !~* '^[^@[:space:]]+@ucb[.]edu[.]bo$'
    THEN
        RAISE EXCEPTION
            'Solo se permiten correos institucionales @ucb.edu.bo';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER enforce_ucb_email_trg
BEFORE INSERT OR UPDATE OF email
ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.enforce_ucb_email();