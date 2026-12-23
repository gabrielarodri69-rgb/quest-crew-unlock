-- O app salva conquistas do tipo 'weekly_trophy', mas a regra original só
-- aceitava 'daily' e 'weekly'. Resultado: o troféu era recusado pelo banco.
ALTER TABLE public.achievements DROP CONSTRAINT IF EXISTS achievements_achievement_type_check;
ALTER TABLE public.achievements ADD CONSTRAINT achievements_achievement_type_check
  CHECK (achievement_type IN ('daily', 'weekly', 'weekly_trophy'));
