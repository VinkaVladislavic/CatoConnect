INSERT INTO public.spaces (
    name,
    description,
    type,
    campus_id,
    career_id
)
SELECT
    ca.name,
    'Comunidad universitaria de ' || ca.name,
    'career',
    c.id,
    ca.id
FROM public.campus_careers cc
JOIN public.campuses c
    ON c.id = cc.campus_id
JOIN public.careers ca
    ON ca.id = cc.career_id;

    INSERT INTO public.spaces (
    name,
    description,
    type,
    campus_id,
    subject_id
)
SELECT
    s.name,
    'Comparte apuntes, preguntas y experiencias sobre ' || s.name,
    'subject',
    c.id,
    s.id
FROM public.subjects s
CROSS JOIN public.campuses c
WHERE c.name = 'La Paz';

INSERT INTO public.spaces (
    name,
    description,
    type
)
VALUES
(
    'Programación competitiva',
    'Comparte ejercicios, algoritmos y competencias.',
    'interest'
),
(
    'Vida universitaria',
    'Comparte experiencias y actividades universitarias.',
    'interest'
),
(
    'Arte y cultura',
    'Un espacio para compartir actividades artísticas y culturales.',
    'interest'
),
(
    'Deportes',
    'Encuentra compañeros con intereses deportivos.',
    'interest'
);