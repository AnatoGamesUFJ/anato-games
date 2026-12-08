// Aba "Dados do sistema": tudo o que vem do NOSSO banco (tabelas partida,
// partida_termo e pessoa). A aba "Uso do site" (PostHog) fica em ./uso.

import { GAMES_META } from "@/games/meta";
import { TERMOS } from "@/games/content/termos";
import { OPCOES_VINCULO } from "@/lib/vinculo";
import {
  AMBIENTES,
  cadastrosPorVinculo,
  desempenho,
  desempenhoPorTermo,
  estudantesPorCursoPeriodo,
  lerFiltro,
  resumoGeral,
  usoPorDia,
  type Filtro,
} from "@/lib/metricas/consultas";
import {
  Aviso,
  BotaoAplicar,
  CAMPO_FILTRO,
  CampoFiltro,
  FormFiltros,
  Numero,
  Pagina,
  Secao,
  Tabela,
  num,
  pct,
  rotuloVinculo,
  rotuloVinculoUso,
  seg,
} from "@/components/admin/ui";

export const dynamic = "force-dynamic";

const TITULO_JOGO = new Map(GAMES_META.map((g) => [g.slug as string, g.title]));
const NOME_TERMO = new Map(TERMOS.map((t) => [t.id, t.display]));

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filtro = lerFiltro(await searchParams);

  let dados;
  try {
    const [cadastros, estudantes, resumo, dias, porJogo, porPerfil, termos] = await Promise.all([
      cadastrosPorVinculo(),
      estudantesPorCursoPeriodo(),
      resumoGeral(filtro),
      usoPorDia(filtro),
      desempenho(filtro, "jogo"),
      desempenho(filtro, "perfil"),
      desempenhoPorTermo(filtro),
    ]);
    dados = { cadastros, estudantes, resumo, dias, porJogo, porPerfil, termos };
  } catch (error) {
    console.error("[admin] erro ao consultar métricas:", error);
    return (
      <Pagina aba="sistema">
        <Aviso>
          Não foi possível consultar o banco. Confira se as migrações em <code>db/migrations/</code> foram
          aplicadas.
        </Aviso>
      </Pagina>
    );
  }
  const { cadastros, estudantes, resumo, dias, porJogo, porPerfil, termos } = dados;
  const totalCadastros = cadastros.reduce((s, c) => s + c.total, 0);

  return (
    <Pagina aba="sistema">
      <Filtros filtro={filtro} />

      <Secao
        titulo="Resumo do período"
        ajuda="Participantes = pessoas logadas distintas (pseudônimo). Quem joga o Treino sem login entra só em partidas e sessões. Abandono inclui partidas sem fim registrado (aba fechada ou ainda em andamento)."
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Numero rotulo="Partidas" valor={resumo.partidas} />
          <Numero rotulo="Participantes logados" valor={resumo.participantes} />
          <Numero rotulo="Sessões (abas)" valor={resumo.sessoes} />
          <Numero rotulo="Concluídas" valor={resumo.concluidas} extra={pct(resumo.concluidas, resumo.partidas)} />
          <Numero rotulo="Abandonadas" valor={resumo.abandonadas} extra={pct(resumo.abandonadas, resumo.partidas)} />
          <Numero rotulo="Vitórias" valor={resumo.vitorias} extra={pct(resumo.vitorias, resumo.concluidas)} />
        </div>
      </Secao>

      <Secao titulo="Cadastros (todas as contas, sem filtro)">
        <div className="grid gap-6 lg:grid-cols-2">
          <Tabela
            cabecalho={["Vínculo", "Contas", "%"]}
            linhas={cadastros.map((c) => [rotuloVinculo(c.vinculo), c.total, pct(c.total, totalCadastros)])}
          />
          <Tabela
            cabecalho={["Curso (estudantes)", "Período", "Contas"]}
            linhas={estudantes.map((e) => [e.curso ?? "Não informado", e.periodo ? `${e.periodo}º` : "–", e.total])}
            vazio="Nenhum estudante cadastrado."
          />
        </div>
      </Secao>

      <Secao
        titulo="Por jogo"
        ajuda="* Só partidas concluídas. Duração = tempo real do início ao fim; cronômetro = tempo que o jogo mostra (na Memória não conta a memorização)."
      >
        <Tabela
          cabecalho={["Jogo", "Modo", "Partidas", "Participantes", "Concluídas", "Abandono", "Vitórias*", "Duração média*", "Cronômetro médio*", "Pontuação média*"]}
          linhas={porJogo.map((l) => [
            TITULO_JOGO.get(l.jogo ?? "") ?? l.jogo,
            l.modo === "diario" ? "Diário" : "Treino",
            l.partidas,
            l.participantes,
            l.concluidas,
            pct(l.abandonadas, l.partidas),
            pct(l.vitorias, l.concluidas),
            seg(l.duracaoMedia),
            seg(l.tempoJogoMedio),
            num(l.pontuacaoMedia, 1),
          ])}
        />
      </Secao>

      <Secao titulo="Por perfil (vínculo, curso e período no momento da partida)">
        <Tabela
          cabecalho={["Vínculo", "Curso", "Período", "Partidas", "Participantes", "Abandono", "Vitórias*", "Duração média*", "Pontuação média*"]}
          linhas={porPerfil.map((l) => [
            rotuloVinculoUso(l.vinculo),
            l.curso ?? "–",
            l.periodo ? `${l.periodo}º` : "–",
            l.partidas,
            l.participantes,
            pct(l.abandonadas, l.partidas),
            pct(l.vitorias, l.concluidas),
            seg(l.duracaoMedia),
            num(l.pontuacaoMedia, 1),
          ])}
        />
      </Secao>

      <Secao titulo="Termos mais difíceis (Desafio diário)">
        <Tabela
          cabecalho={["Termo", "Vezes", "Acerto", "Erros médios", "Tempo médio até acertar"]}
          linhas={termos.map((t) => [
            NOME_TERMO.get(t.termoId) ?? t.termoId,
            t.vezes,
            pct(t.taxaAcerto, 1),
            num(t.errosMedios, 2),
            seg(t.tempoMedio),
          ])}
          vazio="Sem dados por termo no período (são coletados só no Desafio diário)."
        />
      </Secao>

      <Secao titulo="Partidas por dia (horário de Brasília)">
        <Tabela
          cabecalho={["Dia", "Partidas", "Diário", "Treino", "Participantes", "Sessões"]}
          linhas={dias.map((d) => [d.dia, d.partidas, d.diario, d.treino, d.participantes, d.sessoes])}
        />
      </Secao>

      <Secao titulo="Exportar dados (CSV)">
        <p className="text-sm text-ink-soft">
          Arquivos completos do ambiente <b>{filtro.ambiente}</b> (os outros filtros não se aplicam). Separador
          &quot;;&quot;, abre direto no Excel. Nenhum nome ou e-mail: pessoas aparecem só pelo pseudônimo{" "}
          <code>participante</code>, igual em todos os arquivos.
        </p>
        <div className="flex flex-wrap gap-2">
          <Exportar tabela="partidas" ambiente={filtro.ambiente} rotulo="Partidas" />
          <Exportar tabela="termos" ambiente={filtro.ambiente} rotulo="Desempenho por termo" />
          <Exportar tabela="cadastros" ambiente={filtro.ambiente} rotulo="Cadastros (vínculo/curso/período)" />
        </div>
      </Secao>
    </Pagina>
  );
}

