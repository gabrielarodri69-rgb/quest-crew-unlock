-- Rode DEPOIS de restaurar as contas (auth) e ANTES de restaurar os dados do app (public).
--
-- Por quê: quando uma conta entra em auth.users, o gatilho on_auth_user_created
-- cria um perfil vazio automaticamente. Ao restaurar as 7 contas, ele cria 7 perfis
-- vazios, e o perfil verdadeiro (do backup) bateria de frente com eles.
-- Então apagamos os perfis automáticos e deixamos o backup trazer os verdadeiros.
TRUNCATE public.profiles;
