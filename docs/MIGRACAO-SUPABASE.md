# Migração: do Lovable Cloud para o seu próprio Supabase

Guia passo a passo para tirar o banco do Lovable Cloud e deixar tudo comandado pelo GitHub.
Depois da migração, o fluxo de trabalho vira só este:

```
abre PR  →  revisa  →  merge na main  →  o GitHub atualiza o banco e o site sozinho
```

## Como as peças se encaixam

| Peça | Onde mora hoje | Onde vai morar |
|---|---|---|
| Código (telas, React) | GitHub, publicado pelo Lovable | GitHub, publicado pela **Vercel** |
| Estrutura do banco (tabelas, regras) | Lovable Cloud | **Supabase próprio**, aplicada pelo GitHub Actions |
| Dados (7 contas, tarefas, conquistas) | Lovable Cloud | **Supabase próprio**, copiados uma vez pelo backup |
| Fotos de avatar | Lovable Cloud | Storage do Supabase próprio |
| IA da rota da Zefa | Chave do Lovable | **Sua chave do Gemini** (Google AI Studio) |

> 🔐 **Regra de ouro:** senhas, tokens e chaves **nunca** vão para o chat, para o código ou para um commit.
> Elas vão só nos campos de "Secrets" do GitHub, do Supabase e da Vercel.

---

## Etapa 1: Criar o projeto no Supabase (15 min)

1. Crie uma conta em **supabase.com**. Use o login do GitHub, assim fica tudo ligado.
2. Clique em **New project**.
   - **Name:** `manual-de-bordo`
   - **Database Password:** clique em *Generate a password* e **guarde num gerenciador de senhas**. Você vai precisar dela nas etapas 2 e 5.
   - **Region:** *South America (São Paulo)*, que fica mais perto das usuárias e deixa o app mais rápido.
3. Espere o projeto ficar pronto (uns 2 minutos).
4. Anote o **id do projeto**: é o trecho do endereço depois de `/project/`.
   Exemplo: `supabase.com/dashboard/project/abcdefghijklmnop` → o id é `abcdefghijklmnop`.

## Etapa 2: Ensinar o GitHub a falar com o Supabase (10 min)

O robô do arquivo `.github/workflows/publicar-supabase.yml` precisa de 3 segredos.

1. Crie um token em **supabase.com/dashboard/account/tokens** → *Generate new token* → nome `github-actions`. Copie o token (ele só aparece uma vez).
2. No GitHub, abra o repositório → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**. Crie os 3:

| Nome | Valor |
|---|---|
| `SUPABASE_ACCESS_TOKEN` | o token do passo 1 |
| `SUPABASE_DB_PASSWORD` | a senha do banco da etapa 1 |
| `SUPABASE_PROJECT_ID` | o id do projeto da etapa 1 |

**Por que segredos?** Eles ficam criptografados. Nem você consegue vê-los depois, só substituir. O robô usa sem mostrar no log.

## Etapa 3: Criar a estrutura do banco novo (5 min)

1. Faça o **merge do PR da migração** na `main`.
2. Abra a aba **Actions** do repositório. O robô **"Publicar no Supabase"** vai rodar sozinho.
   - ✅ Verde: as 7 migrações foram aplicadas e a função de IA foi publicada.
   - ❌ Vermelho: clique nele, abra o passo que falhou e mande o print.
3. Confira no Supabase → **Table Editor**: devem aparecer `profiles`, `tasks`, `achievements`, `quest_progress`, `activity_log`, `user_quests` e `ai_usage`, todas **vazias**.

> ⚠️ **Não clique em "Publish" no Lovable** daqui em diante. O site antigo continua no ar, ligado ao banco antigo, até a troca final (etapa 9).

## Etapa 4: Exportar os dados do Lovable (10 min + espera)

