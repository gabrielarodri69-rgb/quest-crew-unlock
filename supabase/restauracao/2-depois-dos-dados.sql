-- Rode DEPOIS de restaurar tudo e de subir as fotos de avatar para o bucket "avatars".
--
-- 1. Os links das fotos ainda apontam para o endereço do banco antigo (Lovable).
--    Troque os dois endereços abaixo antes de rodar:
--    ANTIGO = valor de VITE_SUPABASE_URL no .env atual do repositório
--    NOVO   = Project URL do seu projeto (Project Settings > Data API)
UPDATE public.profiles
SET avatar_url = replace(avatar_url, 'https://ANTIGO.supabase.co', 'https://NOVO.supabase.co')
WHERE avatar_url LIKE 'https://ANTIGO.supabase.co/%';

-- 2. Conferência: os números devem bater com o que o Lovable mostrou
--    (profiles 7, tasks 71, activity_log 44, quest_progress 36, achievements 4)
SELECT 'auth.users' AS tabela, count(*) FROM auth.users
UNION ALL SELECT 'profiles', count(*) FROM public.profiles
UNION ALL SELECT 'tasks', count(*) FROM public.tasks
UNION ALL SELECT 'activity_log', count(*) FROM public.activity_log
UNION ALL SELECT 'quest_progress', count(*) FROM public.quest_progress
UNION ALL SELECT 'achievements', count(*) FROM public.achievements;

-- 3. Toda conta precisa ter perfil (deve voltar 0 linhas)
SELECT u.id, u.email FROM auth.users u
LEFT JOIN public.profiles p ON p.user_id = u.id
WHERE p.user_id IS NULL;
