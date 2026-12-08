# Backlog por épicos — Anato Games

Este documento foi estruturado para facilitar a criação de cartões no Trello. Cada linha representa um cartão. O código pode ser colocado no início do título, por exemplo: **[BD-01] Levantar requisitos de persistência**.

## Organização sugerida do Trello

### Listas

1. Ideias e conteúdo futuro
2. Backlog priorizado
3. Pronto para desenvolver
4. Em desenvolvimento
5. Em revisão
6. Em testes
7. Concluído

### Etiquetas

- `Épico`
- `Banco de dados`
- `Autenticação`
- `Frontend`
- `Mobile`
- `Performance`
- `Conteúdo`
- `Testes`
- `Documentação`
- `Bloqueador`

### Campos personalizados

- Estimativa em horas
- Responsável
- Revisor
- Sprint/Semana
- Dependências
- Critério de aceite

## Resumo dos épicos

| Épico | Situação | Esforço |
| --- | --- | ---: |
| E01 — Catálogo e arquitetura escalável | Ciclo atual | 112 h |
| E02 — Jogo de Caça-palavras | Ciclo atual | 156 h |
| E03 — Jogo de Forca | Ciclo atual | 112 h |
| E04 — Modelagem do banco de dados | Próximo passo | 72 h |
| E05 — Criação e conexão do banco | Próximo passo | 104 h |
| E06 — Login, cadastro e sessão | Próximo passo | 228 h |
| E07 — Migração do fluxo para contas | Próximo passo | 104 h |
| E08 — Otimização da interface | Próximo passo | 104 h |
| E09 — Adaptação para mobile | Próximo passo | 208 h |
| E10 — Pipeline de conteúdo anatômico | Contínuo | 120 h |
|  | **Subtotal sem produção dos módulos** | **1.320 h** |
| E11 — Produção dos módulos anatômicos | Contínuo | 860 h |
|  | **Total geral planejado** | **2.180 h** |

Os épicos E01 a E03 registram o ciclo relatado na apresentação. As horas podem ser usadas como estimativa retrospectiva acadêmica. O cronograma futuro de oito semanas corresponde aos épicos E04 a E09, totalizando **820 horas-pessoa**.

## Divisão dos cartões entre 4 desenvolvedores

Para cada semana, distribuir aproximadamente **26 horas estimadas para cada integrante**. Evitar que a mesma pessoa implemente e aprove sozinha um cartão. Uma divisão inicial possível é:

| Integrante | Foco principal | Apoio e revisão |
| --- | --- | --- |
| Dev A | E04, E05 e persistência do E07 | Revisão do backend de autenticação |
| Dev B | E06 e segurança | Revisão de banco e testes integrados |
| Dev C | E08, telas do E06/E07 e acessibilidade | Revisão do mobile |
| Dev D | E09, integração dos jogos e E10 | Automação de testes e revisão de conteúdo |

O responsável por cada frente não precisa executar todos os seus cartões. Cartões acima de 20 horas podem ser trabalhados em dupla, mantendo apenas uma pessoa responsável pela entrega no Trello.

---

## E01 — Catálogo e arquitetura escalável

**Objetivo:** permitir que novos jogos sejam registrados em um catálogo central e compartilhem telas e comportamentos comuns.

| ID | Cartão | Critério de aceite | Horas |
| --- | --- | --- | ---: |
| ARQ-01 | Mapear acoplamentos do AnatoMatch | Dependências específicas do jogo estão listadas e classificadas | 16 h |
| ARQ-02 | Definir contrato comum de jogo | Interface contém id, título, descrição, rota, ícone, estado e metadados mínimos | 12 h |
| ARQ-03 | Implementar catálogo central | Jogos podem ser adicionados por configuração, sem recriar a estante | 16 h |
| ARQ-04 | Criar estante reutilizável | Catálogo renderiza os jogos cadastrados e destaca a seleção atual | 20 h |
| ARQ-05 | Padronizar navegação entre jogos | Entrar, sair e voltar à estante funciona de forma consistente | 12 h |
| ARQ-06 | Integrar os três jogos ao catálogo | Memória, Caça-palavras e Forca aparecem e abrem pela configuração central | 12 h |
| ARQ-07 | Criar testes de regressão da plataforma | Fluxos comuns e catálogo possuem cobertura automatizada essencial | 16 h |
| ARQ-08 | Documentar inclusão de novos jogos | Existe guia reproduzível para registrar um quarto jogo | 8 h |
|  | **Total do épico** |  | **112 h** |

