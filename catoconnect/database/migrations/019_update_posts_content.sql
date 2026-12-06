ALTER TABLE public.posts
DROP CONSTRAINT posts_content_check;

ALTER TABLE public.posts
ADD CONSTRAINT posts_content_check
CHECK (char_length(trim(content)) <= 3000);