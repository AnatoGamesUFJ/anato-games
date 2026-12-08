# AnatoMatch (Anato Games)

Plataforma educacional de jogos para estudar anatomia, desenvolvida pela equipe de Computação da UFJ. O projeto nasceu como um único jogo da memória e hoje é uma base com **quatro jogos**, **contas com login Google**, **desafio diário** com pontuação e sequência de dias, e um **ranking do dia**.

> Documentação complementar: [planejamento do projeto](./docs/PLANEJAMENTO.md) e [backlog por épicos para o Trello](./docs/BACKLOG_TRELLO.md).

---

## Jogos

| Jogo | Slug | Como funciona |
| :--- | :--- | :--- |
| **AnatoMatch** (Memória) | `memoria` | Combine a imagem de uma estrutura anatômica com o seu nome. São 5 níveis, com 2, 4, 6, 8 e 12 pares. |
| **Caça-palavras Anatômico** | `caca-palavras` | Encontre 7 termos escondidos na grade, em 8 direções, com seleção por mouse ou toque. |
| **Forca Anatômica** | `forca` | Descubra o nome da estrutura antes de errar 6 letras. Alguns termos têm dica. |
| **Queda Anatômica** | `queda` | Digite o nome da estrutura antes que a imagem caia no chão. São 10 imagens, cada uma mais rápida (de 15 s até 7 s de queda), e 3 vidas. Acentos e maiúsculas não importam, e a dica aparece na metade da queda. Vence quem chega à última imagem com pelo menos uma vida. |

O conteúdo vem de um catálogo único de termos (`src/games/content/termos.json`), hoje com 12 termos, cada um com a sua imagem em `public/img/`.

### Modos de jogo

- **Treino** (`/<jogo>/treino`): partida livre e aleatória, sem login. Nada é salvo.
- **Diário** (`/<jogo>/diario`): exige login. O desafio é o mesmo para todos no dia, com **uma partida concluída por dia** em cada jogo. O dia vira à meia-noite no fuso de São Paulo, e o servidor decide qual é "hoje". Se você tentar abrir o diário sem login, é redirecionado para a página do jogo.

### Pontuação

| Ação | Memória | Caça-palavras | Forca | Queda |
| :--- | :---: | :---: | :---: | :---: |
| Acerto | +10 | +10 por palavra | +10 por letra | +10 por imagem |
| Erro | -2 | -2 por seleção errada | -2 por letra errada | -2 por resposta enviada errada |
| Bônus de rapidez | não | sim | sim | sim, pela altura |

Bônus de rapidez, conforme o tempo da partida no momento do acerto: menos de 30 s, +5; menos de 60 s, +3; menos de 120 s, +1; depois disso, 0.

Na Queda, o bônus depende da altura da imagem no momento do acerto: no primeiro quarto da queda, +5; até a metade, +3; até três quartos, +1; depois disso, 0. Uma imagem que chega ao chão não tira pontos, mas custa uma vida.

A pontuação exibida nunca fica abaixo de 0. Erros cometidos com 0 ponto viram um débito, descontado dos próximos ganhos.

O cronômetro da Memória é crescente e acumulado entre os níveis. Ele fica parado durante a memorização das cartas e quando um nível é concluído. Não há limite de tempo.

### Desafio diário, sequência e ranking

- **Sequência (ofensiva):** conta os dias seguidos concluindo o desafio. Se o último dia jogado foi ontem, soma 1; caso contrário, recomeça em 1. Concluir vale mesmo numa derrota (a Forca pode terminar assim).
- **Recordes:** a maior pontuação e o melhor tempo só melhoram, e o tempo só vale em vitória.
- **Conteúdo do dia:** a semente do desafio é derivada do dia e do jogo, então todos jogam o mesmo conteúdo. `DIA_ZERO` (em `src/games/daily/dia.ts`) **não deve ser alterado** depois de lançado, porque muda o desafio de todos os dias.
- **Ranking do dia:** aparece na tela inicial, com filtro por jogo. Mostra só quem **venceu** o desafio do dia, ordenado por maior pontuação e, no empate, menor tempo. Mostra o primeiro nome, a pontuação e o tempo, até 50 posições. As posições 1 a 3 recebem medalha de ouro, prata e bronze. Quem empata em pontos e milissegundos divide a posição.
- **Ranking geral:** é a primeira aba do ranking. Soma, por pessoa, os pontos de todos os desafios diários **vencidos** no dia (em qualquer jogo) e, no empate, fica na frente quem somou menos tempo. Cada linha mostra em quantos jogos a pessoa pontuou.
- **Todos os tempos:** o seletor de período troca o dia pelos recordes (`maior_pontuacao` e `melhor_tempo_milisegundos` de `progresso_jogo`, que só melhoram). No geral, soma o recorde de cada jogo. Não usa tabela nova: o banco não guarda o histórico dia a dia.
- **Exibição:** aparecem as 5 primeiras posições, com "Ver mais" para expandir até 50. Embaixo, quem está logado vê a própria posição, mesmo fora do top.
- **Modo dev:** com `NEXT_PUBLIC_MODO_DEV=true`, o ranking mostra dados de exemplo (`src/lib/leaderboard-mock.ts`) sem consultar o banco, incluindo um "Você" para o rodapé.