## E02 — Jogo de Caça-palavras

**Objetivo:** oferecer partidas aleatórias com termos anatômicos em uma grade e suporte a oito direções.

| ID | Cartão | Critério de aceite | Horas |
| --- | --- | --- | ---: |
| CP-01 | Refinar regras e experiência da partida | Regras, estados de vitória e comportamento de seleção estão documentados | 8 h |
| CP-02 | Implementar gerador de grade | Palavras válidas são posicionadas nas oito direções sem sair da grade | 32 h |
| CP-03 | Validar colisões e preenchimento | Sobreposições inválidas são rejeitadas e espaços vazios recebem letras | 20 h |
| CP-04 | Implementar seleção com mouse | Arrastar seleciona uma linha válida e fornece retorno visual | 24 h |
| CP-05 | Criar sorteio de cartelas | Reiniciar a partida produz combinações variadas e reproduzíveis em teste | 12 h |
| CP-06 | Construir interface e lista de termos | Grade, termos encontrados, instruções e ações possuem estados claros | 20 h |
| CP-07 | Implementar conclusão e pontuação | A partida detecta todos os termos e apresenta o resultado | 16 h |
| CP-08 | Testar regras, grade e fluxo completo | Casos unitários, integração e regressão manual foram executados | 24 h |
|  | **Total do épico** |  | **156 h** |

## E03 — Jogo de Forca

**Objetivo:** implementar o jogo de descoberta de termos anatômicos e integrá-lo à plataforma.

| ID | Cartão | Critério de aceite | Horas |
| --- | --- | --- | ---: |
| FOR-01 | Definir regras e estados da Forca | Tentativas, vitória, derrota, acentos e repetição de letras estão definidos | 12 h |
| FOR-02 | Implementar sorteio de termos | Termos do módulo são sorteados sem quebrar a normalização | 12 h |
| FOR-03 | Implementar lógica da partida | Letras, acertos, erros, tentativas e fim da partida funcionam corretamente | 24 h |
| FOR-04 | Construir interface da Forca | Palavra oculta, teclado, ilustração e comandos refletem o estado atual | 20 h |
| FOR-05 | Adicionar feedback e acessibilidade | Acerto, erro, foco e mensagens podem ser percebidos sem depender só de cor | 12 h |
| FOR-06 | Integrar ao catálogo e à navegação | O jogo pode ser aberto e encerrado pelos fluxos comuns | 12 h |
| FOR-07 | Criar testes unitários e de fluxo | Regras críticas e cenários de vitória e derrota estão cobertos | 20 h |
|  | **Total do épico** |  | **112 h** |

## E04 — Modelagem do banco de dados

**Objetivo:** definir uma estrutura segura e extensível para usuários, jogos, conteúdo e progresso.

| ID | Cartão | Critério de aceite | Horas |
| --- | --- | --- | ---: |
| BD-01 | Levantar requisitos de persistência | Dados, consultas, regras e retenção estão documentados | 12 h |
| BD-02 | Criar diagrama entidade-relacionamento | Diagrama cobre usuários, contas, jogos, partidas, progresso e conteúdo | 16 h |
| BD-03 | Definir chaves, relações e integridade | PKs, FKs, unicidade, nulabilidade e exclusões estão especificadas | 16 h |
| BD-04 | Modelar credenciais com segurança | Senhas nunca são armazenadas em texto puro e campos sensíveis estão identificados | 12 h |
| BD-05 | Registrar decisões de arquitetura | Banco, ORM e principais alternativas possuem justificativa documentada | 8 h |
| BD-06 | Revisar o modelo com equipe e orientador | Pendências da revisão foram resolvidas e o modelo foi aprovado | 8 h |
|  | **Total do épico** |  | **72 h** |

