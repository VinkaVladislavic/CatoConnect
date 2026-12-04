INSERT INTO public.campus_careers (
    campus_id,
    career_id
)
SELECT
    campuses.id,
    careers.id
FROM public.campuses
CROSS JOIN public.careers
WHERE campuses.name = 'La Paz'
AND careers.name = 'Ingeniería de Sistemas';