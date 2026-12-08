# Transferência de contas e rotinas de manutenção

Guia para passar o AnatoMatch (Anato Games) da conta pessoal de quem o
desenvolveu para a conta do projeto e para os professores responsáveis, e para
manter o site funcionando depois disso.

> **Nunca coloque senhas, chaves ou o conteúdo do `.env.local` neste arquivo**
> (ele vai para o Git). Segredos ficam só na Vercel e num gerenciador de senhas.

## Sumário

1. [Mapa dos serviços](#1-mapa-dos-serviços)
2. [Princípios](#2-princípios)
3. [Preparação](#3-preparação)
4. [Migração, serviço por serviço](#4-migração-serviço-por-serviço)
5. [Troca de segredos ao final](#5-troca-de-segredos-ao-final)
6. [Checklist de verificação](#6-checklist-de-verificação)
7. [Variáveis de ambiente (referência)](#7-variáveis-de-ambiente-referência)
8. [Ativar a coleta de dados (após o CEP)](#8-ativar-a-coleta-de-dados-após-o-cep)
9. [Rotinas de manutenção](#9-rotinas-de-manutenção)
10. [Procedimentos eventuais](#10-procedimentos-eventuais)

---

## 1. Mapa dos serviços

| Serviço | Para que serve no projeto | Onde fica | Depende de |
| :--- | :--- | :--- | :--- |
| **Proton Mail** (`anatogames.ufj@proton.me`) | Conta central do projeto: login e recuperação de senha de todos os outros serviços; e-mail de contato da Política de Privacidade (LGPD) | account.proton.me | — |
| **Conta Google do projeto** (criada com o e-mail do Proton) | Dona do projeto no Google Cloud (login com Google) | console.cloud.google.com | Proton |
| **GitHub** | Código-fonte; a Vercel publica a partir dele | github.com | — |
| **Vercel** | Hospedagem, variáveis de ambiente, deploys, **Vercel Blob** (imagens dos termos) | vercel.com/dashboard | GitHub |
| **TiDB Cloud** | Banco de dados (contas, progresso, ranking, métricas) | tidbcloud.com | — |
| **Google Cloud – OAuth** | "Entrar com Google" | console.cloud.google.com → APIs e serviços → Credenciais | Conta Google |
| **PostHog** | Métricas de uso do site (páginas, cliques, gravações) e aba "Uso do site" do `/admin` | us.posthog.com | — |

Pontos de atenção que costumam passar despercebidos:

- **As imagens dos jogos estão no Vercel Blob** (URLs
  `*.public.blob.vercel-storage.com` em `src/games/content/termos.json`). Se o
  armazenamento (store) for apagado ou ficar numa conta à qual ninguém tem
  acesso, os jogos ficam sem imagens.
- **A pasta `db/` (esquema e migrações do banco) está no `.gitignore`.** Ela
  não vai junto com o repositório: entregue os arquivos aos professores
  separadamente ou passe a versioná-la (ela não contém segredos nem dados).
- **O mesmo banco é usado em produção e em desenvolvimento.** Cuidado com
  testes locais (ver `NEXT_PUBLIC_METRICAS_EM_DEV` na seção 7).

## 2. Princípios

1. **Tudo em nome do projeto, nada em conta pessoal.** O e-mail do Proton é o
   dono de cada serviço. Pessoas (professores, estudantes) entram como
   membros/administradores.
2. **Sempre pelo menos duas pessoas com acesso de dono** em cada serviço (a
   conta do projeto + um professor, ou dois professores). Assim, se alguém
   sair da universidade ou perder o acesso, o projeto não fica órfão.
3. **Segredos só em dois lugares:** nas variáveis de ambiente da Vercel e num
   gerenciador de senhas compartilhado (por exemplo, Proton Pass ou
   Bitwarden). Não mande por WhatsApp, e-mail ou documento.
4. **Autenticação em dois fatores (2FA) em tudo**, com os códigos de
   recuperação guardados no gerenciador de senhas.
5. **Quem sai do projeto perde o acesso:** ao final da transferência, a conta
   pessoal do desenvolvedor é removida dos serviços e os segredos que ele
   conhecia são trocados (seção 5).

## 3. Preparação

- [ ] Conta do Proton criada, com 2FA e códigos de recuperação guardados.
- [ ] Conta Google criada com o e-mail do Proton ("usar meu endereço de e-mail
      atual"), com 2FA.
- [ ] Gerenciador de senhas do projeto criado e compartilhado com os
      professores.
- [ ] Professores com conta no GitHub (e, se forem administrar, na Vercel,
      TiDB Cloud e PostHog).
- [ ] Combinar uma data para a migração: durante alguns minutos o login pode
      falhar (troca de segredos) e é melhor que seja num horário de pouco uso.

## 4. Migração, serviço por serviço

A ordem abaixo evita que algo pare no meio do caminho. Os nomes dos menus
podem mudar com o tempo; se não encontrar, procure na documentação do serviço.

### 4.1 GitHub (repositório)

Recomendado: criar uma **organização** no GitHub (gratuita) com a conta do
projeto e os professores como *Owners*, e transferir o repositório para ela.

1. Crie a organização (github.com → *Your organizations* → *New
   organization*, plano Free) e convide os professores como *Owner*.
2. No repositório: *Settings* → *General* → *Danger Zone* → **Transfer
   ownership** → escolha a organização.
3. Na Vercel, confira se a integração com o Git continua ligada (projeto →
   *Settings* → *Git*). Se não, reconecte ao repositório no novo endereço.
4. Em cada computador que trabalha no projeto, atualize o endereço:
   ```bash
   git remote set-url origin git@github.com:<organizacao>/anato-games-prototipo.git
   ```
   (o GitHub redireciona o endereço antigo por um tempo, mas não conte com isso.)

### 4.2 Vercel (hospedagem, variáveis e imagens)

Há dois caminhos. Antes de começar, **anote (no gerenciador de senhas) todas
as variáveis de ambiente** do projeto (*Settings* → *Environment Variables*),
de cada ambiente (*Production*, *Preview*, *Development*).

**Caminho A – transferir o projeto (preferível):** projeto → *Settings* →
*General* → **Transfer Project** → escolha a conta ou time de destino (que deve
pertencer à conta do projeto). Confira na tela se o **Blob store** é
transferido junto; se a Vercel oferecer, transfira.

**Caminho B – recriar na conta do projeto:** importe o repositório na conta
nova (*Add New* → *Project*), cadastre todas as variáveis de novo e crie um
Blob store. Neste caminho as imagens precisam ser copiadas para o novo store
e **as URLs em `src/games/content/termos.json` precisam ser atualizadas**.

Depois de qualquer um dos caminhos:

- [ ] Se o endereço público mudou (por exemplo, outro `*.vercel.app`),
      atualize o redirecionamento no Google (4.4) e a variável `NEXTAUTH_URL`.
- [ ] Em *Settings* → *Environment Variables*, confira se a opção de expor as
      variáveis de sistema (**Automatically expose System Environment
      Variables**) está ligada: o site usa `VERCEL_ENV` para separar
      `production` de `preview` nas métricas.
- [ ] O plano gratuito (Hobby) da Vercel é para uso pessoal e não comercial e
      tem limites de uso. Para um projeto acadêmico sem fins lucrativos isso
      tende a bastar, mas confira os termos e, se a universidade tiver um time
      institucional na Vercel, prefira ele.

### 4.3 TiDB Cloud (banco de dados)

1. Na organização do TiDB Cloud: *Organization Settings* → *Users* →
   **Invite**, convide a conta do projeto e os professores com o papel de
   **Owner** da organização.
2. Entre com a conta do projeto e confira se vê o cluster e consegue abrir o
   *SQL Editor*.
3. Remova a conta pessoal do desenvolvedor da organização.
4. Troque a senha do usuário do banco usado no `DATABASE_URL` (seção 5).

### 4.4 Google Cloud (login com Google)

1. No projeto do Google Cloud: *IAM e administrador* → *IAM* → **Permitir
   acesso**, adicione a conta Google do projeto e os professores com o papel
   **Proprietário** (*Owner*).
2. Em *APIs e serviços* → *Tela de consentimento OAuth* (ou *Google Auth
   Platform* → *Branding*): troque o **e-mail de suporte ao usuário** e o
   **contato do desenvolvedor** para `anatogames.ufj@proton.me`.
3. Confira o **status de publicação**: deve estar **"Em produção"**. Em modo
   "Teste", só os usuários de teste cadastrados conseguem entrar.
4. Em *Credenciais* → cliente OAuth do site, confira os **URIs de
   redirecionamento autorizados**:
   - `https://<dominio-de-producao>/api/auth/callback/google`
   - `http://localhost:3000/api/auth/callback/google` (desenvolvimento)
5. Remova a conta pessoal do desenvolvedor do IAM.
6. Troque o segredo do cliente (seção 5).

### 4.5 PostHog (métricas de uso)

1. *Settings* → *Organization* → *Members* → **Invite**, convide a conta do
   projeto e os professores como **Admin**.
2. Passe a posse da organização (*Owner*) para a conta do projeto (em
   *Members*, no menu do membro). Só então a conta pessoal pode sair.
3. **A chave pessoal (`POSTHOG_API_KEY_PESSOAL`) pertence a quem a criou** e
   deixa de funcionar quando essa pessoa sai. Com a conta do projeto, crie uma
   nova: *Settings* → *User* → *Personal API keys* → **Create**, com acesso
   somente ao projeto do AnatoMatch e apenas o escopo **`query:read`**.
   Coloque-a na Vercel (seção 7) e faça um redeploy.
4. A chave do projeto (`NEXT_PUBLIC_POSTHOG_KEY`, `phc_...`) e o
   `POSTHOG_PROJECT_ID` **não mudam** com a transferência.

### 4.6 Painel `/admin`

O acesso ao painel é dado pelo banco (coluna `admin` da tabela `pessoa`):

1. O professor entra no site com a conta Google dele pelo menos uma vez.
2. No *SQL Editor* do TiDB:
   ```sql
   UPDATE pessoa SET admin = 1 WHERE email = 'email.do.professor@exemplo';
   ```
3. O professor sai e entra de novo no site; o item "Painel admin" aparece no
   menu da conta.
4. Para remover o acesso de alguém: `UPDATE pessoa SET admin = 0 WHERE email = '...';`

## 5. Troca de segredos ao final

Quem desenvolveu o projeto conhece os segredos atuais. Ao final da
transferência, troque-os. Depois de cada troca: atualize a variável na Vercel
(*Production* e *Preview*) e faça um **Redeploy**.

| Segredo | Como gerar o novo | Efeito da troca |
| :--- | :--- | :--- |
| `NEXTAUTH_SECRET` | `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` | Todo mundo é deslogado uma vez. Nada se perde. |
| `GOOGLE_CLIENT_SECRET` | Google Cloud → *Credenciais* → cliente OAuth → **Adicionar segredo**; atualize a Vercel; depois **desative e exclua** o antigo | Nenhum, se feito nessa ordem. |
| Senha do banco (dentro do `DATABASE_URL`) | TiDB Cloud → cluster → *Connect* / *Reset password* | O site para de acessar o banco até o redeploy com a URL nova. Faça em sequência. |
| `POSTHOG_API_KEY_PESSOAL` | Seção 4.5, passo 3; depois apague a chave antiga | Nenhum. |
| `METRICAS_SAL` | `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` | **Ver abaixo.** |

**Sobre o `METRICAS_SAL`:** é o segredo que transforma a identidade das pessoas
no pseudônimo das métricas. Trocar depois que a coleta começou separa os dados
antigos dos novos (a mesma pessoa vira "outra"). Portanto:

- **Se a coleta ainda não foi ativada** (seção 8): troque agora, junto com os
  outros segredos.
- **Se a coleta já estiver ativa:** não troque. Garanta apenas que quem saiu
  não tem mais acesso ao banco nem à Vercel.

## 6. Checklist de verificação

Depois da migração e da troca de segredos, em uma janela anônima do navegador:

- [ ] O site abre e os quatro jogos mostram as imagens.
- [ ] "Entrar" com Google funciona (conta nova e conta antiga).
- [ ] O desafio Diário salva o resultado e aparece no ranking.
- [ ] O professor vê o "Painel admin" e as duas abas carregam. A aba "Uso do
      site" não mostra erro de chave do PostHog.
- [ ] A Política de Privacidade mostra o e-mail de contato correto.
- [ ] Um novo push no repositório gera um deploy na Vercel.
- [ ] A conta pessoal do desenvolvedor não aparece mais como membro em nenhum
      serviço (GitHub, Vercel, TiDB, Google Cloud, PostHog).

## 7. Variáveis de ambiente (referência)

Ficam na Vercel (*Settings* → *Environment Variables*) e, para desenvolvimento,
no `.env.local` (modelo em `.env.example`; **nunca versione o `.env.local`**).
Variáveis `NEXT_PUBLIC_*` entram no build: mudar o valor exige um **redeploy**.

| Variável | Origem | Pode trocar? |
| :--- | :--- | :--- |
| `DATABASE_URL` | TiDB Cloud → cluster → *Connect* | Sim (troca de senha) |
| `NEXTAUTH_SECRET` | Gerado (seção 5) | Sim (desloga todo mundo) |
| `NEXTAUTH_URL` | Endereço público do site | Quando o domínio mudar |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google Cloud → *Credenciais* | Sim |
| `METRICAS_SAL` | Gerado (seção 5) | **Só antes de ativar a coleta** |
| `NEXT_PUBLIC_COLETA_AUTORIZADA` | `true` só após aprovação do CEP (seção 8) | — |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog → *Settings* → *Project* (`phc_...`) | Raramente |
| `NEXT_PUBLIC_POSTHOG_REGIAO` | `us` ou `eu` (região do projeto PostHog) | Não |
| `POSTHOG_API_KEY_PESSOAL` | PostHog → *Personal API keys* (`phx_...`, `query:read`) | Sim |
| `POSTHOG_PROJECT_ID` | PostHog → *Settings* → *Project* (número) | Não |
| `BLOB_READ_WRITE_TOKEN` | Criada pela Vercel ao conectar o Blob store ao projeto | Automática |
| `NEXT_PUBLIC_MODO_DEV` | Só desenvolvimento. **Nunca `true` em produção** | — |
| `NEXT_PUBLIC_METRICAS_EM_DEV` | Só desenvolvimento. `true` faz o `npm run dev` coletar no banco compartilhado | — |

## 8. Ativar a coleta de dados (após o CEP)

Enquanto `NEXT_PUBLIC_COLETA_AUTORIZADA` não for `true`, o site **não coleta
nada para pesquisa**: não grava partidas no banco, não usa o PostHog e não pede
o vínculo (estudante, curso, período). Os jogos, o login e o ranking funcionam
normalmente, e o `/admin` mostra um aviso explicando isso.

Para ativar, **somente depois da aprovação do Comitê de Ética em Pesquisa**:

1. Se for trocar o `METRICAS_SAL` (seção 5), faça isso **antes**.
2. Vercel → *Settings* → *Environment Variables* →
   `NEXT_PUBLIC_COLETA_AUTORIZADA` = `true`, no ambiente **Production**.
3. *Deployments* → último deploy de produção → **Redeploy**.
4. Registre, junto à documentação da pesquisa, a **data e hora da ativação** e
   o **número do parecer do CEP**. Dados anteriores a essa data não fazem
   parte do estudo.
5. Confira:
   - o aviso amarelo sumiu do `/admin`;
   - ao entrar no site, o formulário de vínculo aparece;
   - depois de jogar uma partida, ela aparece na aba "Dados do sistema"
     (filtro de ambiente `production`);
   - no PostHog (*Activity*), chegam eventos com `ambiente = production`.

Para pausar a coleta (por exemplo, ao fim do estudo): volte a variável para
`false` (ou apague) e faça um redeploy.

## 9. Rotinas de manutenção

### Mensal

- [ ] **Entrar em todas as contas**: Proton, Google, GitHub, Vercel, TiDB
      Cloud e PostHog. Serviços gratuitos podem apagar contas inativas (o
      Proton e o Google têm políticas próprias para isso), e perder o e-mail
      do Proton significa perder a recuperação de senha de todo o resto.
- [ ] **Ler a caixa de entrada do Proton.** É o canal oficial para pedidos de
      titulares de dados (LGPD: acesso, correção, exclusão), com prazo legal
      de resposta. Ver 10.1.
- [ ] Abrir o site, jogar uma partida e conferir o `/admin`.
- [ ] Olhar o uso de cada serviço em relação ao limite do plano gratuito:
      Vercel (*Usage*), TiDB Cloud (uso do cluster e armazenamento), PostHog
      (*Billing* → uso de eventos e gravações) e Vercel Blob (armazenamento).

### Trimestral

- [ ] **Backup do banco**: exporte os dados pelo console do TiDB Cloud (recurso
      de *Export*/*Backup* do cluster) ou com `mysqldump`, e guarde o arquivo
      num local da equipe com acesso restrito (contém nomes e e-mails).
- [ ] **Atualizar dependências** numa branch separada:
      ```bash
      npm outdated
      npm update
      npm audit
      npm test
      npm run build
      ```
      Atualizações grandes (Next.js, React, NextAuth) merecem testes manuais
      antes de ir para a `main`. Veja também o `AGENTS.md`.
- [ ] Revisar quem tem acesso: membros de cada serviço e administradores do
      site:
      ```sql
      SELECT nome, email FROM pessoa WHERE admin = 1;
      ```

### Anual

- [ ] **Exportar os dados do PostHog que forem necessários ao estudo.** No
      plano gratuito, os eventos são guardados por cerca de 1 ano e depois
      podem ser apagados sem possibilidade de recuperação (as gravações de
      sessão ficam por menos tempo). Os dados das tabelas `partida` e
      `partida_termo`, no nosso banco, não expiram.
- [ ] Revisar a Política de Privacidade e os Termos de Uso (`src/app/privacidade`,
      `src/app/termos`). Se mudar algo, atualize a data em
      `src/components/legal/LegalPage.tsx` (`ATUALIZADO_EM`).
- [ ] Conferir se o cliente OAuth do Google continua "Em produção" e se os
      contatos da tela de consentimento estão atualizados.

## 10. Procedimentos eventuais

### 10.1 Pedido de exclusão de dados (LGPD)

Quando alguém pedir pelo e-mail do projeto para apagar os seus dados:

1. Confirme que o pedido veio do próprio e-mail da conta.
2. Ache a pessoa e anote o `id`:
   ```sql
   SELECT id, nome, email FROM pessoa WHERE email = 'email.da.pessoa@exemplo';
   ```
3. Calcule o pseudônimo dela nas métricas (com o mesmo `METRICAS_SAL` da
   produção, no terminal, sem salvar em arquivo):
   ```bash
   node -e "console.log(require('crypto').createHmac('sha256', process.argv[1]).update(process.argv[2]).digest('hex').slice(0, 32))" "<METRICAS_SAL>" "<id da pessoa>"
   ```
4. Apague no banco (o progresso e os termos das partidas saem em cascata):
   ```sql
   DELETE FROM partida WHERE participante = '<pseudonimo>';
   DELETE FROM pessoa WHERE id = '<id da pessoa>';
   ```
5. No PostHog: *People* → busque pelo pseudônimo (é o *distinct ID* da
   pessoa) → **Delete person** (marque a opção de apagar também os eventos).
6. Responda à pessoa confirmando a exclusão.

### 10.2 Remover a coluna antiga `tipo_conta`

Pendente uma única vez, **depois** que a versão atual estiver em produção e o
login tiver sido testado:

```sql
ALTER TABLE pessoa DROP COLUMN tipo_conta;
```

(É a migração `db/migrations/003_remover_tipo_conta.sql`.)

### 10.3 Saída de um integrante

1. Remova a pessoa de todos os serviços (GitHub, Vercel, TiDB, Google Cloud,
   PostHog) e do gerenciador de senhas.
2. Tire o acesso ao painel: `UPDATE pessoa SET admin = 0 WHERE email = '...';`
3. Se ela conhecia segredos, troque-os (seção 5).

### 10.4 Algo quebrou depois de um deploy

Na Vercel: *Deployments* → deploy anterior que funcionava → **Instant
Rollback** (ou *Promote to Production*). O site volta na hora, sem mexer no
Git. Depois investigue com calma na branch `dev`.