## E05 — Criação e conexão do banco de dados

**Objetivo:** provisionar o banco e disponibilizar uma camada de persistência confiável para a aplicação.

**Dependência:** E04.

| ID | Cartão | Critério de aceite | Horas |
| --- | --- | --- | ---: |
| INF-01 | Configurar banco nos ambientes | Desenvolvimento e ambiente compartilhado usam configuração separada e segura | 12 h |
| INF-02 | Implementar esquema e migração inicial | Banco vazio pode ser criado integralmente por migrações versionadas | 20 h |
| INF-03 | Criar camada de acesso a dados | Aplicação acessa as entidades sem consultas espalhadas pela interface | 20 h |
| INF-04 | Criar dados iniciais de desenvolvimento | Jogos e conteúdo mínimo são carregados de forma idempotente | 12 h |
| INF-05 | Integrar conexão à aplicação | Variáveis são validadas e falhas de conexão têm tratamento adequado | 12 h |
| INF-06 | Definir backup, logs e observabilidade | Procedimentos de backup e diagnóstico estão documentados e testados | 12 h |
| INF-07 | Criar testes de integração do banco | Migrações e operações essenciais passam em banco isolado | 16 h |
|  | **Total do épico** |  | **104 h** |

## E06 — Login, cadastro e sessão

**Objetivo:** permitir acesso seguro por conta e manter a sessão do usuário entre visitas.

**Dependência:** E05.

| ID | Cartão | Critério de aceite | Horas |
| --- | --- | --- | ---: |
| AUTH-01 | Desenhar fluxo e estados das telas | Cadastro, login, saída, carregamento e erros estão prototipados | 20 h |
| AUTH-02 | Implementar entidade e regras de usuário | E-mail é único e dados obrigatórios são validados | 16 h |
| AUTH-03 | Implementar serviço de cadastro | Cadastro válido cria conta e conflitos retornam mensagem segura | 28 h |
| AUTH-04 | Implementar serviço de login | Credenciais válidas autenticam e inválidas não revelam dados da conta | 24 h |
| AUTH-05 | Implementar hash e política de senha | Hash resistente e regras mínimas de senha estão aplicados | 16 h |
| AUTH-06 | Implementar sessão persistente e logout | Sessão sobrevive à atualização, expira e pode ser encerrada | 28 h |
| AUTH-07 | Proteger rotas e operações privadas | Usuários não autenticados não acessam recursos protegidos | 20 h |
| AUTH-08 | Tratar validação, abuso e erros | Entrada é validada, tentativas são limitadas e logs não expõem segredos | 20 h |
| AUTH-09 | Construir telas de login e cadastro | Formulários são responsivos, acessíveis e exibem feedback útil | 20 h |
| AUTH-10 | Criar testes de autenticação | Casos felizes, erros, sessão, logout e autorização possuem cobertura | 28 h |
| AUTH-11 | Documentar configuração e segurança | Variáveis, fluxo e decisões de segurança estão documentados | 8 h |
|  | **Total do épico** |  | **228 h** |

## E07 — Migração do fluxo atual para contas

**Objetivo:** substituir a identificação local por um perfil persistente com histórico e progresso.

**Dependência:** E06.

| ID | Cartão | Critério de aceite | Horas |
| --- | --- | --- | ---: |
| PERF-01 | Definir modelo de progresso e pontuação | Regras por jogo e agregações do perfil estão documentadas | 16 h |
| PERF-02 | Remover digitação de nome por rodada | Usuário autenticado é identificado automaticamente nos jogos | 12 h |
| PERF-03 | Criar tela de perfil | Nome e resumo de atividade são carregados da conta | 16 h |
| PERF-04 | Persistir resultado das partidas | Jogo, pontuação, data, resultado e progresso são salvos uma única vez | 20 h |
| PERF-05 | Implementar histórico e progresso | Perfil apresenta dados corretos, inclusive quando não há partidas | 16 h |
| PERF-06 | Tratar dados locais existentes | Migração ou descarte orientado evita comportamento inconsistente | 12 h |
| PERF-07 | Testar fluxo entre dispositivos | A mesma conta recupera os dados em uma nova sessão/navegador | 12 h |
|  | **Total do épico** |  | **104 h** |

