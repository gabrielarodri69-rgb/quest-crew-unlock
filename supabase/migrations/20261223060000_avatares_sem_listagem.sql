-- Antes: qualquer pessoa (até sem login) podia LISTAR todos os arquivos de avatar,
-- vendo os ids de todas as usuárias nos nomes das pastas.
-- Agora: cada pessoa só enxerga a própria pasta. As fotos continuam abrindo
-- pelo link público, porque o bucket "avatars" é público (o link não depende desta regra).
-- A regra de leitura da própria pasta é necessária porque o envio usa upsert.
DROP POLICY IF EXISTS "Anyone can view avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own avatar files" ON storage.objects;
CREATE POLICY "Users can view their own avatar files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
