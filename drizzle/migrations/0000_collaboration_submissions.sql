CREATE TABLE public.collaboration_submissions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 created_at timestamptz NOT NULL DEFAULT now(),
 name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
 email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
 project_title text NOT NULL CHECK (char_length(project_title) BETWEEN 1 AND 150),
 idea text NOT NULL CHECK (char_length(idea) BETWEEN 10 AND 3000)
);
GRANT ALL ON public.collaboration_submissions TO service_role;
ALTER TABLE public.collaboration_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Server only submissions" ON public.collaboration_submissions FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE INDEX collaboration_submissions_email_created ON public.collaboration_submissions (email, created_at DESC);