## E08 — Otimização da interface

**Objetivo:** melhorar carregamento, fluidez, estabilidade visual e acessibilidade das telas existentes.

| ID | Cartão | Critério de aceite | Horas |
| --- | --- | --- | ---: |
| OPT-01 | Medir linha de base da aplicação | Métricas e gargalos principais estão registrados antes das mudanças | 12 h |
| OPT-02 | Reduzir JavaScript e dependências no cliente | Componentes cliente são usados somente onde necessário e bundle é analisado | 16 h |
| OPT-03 | Otimizar imagens, fontes e ícones | Recursos têm formato, tamanho e carregamento adequados | 16 h |
| OPT-04 | Reduzir renderizações e estados desnecessários | Perfis de renderização comprovam melhora nos fluxos críticos | 20 h |
| OPT-05 | Melhorar transições e feedback de carregamento | Navegação não aparenta travamento e não ocorre salto visual relevante | 12 h |
| OPT-06 | Revisar acessibilidade das telas | Teclado, foco, contraste, rótulos e mensagens atendem aos fluxos essenciais | 12 h |
| OPT-07 | Executar regressão e registrar resultados | Build, lint, testes e navegadores-alvo foram verificados | 16 h |
|  | **Total do épico** |  | **104 h** |

## E09 — Adaptação para mobile

**Objetivo:** disponibilizar todos os fluxos em telas menores e permitir interação completa por toque.

**Dependências:** componentes compartilhados estáveis dos épicos E07 e E08.

| ID | Cartão | Critério de aceite | Horas |
| --- | --- | --- | ---: |
| MOB-01 | Auditar telas e dispositivos-alvo | Problemas por resolução, orientação e método de entrada estão listados | 16 h |
| MOB-02 | Definir comportamento responsivo | Breakpoints, áreas de toque e adaptações de layout estão especificados | 20 h |
| MOB-03 | Adaptar navegação, estante e perfil | Fluxos comuns funcionam sem corte ou rolagem horizontal | 24 h |
| MOB-04 | Implementar seleção por toque no Caça-palavras | Arrastar com dedo seleciona corretamente e não desloca a página por acidente | 40 h |
| MOB-05 | Adaptar a Forca para toque | Teclado e ações possuem área de toque e feedback adequados | 20 h |
| MOB-06 | Adaptar o jogo da Memória para toque | Cartas mantêm legibilidade, desempenho e precisão em telas pequenas | 20 h |
| MOB-07 | Tratar gestos e acessibilidade móvel | Cancelamento, orientação, foco e tecnologias assistivas foram considerados | 16 h |
| MOB-08 | Testar em aparelhos e navegadores | Matriz mínima de Android, iOS e desktop móvel foi executada | 28 h |
| MOB-09 | Otimizar desempenho em rede/dispositivo limitado | Fluxos críticos permanecem utilizáveis sob limitação simulada | 12 h |
| MOB-10 | Corrigir regressões e documentar suporte | Bloqueadores foram corrigidos e limitações conhecidas estão registradas | 12 h |
|  | **Total do épico** |  | **208 h** |

## E10 — Pipeline de conteúdo anatômico

**Objetivo:** criar um processo repetível para receber, validar e publicar conteúdo enviado pelos alunos de medicina.

**Dependências:** E05 para persistência completa; pode começar em arquivos estruturados antes disso.