1. No Lovable: **Mais → Database → Manage → Settings → Export data → Database → Export → Start export**.
2. O Lovable manda um e-mail quando terminar. Baixe o arquivo em **Mais → Storage**. Se vier `.zip`, extraia.
3. Coloque o arquivo numa pasta fácil, por exemplo `C:\migracao\backup.backup`.
4. Aproveite e baixe também as **fotos do bucket `avatars`** (Mais → Storage → avatars). Mantenha as pastas: cada pasta tem o id de uma usuária.

**O que vem no backup:** estrutura, dados e as **contas com as senhas criptografadas**. Ninguém precisa trocar de senha.
**O que não vem:** fotos (por isso o passo 4) e segredos (a chave de IA, etapa 7).

> ⏱️ O backup é uma "foto" do momento. O que alguém salvar no app antigo **depois** da exportação não vem junto.
> Faça as etapas 4 a 9 no mesmo dia e, se der, avise as usuárias para não usar o app nesse intervalo.
> O Lovable só permite **uma exportação a cada 24 horas**.

## Etapa 5: Restaurar contas e dados (20 min)

### 5.1 Instalar a ferramenta `pg_restore`

1. Baixe o instalador do PostgreSQL 17 para Windows (EDB) em **postgresql.org/download/windows**.
2. Na instalação, marque **só "Command Line Tools"**. Você não precisa de um banco no seu computador.
3. Abra um **PowerShell novo** e teste:
   ```powershell
   & "C:\Program Files\PostgreSQL\17\bin\pg_restore.exe" --version
   ```

### 5.2 Pegar o endereço de conexão do banco novo

No Supabase, clique em **Connect** (topo da página) → aba **Session pooler** → copie a URI. Ela tem este formato:

```
postgresql://postgres.SEU_ID:[YOUR-PASSWORD]@aws-0-sa-east-1.pooler.supabase.com:5432/postgres
```

Troque `[YOUR-PASSWORD]` pela senha do banco **só no seu terminal**, nunca no chat.

### 5.3 Olhar o que tem no backup (não muda nada)

```powershell
$PG = "C:\Program Files\PostgreSQL\17\bin"
& "$PG\pg_restore.exe" --list C:\migracao\backup.backup > C:\migracao\conteudo.txt
```

Abra `conteudo.txt`: é o "índice" do backup. Procure `TABLE DATA auth users` e `TABLE DATA public tasks`.

### 5.4 Restaurar as contas

```powershell
$DB = "cole-aqui-a-URI-com-a-senha"
& "$PG\pg_restore.exe" --data-only --no-owner --no-privileges --schema=auth --table=users --table=identities -d $DB C:\migracao\backup.backup
```

**O que cada pedaço faz:**
- `--data-only`: só os dados. A estrutura de login o Supabase já tem.
- `--no-owner --no-privileges`: ignora o "dono" e as permissões do banco antigo, que não existem no novo.
- `--schema=auth --table=users --table=identities`: só as contas e os métodos de login.

### 5.5 Limpar os perfis automáticos

No Supabase → **SQL Editor**, cole e rode o conteúdo de `supabase/restauracao/1-antes-dos-dados.sql`.
(O arquivo explica o porquê: o gatilho criou perfis vazios para as contas que acabaram de entrar.)

### 5.6 Restaurar os dados do app

```powershell
& "$PG\pg_restore.exe" --data-only --no-owner --no-privileges --schema=public -d $DB C:\migracao\backup.backup
```

**Se der erro:** copie a mensagem (ela não mostra a sua senha) e mande. Os erros mais prováveis são:
- `unsupported compression` → o `pg_restore` foi instalado sem suporte ao formato zstd.
- `column ... does not exist` em `auth.users` → a versão do login do Supabase novo é diferente da do backup.

Os dois têm solução. Não tente "forçar" com `--clean`, porque essa opção **apaga** tabelas.

## Etapa 6: Fotos e conferência (15 min)

1. Supabase → **Storage** → bucket `avatars` → suba as pastas das fotos **com os mesmos nomes** que vieram do Lovable.
2. Abra `supabase/restauracao/2-depois-dos-dados.sql`, troque `ANTIGO` e `NOVO` pelos endereços indicados no próprio arquivo e rode no **SQL Editor**.
3. Confira o resultado. Tem que bater com o Lovable: **profiles 7, tasks 71, activity_log 44, quest_progress 36, achievements 4**. A última consulta tem que voltar **vazia**.