function Filtros({ filtro }: { filtro: Filtro }) {
  return (
    <FormFiltros>
      <CampoFiltro rotulo="Período">
        <select name="dias" defaultValue={String(filtro.dias)} className={CAMPO_FILTRO}>
          <option value="7">Últimos 7 dias</option>
          <option value="30">Últimos 30 dias</option>
          <option value="90">Últimos 90 dias</option>
          <option value="0">Tudo</option>
        </select>
      </CampoFiltro>
      <CampoFiltro rotulo="Jogo">
        <select name="jogo" defaultValue={filtro.jogo ?? ""} className={CAMPO_FILTRO}>
          <option value="">Todos</option>
          {GAMES_META.map((g) => (
            <option key={g.slug} value={g.slug}>
              {g.title}
            </option>
          ))}
        </select>
      </CampoFiltro>
      <CampoFiltro rotulo="Modo">
        <select name="modo" defaultValue={filtro.modo ?? ""} className={CAMPO_FILTRO}>
          <option value="">Todos</option>
          <option value="diario">Diário</option>
          <option value="treino">Treino</option>
        </select>
      </CampoFiltro>
      <CampoFiltro rotulo="Vínculo">
        <select name="vinculo" defaultValue={filtro.vinculo ?? ""} className={CAMPO_FILTRO}>
          <option value="">Todos</option>
          {OPCOES_VINCULO.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.rotulo}
            </option>
          ))}
          <option value="sem">Anônimo / sem vínculo</option>
        </select>
      </CampoFiltro>
      <CampoFiltro rotulo="Ambiente">
        <select name="ambiente" defaultValue={filtro.ambiente} className={CAMPO_FILTRO}>
          {AMBIENTES.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </CampoFiltro>
      <BotaoAplicar />
    </FormFiltros>
  );
}

function Exportar({ tabela, ambiente, rotulo }: { tabela: string; ambiente: string; rotulo: string }) {
  return (
    <a
      href={`/api/admin/exportar?tabela=${tabela}&ambiente=${ambiente}`}
      className="rounded-full border-[1.5px] border-ink px-4 py-2 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper"
    >
      {rotulo}
    </a>
  );
}