| ID | Cartão | Critério de aceite | Horas |
| --- | --- | --- | ---: |
| CONT-01 | Definir esquema de conteúdo | Termo, sinônimos, sistema, descrição, dificuldade, imagem, fonte e licença estão previstos | 16 h |
| CONT-02 | Criar validador de conteúdo | Campos ausentes, ids duplicados e referências inválidas impedem publicação | 24 h |
| CONT-03 | Criar fluxo de submissão | Aluno consegue entregar conteúdo em modelo padronizado | 28 h |
| CONT-04 | Criar revisão e publicação | Conteúdo passa por estados de rascunho, revisão, aprovação e publicação | 24 h |
| CONT-05 | Documentar guia para colaboradores | Modelo preenchido e instruções de texto, imagem e licença estão disponíveis | 12 h |
| CONT-06 | Testar importação nos três jogos | Um conjunto de exemplo é validado e consumido sem alteração manual dos jogos | 16 h |
|  | **Total do épico** |  | **120 h** |

## E11 — Produção dos módulos anatômicos

**Objetivo:** completar o sistema ósseo e publicar os demais sistemas de forma incremental.

### Cartão para concluir o sistema ósseo

| ID | Cartão | Critério de aceite | Horas |
| --- | --- | --- | ---: |
| OSSO-01 | Concluir conteúdo do sistema ósseo | Lacunas são preenchidas, conteúdo é revisado e os três jogos passam na validação | 60 h |

### Modelo de cartões para cada novo módulo

Replicar os seis cartões abaixo para cada sistema. Cada módulo totaliza **100 horas**.

| Sufixo | Cartão | Critério de aceite | Horas |
| --- | --- | --- | ---: |
| 01 | Definir escopo e inventário do módulo | Lista de estruturas e nível de profundidade foram aprovados | 12 h |
| 02 | Produzir nomes, descrições e sinônimos | Textos seguem padrão e são adequados ao público-alvo | 16 h |
| 03 | Selecionar e tratar imagens | Imagens têm qualidade, fonte, autoria e licença registradas | 20 h |
| 04 | Adaptar conteúdo aos três jogos | Termos e recursos funcionam em Memória, Caça-palavras e Forca | 24 h |
| 05 | Realizar validação anatômica | Revisor da área aprovou o conteúdo ou solicitou correções resolvidas | 16 h |
| 06 | Executar QA e publicar módulo | Validação automática, testes manuais e checklist de publicação passaram | 12 h |

### Ordem e códigos dos módulos

| Ordem | Prefixo | Módulo | Estimativa |
| ---: | --- | --- | ---: |
| 1 | MUSC | Sistema muscular | 100 h |
| 2 | SNC | Sistema nervoso central | 100 h |
| 3 | SNP | Sistema nervoso periférico | 100 h |
| 4 | CARD | Sistema cardíaco | 100 h |
| 5 | VASC | Sistema vascular | 100 h |
| 6 | PULM | Sistema pulmonar | 100 h |
| 7 | URO | Sistema urogenital | 100 h |
| 8 | DIG | Sistema digestório | 100 h |
|  |  | **Novos módulos** | **800 h** |
|  |  | **Com a conclusão do sistema ósseo** | **860 h** |

## Checklist padrão para cada cartão

Copiar esta lista para a descrição dos cartões no Trello:

- [ ] Requisitos e casos de erro entendidos
- [ ] Critérios de aceite atendidos
- [ ] Código ou conteúdo revisado por outra pessoa
- [ ] Testes automatizados criados/atualizados quando aplicável
- [ ] Teste manual executado
- [ ] Acessibilidade verificada quando houver interface
- [ ] Documentação atualizada
- [ ] Build e lint executados sem erro

## Regras para contabilização acadêmica das horas

As horas do cartão podem incluir:

- pesquisa e estudo da tecnologia ou do conteúdo anatômico;
- levantamento e refinamento de requisitos;
- prototipação e decisões de arquitetura;
- implementação e correção de defeitos;
- criação e execução de testes;
- revisão de código ou revisão anatômica;
- reuniões técnicas e alinhamentos;
- documentação e preparação da apresentação.

Cada integrante deve registrar o tempo realmente dedicado. A estimativa serve para planejamento e divisão de trabalho, não para substituir o apontamento individual.
