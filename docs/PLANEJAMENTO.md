# Planejamento do Anato Games

## 1. Visão do projeto

O Anato Games é uma plataforma educacional de jogos de anatomia. A proposta é transformar o projeto, que nasceu como um único jogo da memória, em uma base capaz de receber diferentes jogos, conteúdos anatômicos e contas de alunos com histórico de progresso.

## 2. Ponto de partida

No início do ciclo:

- existia apenas um jogo funcional, o jogo da memória **AnatoMatch**;
- a estrutura do código estava diretamente ligada a esse jogo;
- a inclusão de cada jogo novo exigia a recriação de telas e fluxos;
- o nome do jogador era mantido somente no navegador, sem uma conta permanente;
- não havia banco de dados para armazenar usuários, pontuações ou progresso.

## 3. Evolução do ciclo atual

### 3.1 Novos jogos

Foram planejados e desenvolvidos dois novos jogos para o módulo anatômico atual:

- **Caça-palavras:** o jogador localiza termos escondidos em uma grade de letras, considerando oito direções possíveis. As cartelas são sorteadas a cada partida.
- **Forca:** o jogador descobre termos anatômicos a partir das letras e tentativas disponíveis.

Com isso, o catálogo da plataforma passa a contemplar três experiências: Memória, Caça-palavras e Forca.

### 3.2 Arquitetura escalável

A base do projeto foi reorganizada para desacoplar a plataforma de um único jogo. Os jogos passam a ser registrados em um catálogo central e reutilizam elementos comuns, como seleção de jogo, identificação do jogador e navegação.

O resultado esperado é reduzir o tempo necessário para adicionar novos jogos, evitar duplicação de telas e diminuir o risco de regressões.

## 4. Roteiro de apresentação

### 4.1 Abertura

> No início, tínhamos somente o AnatoMatch e uma estrutura muito ligada ao jogo da memória. Neste ciclo, evoluímos o projeto para uma plataforma de jogos, adicionamos Caça-palavras e Forca e preparamos a arquitetura para receber novos conteúdos.

### 4.2 Demonstração ao vivo

1. Abrir a tela inicial e apresentar a estante com Memória, Caça-palavras e Forca.
2. Informar um nome de exemplo e explicar que, no estágio atual, ele é salvo somente no navegador.
3. Abrir o Caça-palavras e resolver uma ou duas palavras.
4. Destacar a geração aleatória da cartela e as oito direções possíveis.
5. Voltar à estante e abrir a Forca.
6. Mostrar rapidamente a mecânica e retornar à visão geral da plataforma.

### 4.3 Mensagem sobre contas e persistência

> Login e banco de dados são pré-requisitos para a plataforma “lembrar” o aluno. Hoje, o nome fica salvo apenas localmente no navegador e pode desaparecer ao limpar os dados ou trocar de dispositivo. Com uma conta, nome, histórico, pontuações e progresso ficarão vinculados ao usuário e poderão ser acessados em diferentes dispositivos.

## 5. Premissas de planejamento

- Equipe de 4 desenvolvedores.
- Estimativas em **horas-pessoa**, e não em horas corridas.
- Jornada de referência: aproximadamente 26 horas por semana para cada integrante.
- Capacidade aproximada da equipe: 104 horas-pessoa por semana.
- As horas incluem descoberta técnica, implementação, testes, revisão, reuniões e documentação.
- O cronograma técnico principal dura 8 semanas e pode ser executado com atividades paralelas.
- A expansão de conteúdo começa após a fundação técnica e segue continuamente.

## 6. Cronograma técnico

| Período | Etapa | Entrega principal | Esforço |
| --- | --- | --- | ---: |
| Semana 1 | Modelagem do banco de dados | Modelo de usuários, credenciais, jogos, conteúdo, progresso e pontuações | 72 h |
| Semana 2 | Criação e conexão do banco | Banco provisionado, migrações, camada de acesso e integração | 104 h |
| Semanas 3 e 4 | Login e cadastro | Cadastro, autenticação, sessão persistente e proteção de rotas | 228 h |
| Semana 5 | Migração para contas | Perfil, histórico e progresso associados à conta | 104 h |
| Semana 6 | Otimização da interface | Melhorias de carregamento, renderização, fluidez e acessibilidade | 104 h |
| Semanas 7 e 8 | Adaptação para mobile | Responsividade e interações por toque nos três jogos | 208 h |
| A partir da semana 9 | Expansão de conteúdo | Pipeline de conteúdo e inclusão progressiva dos módulos anatômicos | Contínuo |
|  | **Total das etapas técnicas** |  | **820 h** |

Dividido igualmente, o plano técnico representa aproximadamente **205 horas por desenvolvedor** ao longo de oito semanas.

### 6.1 Distribuição semanal da capacidade