---

## Stack

- **Next.js 16** (App Router, Turbopack), **React 19** e **TypeScript**
- **Tailwind CSS 4**, componentes no estilo shadcn/ui (`@base-ui/react`), `lucide-react`, `motion` e `embla-carousel`
- **NextAuth 4** com login Google
- **MySQL/TiDB** via `mysql2` (pool de conexões)
- Hospedagem na **Vercel**

## Estrutura

```text
src/
├── app/                      Rotas (App Router)
│   ├── page.tsx              Tela inicial (jogos + ranking)
│   ├── [slug]/               Lobby de cada jogo
│   ├── [slug]/[modo]/        Jogo em modo diário ou treino
│   ├── privacidade/          Política de Privacidade
│   ├── termos/               Termos de Uso
│   └── api/auth/             Handler do NextAuth
├── actions/                  Server Actions (progresso, leaderboard)
├── assets/svg/               Ícones dos jogos e logo
├── components/
│   ├── games/                Um diretório por jogo + telas/modais compartilhados
│   ├── leaderboard/          Ranking do dia
│   ├── legal/                Layout das páginas de privacidade e termos
│   ├── layout/, shell/       Cabeçalho, rodapé e casca dos jogos
│   └── ui/                   Componentes de interface
├── games/
│   ├── meta.ts               Catálogo de jogos (seguro para servidor e cliente)
│   ├── registry.ts           Catálogo com os componentes (só cliente)
│   ├── modes.ts              Modos e contrato de props dos jogos
│   ├── content/              Catálogo de termos anatômicos
│   └── daily/                Regras do desafio diário: dia, ofensiva, ranking
├── lib/                      Auth, banco, progresso e leaderboard (servidor)
└── utils/                    Sorteio com semente, formatação de tempo etc.
public/img/                   Imagens dos termos anatômicos
docs/                         Planejamento e backlog
```

---

## Como executar

Pré-requisitos: Node.js 20.9 ou superior, um banco MySQL/TiDB e credenciais OAuth do Google.

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Copie o `.env.example` para `.env.local` e preencha as variáveis abaixo.
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
4. Acesse `http://localhost:3000`.

### Variáveis de ambiente

| Variável | Para que serve |
| :--- | :--- |
| `DATABASE_URL` | URL de conexão do banco. Sem ela, o modo treino funciona, mas o desafio diário, o login e o ranking dão erro. |
| `GOOGLE_CLIENT_ID` | ID do cliente OAuth do Google. |
| `GOOGLE_CLIENT_SECRET` | Segredo do cliente OAuth do Google. |
| `NEXTAUTH_SECRET` | Segredo usado pelo NextAuth para assinar a sessão. |
| `NEXTAUTH_URL` | URL pública do site (recomendada em produção; fora da Vercel é necessária). |
| `NEXT_PUBLIC_COLETA_AUTORIZADA` | Trava da coleta para pesquisa (vínculo, partidas no banco e PostHog). Desligada enquanto não for `true`, em qualquer ambiente. Só ligue após a aprovação do Comitê de Ética; na Vercel, exige redeploy. |
| `METRICAS_SAL` | Segredo do pseudônimo dos participantes nas métricas (64 caracteres hex). Mesmo valor em todos os ambientes; **nunca troque** depois que a coleta começar. |
| `NEXT_PUBLIC_METRICAS_EM_DEV` | Com `true`, o `npm run dev` também envia métricas e PostHog. Padrão `false`, porque o banco de desenvolvimento é o mesmo de produção. |
| `NEXT_PUBLIC_POSTHOG_KEY` | Chave do projeto no PostHog (`phc_...`). Vazia = PostHog desligado. |
| `NEXT_PUBLIC_POSTHOG_REGIAO` | `us` ou `eu`, conforme a região do projeto no PostHog. |
| `POSTHOG_API_KEY_PESSOAL` | Chave **pessoal** do PostHog (`phx_...`), só no servidor, para a aba "Uso do site" do `/admin`. Basta a permissão `query:read`, restrita ao projeto. Pertence à conta de quem a criou: recrie ao transferir o projeto. |
| `POSTHOG_PROJECT_ID` | ID numérico do projeto no PostHog (Settings → Project). |
| `NEXT_PUBLIC_MODO_DEV` | Com `true`, os jogos mostram as respostas para facilitar os testes (a Queda mostra o nome no cartão). Só funciona no `npm run dev`; o build de produção ignora a variável. |

No console do Google, cadastre o redirecionamento autorizado `http://localhost:3000/api/auth/callback/google` (e o equivalente do domínio de produção). **Nunca versione o `.env.local`.** Transferência das contas e rotinas de manutenção: [`docs/TRANSFERENCIA_E_MANUTENCAO.md`](docs/TRANSFERENCIA_E_MANUTENCAO.md).

### Banco de dados

O esquema completo está em `db/schema.sql` (para um banco novo, rode esse arquivo). Num banco existente, aplique em ordem só as migrações de `db/migrations/` que ainda não rodaram. O código não roda migrações sozinho.

