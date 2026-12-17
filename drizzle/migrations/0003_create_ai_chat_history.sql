CREATE TABLE public.ai_chat_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL DEFAULT 'புதிய உரையாடல்',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE public.ai_chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES public.ai_chat_threads(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX ai_chat_threads_user_updated_idx ON public.ai_chat_threads (user_id, updated_at DESC);
CREATE INDEX ai_chat_messages_thread_created_idx ON public.ai_chat_messages (thread_id, created_at ASC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_chat_threads TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.ai_chat_messages TO authenticated;
GRANT ALL ON public.ai_chat_threads, public.ai_chat_messages TO service_role;

ALTER TABLE public.ai_chat_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own AI chat threads"
ON public.ai_chat_threads FOR SELECT TO authenticated
USING (user_id = (select auth.uid()));

CREATE POLICY "Users can create their own AI chat threads"
ON public.ai_chat_threads FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update their own AI chat threads"
ON public.ai_chat_threads FOR UPDATE TO authenticated
USING (user_id = (select auth.uid()))
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can delete their own AI chat threads"
ON public.ai_chat_threads FOR DELETE TO authenticated
USING (user_id = (select auth.uid()));

CREATE POLICY "Users can view messages in their own AI chat threads"
ON public.ai_chat_messages FOR SELECT TO authenticated
USING (thread_id IN (SELECT id FROM public.ai_chat_threads WHERE user_id = (select auth.uid())));

CREATE POLICY "Users can add messages to their own AI chat threads"
ON public.ai_chat_messages FOR INSERT TO authenticated
WITH CHECK (thread_id IN (SELECT id FROM public.ai_chat_threads WHERE user_id = (select auth.uid())));

CREATE POLICY "Users can delete messages in their own AI chat threads"
ON public.ai_chat_messages FOR DELETE TO authenticated
USING (thread_id IN (SELECT id FROM public.ai_chat_threads WHERE user_id = (select auth.uid())));