Para manter as 820 horas dentro das oito semanas, algumas atividades de descoberta e preparação começam antes do término formal do épico anterior.

| Semana | Distribuição do esforço | Total da equipe |
| --- | --- | ---: |
| 1 | E04: 72 h + início do E05: 32 h | 104 h |
| 2 | E05: 72 h + início do E06: 32 h | 104 h |
| 3 | E06: 104 h | 104 h |
| 4 | E06: 92 h + início do E07: 12 h | 104 h |
| 5 | E07: 92 h + início do E08: 12 h | 104 h |
| 6 | E08: 92 h + preparação do E09: 12 h | 104 h |
| 7 | E09: 104 h | 104 h |
| 8 | E09: 92 h + reserva para integração e apresentação: 12 h | 104 h |
|  | **Capacidade total** | **832 h** |

As **12 horas de reserva** não estão vinculadas a uma funcionalidade: servem para integração final, correções imprevistas e ensaio da apresentação. Se não forem necessárias, podem ser usadas para iniciar o pipeline de conteúdo.

## 7. Dependências entre etapas

```text
Modelagem do banco
        ↓
Criação e conexão do banco
        ↓
Login e cadastro
        ↓
Migração do fluxo para contas
        ├───────────────┐
        ↓               ↓
Otimização de UI   Adaptação mobile
        └───────┬───────┘
                ↓
     Expansão contínua de conteúdo
```

A otimização e a adaptação mobile podem começar parcialmente antes da conclusão do fluxo de contas, desde que os componentes compartilhados já estejam estáveis.

## 8. Estratégia de expansão de conteúdo

### 8.1 Ordem sugerida

1. Sistema ósseo — concluir o conteúdo já iniciado.
2. Sistema muscular.
3. Sistema nervoso central.
4. Sistema nervoso periférico.
5. Sistema cardíaco.
6. Sistema vascular.
7. Sistema pulmonar.
8. Sistema urogenital.
9. Sistema digestório.

### 8.2 Esforço de referência

| Entrega | Estimativa |
| --- | ---: |
| Fundação do pipeline de conteúdo | 120 h |
| Conclusão do sistema ósseo | 60 h |
| Cada novo módulo anatômico | 100 h |
| Oito novos módulos | 800 h |
| **Total inicial da expansão** | **980 h** |

Cada módulo inclui levantamento dos termos, validação acadêmica, seleção e licenciamento de imagens, adaptação aos jogos, testes e publicação. A estimativa pode variar conforme a quantidade e a complexidade das estruturas anatômicas.

## 9. Distribuição sugerida da equipe

Os papéis podem rodar entre os integrantes para distribuir conhecimento.

| Frente | Responsabilidade principal |
| --- | --- |
| Dev A | Banco de dados, migrações e observabilidade |
| Dev B | Autenticação, sessão e segurança |
| Dev C | Interface, responsividade e acessibilidade |
| Dev D | Jogos, conteúdo anatômico e automação de testes |
| Todos | Refinamento, revisão de código, testes integrados, documentação e apresentação |

## 10. Riscos e ações preventivas

| Risco | Impacto | Ação preventiva |
| --- | --- | --- |
| Conteúdo anatômico incorreto | Alto | Exigir revisão de aluno/profissional da área antes da publicação |
| Imagens sem licença adequada | Alto | Registrar fonte, licença e autoria de cada imagem |
| Autenticação insegura | Alto | Usar hash de senha, cookies seguros, validação de entrada e revisão específica de segurança |
| Perda de progresso | Alto | Criar migrações testadas, backup e operações idempotentes |
| Seleção por toque imprecisa | Médio | Testar em aparelhos reais e definir tolerância para gestos |
| Escopo de conteúdo crescer demais | Médio | Publicar um sistema anatômico por vez, com critérios de aceite claros |
| Dependência excessiva de uma pessoa | Médio | Revisão cruzada, documentação e rodízio de tarefas |

## 11. Critérios de sucesso

- Usuário consegue criar conta, entrar e manter sessão com segurança.
- Nome, pontuação, histórico e progresso acompanham o usuário em outro dispositivo.
- Os três jogos podem ser abertos a partir de um catálogo central.
- Caça-palavras funciona com mouse e toque.
- Telas essenciais funcionam em celular, tablet e desktop.
- Novos conteúdos podem ser adicionados sem duplicar a implementação dos jogos.
- Cada item anatômico publicado possui revisão de conteúdo e registro da origem da imagem.

## 12. Definição de pronto geral

Uma tarefa só deve ser considerada concluída quando:

- o critério de aceite do cartão foi atendido;
- o código foi revisado por outro integrante;
- lint, build e testes relacionados passaram;
- os cenários de erro relevantes foram verificados;
- a documentação afetada foi atualizada;
- não existem erros bloqueadores conhecidos.