- `pessoa`: conta Google (`id`, `nome`, `email`, `imagem_url`), o vínculo informado pela própria pessoa após o login (`vinculo`, e `curso`/`periodo` para estudantes) e a permissão `admin`.
- `progresso_jogo`: uma linha por `(pessoa_id, jogo)`, com `ultima_data_jogada`, `pontuacao_diaria`, `maior_pontuacao`, `melhor_tempo_milisegundos`, `tempo_diario_milisegundos`, `venceu_diario`, `ofensiva_atual`, `maior_ofensiva` e `estado_diario` (JSON).
- `partida` e `partida_termo`: métricas de uso para pesquisa (ver abaixo).

### Vínculo, métricas e painel admin

- **Vínculo:** depois do login, quem ainda não informou o vínculo vê um formulário obrigatório (`VinculoGate`, no layout raiz). O domínio do e-mail (`@ufj.edu.br`, `@discente.ufj.edu.br`) só pré-seleciona uma opção. Opções, cursos e domínios ficam em `src/lib/vinculo.ts`.
- **Métricas próprias:** cada jogo registra a partida com `usePartidaMetrica` (`src/lib/metricas/`), que envia para `/api/metricas`. Nada de nome/e-mail: a pessoa logada vira um pseudônimo (HMAC com `METRICAS_SAL`). Cada linha guarda o `ambiente` (`production`/`preview` da Vercel, ou `local`). No Treino só o resumo da partida é coletado; o desempenho por termo vem só do Diário.
- **PostHog:** iniciado em `src/instrumentation-client.ts` e servido pelo próprio domínio (`/ingest`, ver `next.config.ts`). Elementos com a classe `ph-no-capture` não entram nas gravações.
- **Painel `/admin`:** duas abas, "Dados do sistema" (nosso banco: partidas, termos, cadastros e CSV) e "Uso do site" (`/admin/uso`, consultas HogQL à API do PostHog com cache de 10 min, em `src/lib/posthog/`). Só para quem tem `admin = 1` na tabela `pessoa` (`UPDATE pessoa SET admin = 1 WHERE email = '...'`; a pessoa precisa sair e entrar de novo). Protegido em camadas: `src/proxy.ts`, o layout de `/admin` e cada rota de admin consultam a permissão (as duas últimas no banco). Exporta CSV sem dados pessoais.

### Scripts

| Comando | O que faz |
| :--- | :--- |
| `npm run dev` | Servidor de desenvolvimento. |
| `npm run build` | Build de produção. |
| `npm run start` | Serve o build de produção. |
| `npm run lint` | ESLint (veja as observações abaixo). |
| `npm test` | Testes da lógica pura com Vitest (regras dos jogos, ranking, datas, ofensiva). |
| `npm run test:watch` | Testes em modo observação. |

---

## Como estender

**Adicionar um termo anatômico:** passo a passo completo, do upload da imagem no Vercel Blob ao commit, em [`docs/ADICIONAR_TERMOS_E_IMAGENS.md`](docs/ADICIONAR_TERMOS_E_IMAGENS.md). Em resumo: acrescente uma entrada **no fim** de `src/games/content/termos.json`, com `id` estável, `display` (só letras, até 24 sem contar espaços), `dica` (opcional) e `imagem` (obrigatória, URL do Vercel Blob). Nunca altere nem remova um `id` existente nem reordene a lista, porque o modo diário depende da ordem. O `npm test` valida o catálogo (`src/games/content/termos.test.ts`).

**Adicionar um jogo:**

1. Crie `src/components/games/<slug>/` com o componente do jogo (ele recebe `GameProps`, definido em `src/games/modes.ts`).
2. Adicione a entrada em `src/games/meta.ts`.
3. Registre o componente em `src/games/registry.ts`. O TypeScript avisa se faltar.
4. Para o modo diário, envie o resultado com `useDailySubmission` (`src/components/games/DailyResultModal.tsx`).
5. Crie o ícone em `src/assets/svg/` e ligue-o em `src/components/home/GameList.tsx` (objeto `VISUAL`), junto com a cor do jogo.

---

## Privacidade e termos

As páginas `/privacidade` e `/termos` descrevem os dados tratados pela plataforma (dados da conta Google, progresso dos desafios diários e o ranking público). O canal de contato da equipe é definido por `EMAIL_CONTATO` em `src/components/legal/LegalPage.tsx`: preencha com o e-mail oficial do projeto. Revise os textos com a área jurídica antes de divulgar. Se o projeto passar a coletar novos dados, atualize as duas páginas.

## Observações conhecidas

- `npm run lint` hoje falha ao carregar a configuração (`eslint.config.mjs`), com o erro "Converting circular structure to JSON", antes de analisar qualquer arquivo.
- A rota `/api/teste-db` é pública e devolve a lista de tabelas do banco. Remova ou proteja antes de publicar.
- O banco de desenvolvimento é o mesmo de produção. Por isso as métricas ficam desligadas no `npm run dev` e o painel filtra por ambiente.