## Etapa 7: Login seguro e chave da IA (15 min)

**Authentication → Sign In / Providers → Email**
- ✅ *Confirm email* ligado: só entra quem confirmou o e-mail.
- ✅ *Minimum password length*: **8**, e exija letras e números.
- ✅ *Leaked password protection*, se o seu plano tiver: bloqueia senhas que já vazaram na internet. É o aviso que o scanner do Lovable apontou.

**Authentication → URL Configuration**
- *Site URL*: o endereço da Vercel (etapa 8). Volte aqui depois de criar.
- *Redirect URLs*: adicione o endereço da Vercel e `http://localhost:8080` (para testar no VS Code).
  É para onde o link do e-mail de confirmação manda a pessoa. Um endereço fora da lista é bloqueado, o que impede golpes.

**Chave da IA**
1. Crie a chave em **aistudio.google.com** → *Get API key*.
2. Supabase → **Edge Functions → Secrets** → *Add new secret*: nome `GEMINI_API_KEY`, valor a chave.
3. Opcional: `GEMINI_MODEL` com o nome de outro modelo, se quiser trocar sem mexer no código.

**E-mails (fazer logo depois):** o envio de e-mail padrão do Supabase tem limite baixo por hora e serve só para testes.
Para produção, configure um SMTP próprio (por exemplo, Resend ou Brevo) em **Authentication → Emails → SMTP Settings**.

## Etapa 8: Publicar o site na Vercel (10 min)

1. Crie uma conta em **vercel.com** com o GitHub → **Add New → Project** → importe `quest-crew-unlock`.
2. A Vercel reconhece o Vite sozinha. O `vercel.json` do repositório já faz as rotas (`/quests`, `/dashboard`) funcionarem ao recarregar a página.
3. Em **Environment Variables**, adicione os valores do **projeto novo** (Supabase → Project Settings → API Keys / Data API):

| Nome | Valor |
|---|---|
| `VITE_SUPABASE_URL` | Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable key |
| `VITE_SUPABASE_PROJECT_ID` | id do projeto |

   Essas três são **públicas por natureza**: vão para o navegador de qualquer visitante. Quem protege os dados é o RLS, não elas.
4. **Deploy**. Copie o endereço (`algo.vercel.app`) e volte na etapa 7 para preencher a *Site URL* e as *Redirect URLs*.

## Etapa 9: Testar e virar a chave

No endereço da Vercel, numa aba anônima:

- [ ] Entrar com uma conta antiga (mesma senha de antes)
- [ ] As tarefas, conquistas e o avatar dela aparecem
- [ ] Criar uma conta nova → chega o e-mail → o link volta para o site
- [ ] Criar uma quest própria, sair, entrar de novo → ela continua lá
- [ ] Gerar a rota com IA (no 4º pedido do dia aparece o aviso de limite)
- [ ] Concluir uma tarefa → moedas e som

Se tudo passou:
1. Avise as usuárias do endereço novo. Todo mundo vai precisar entrar de novo, porque as sessões não são migradas.
2. Atualize o `.env` do repositório com os valores novos (os mesmos da etapa 8), para o VS Code usar o banco novo.
3. Depois de **uma ou duas semanas** com tudo certo, pause o banco do Lovable Cloud. **Não remova** antes disso: o backup diário dele é a sua rede de segurança.

---

## Depois da migração: o dia a dia

- **Mudou tela?** PR → o robô "Verificar PR" confere se compila → merge → a Vercel publica.
- **Mudou o banco?** Crie a migração em `supabase/migrations/` (com data e hora no nome) → PR → merge → o robô "Publicar no Supabase" aplica.
- **Nunca** altere tabelas direto pelo painel do Supabase. Se mudar lá e não no GitHub, os dois ficam diferentes e a próxima migração pode quebrar.
