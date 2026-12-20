-- Registra cada geração por IA para limitar o uso diário por pessoa.
CREATE TABLE public.ai_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ai_usage_user_created_idx ON public.ai_usage (user_id, created_at);

-- RLS ligada e nenhuma política: pelo navegador ninguém lê, cria nem apaga.
-- Só a função generate-tasks acessa, com a chave de serviço do servidor.
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.ai_usage TO service_role;
