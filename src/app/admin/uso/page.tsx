// Aba "Uso do site": números vindos do PostHog (navegação, cliques, origem,
// aparelhos, gravações). Protegida pelo layout de /admin. Os dados das
// partidas e do desempenho por termo ficam na aba "Dados do sistema".

import { OPCOES_VINCULO } from "@/lib/vinculo";
import { posthogConfigurado, urlPostHog } from "@/lib/posthog/api";
import {
  AMBIENTES_USO,
  lerFiltroUso,
  painelUso,
  type FiltroUso,
  type Resultado,
} from "@/lib/posthog/consultas";
import {
  Aviso,
  BotaoAplicar,
  BotaoAtualizar,
  CAMPO_FILTRO,
  CampoFiltro,
  FormFiltros,
  Numero,
  Pagina,
  Secao,
  Tabela,
  duracao,
  pct,
  rotuloVinculoUso,
} from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function UsoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filtro = lerFiltroUso(params);

  if (!posthogConfigurado()) {
    return (
      <Pagina aba="uso">
        <Aviso tipo="info">
          PostHog não configurado no servidor: defina <code>POSTHOG_API_KEY_PESSOAL</code> e{" "}
          <code>POSTHOG_PROJECT_ID</code> (ver README).
        </Aviso>
      </Pagina>
    );
  }

  const p = await painelUso(filtro, params.atualizar === "1");
  const minutos = Math.max(0, Math.round((Date.now() - p.geradoEm) / 60000));
  const linkReplay = (sessao: string) => urlPostHog(`/replay/${sessao}`);

  return (
    <Pagina aba="uso">
      <Filtros filtro={filtro} />

      <p className="-mt-4 text-xs text-ink-soft">
        Dados do PostHog, atualizados {minutos === 0 ? "agora" : `há ${minutos} min`} (guardados por 10 min para
        não estourar o limite da API).{" "}
        <BotaoAtualizar href={`/admin/uso?${new URLSearchParams({ ...filtroParaUrl(filtro), atualizar: "1" })}`}>
          Atualizar agora
        </BotaoAtualizar>
        . As páginas do próprio painel não entram na conta. Para análises mais profundas, mapas de calor e
        gravações:{" "}
        <a href={urlPostHog() ?? "#"} target="_blank" rel="noreferrer" className="font-semibold underline">
          abrir o PostHog
        </a>
        .
      </p>

      <Secao
        titulo="Resumo do período"
        ajuda="Visitantes de quem não fez login são contados por aba (o PostHog não guarda cookie), então ficam próximos do número de sessões."
      >
        <Bloco r={p.resumo}>
          {(r) => (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <Numero rotulo="Páginas vistas" valor={r.paginas} />
              <Numero rotulo="Visitantes" valor={r.visitantes} />
              <Numero rotulo="Sessões" valor={r.sessoes} />
              <Numero rotulo="Cliques" valor={r.cliques} />
              <Numero rotulo="Cliques de frustração" valor={r.frustracao} />
              <Numero rotulo="Partidas iniciadas" valor={r.partidas} />
            </div>
          )}
        </Bloco>
      </Secao>

      <div className="grid gap-8 lg:grid-cols-2">
        <Secao titulo="Sessões" ajuda="Sessão = visita contínua numa aba (termina após 30 min parado).">
          <Bloco r={p.sessoes}>
            {(s) => (
              <Tabela
                cabecalho={["Métrica", "Valor"]}
                linhas={[
                  ["Duração média", duracao(s.duracaoMedia)],
                  ["Duração mediana", duracao(s.duracaoMediana)],
                  ["Viram 1 página e saíram sem jogar", `${s.soUmaPagina} (${pct(s.soUmaPagina, s.total)})`],
                ]}
              />
            )}
          </Bloco>
        </Secao>

        <Secao titulo="Funil das sessões" ajuda="Percentuais sobre o total de sessões.">
          <Bloco r={p.funil}>
            {(f) => (
              <Tabela
                cabecalho={["Etapa", "Sessões", "%"]}
                linhas={[
                  ["Visitaram o site", f.sessoes, "100%"],
                  ["Estavam logadas", f.logadas, pct(f.logadas, f.sessoes)],
                  ["Começaram uma partida", f.iniciou, pct(f.iniciou, f.sessoes)],
                  ["Terminaram uma partida", f.terminou, pct(f.terminou, f.sessoes)],
                  ["Abandonaram uma partida", f.abandonou, pct(f.abandonou, f.sessoes)],
                ]}
              />
            )}
          </Bloco>
        </Secao>
      </div>

      <Secao titulo="Por perfil (vínculo, curso e período informados)">
        <Bloco r={p.perfil}>
          {(linhas) => (
            <Tabela
              cabecalho={["Vínculo", "Curso", "Período", "Visitantes", "Sessões", "Páginas", "Cliques", "Partidas"]}
              linhas={linhas.map((l) => [
                rotuloVinculoUso(l.vinculo),
                l.curso ?? "–",
                l.periodo ? `${l.periodo}º` : "–",
                l.visitantes,
                l.sessoes,
                l.paginas,
                l.cliques,
                l.partidas,
              ])}
            />
          )}
        </Bloco>
      </Secao>

      <div className="grid gap-8 lg:grid-cols-2">
        <Secao titulo="Páginas mais vistas">
          <Bloco r={p.paginas}>
            {(linhas) => (
              <Tabela
                cabecalho={["Página", "Vistas", "Sessões"]}
                linhas={linhas.map((l) => [l.pagina, l.vistas, l.sessoes])}
              />
            )}
          </Bloco>
        </Secao>

        <Secao titulo="De onde vieram (por sessão)">
          <Bloco r={p.origemEAparelho}>
            {(o) => (
              <Tabela cabecalho={["Origem", "Sessões"]} linhas={o.origens.map((l) => [l.rotulo, l.sessoes])} />
            )}
          </Bloco>
        </Secao>

        <Secao titulo="Aparelho e sistema (por sessão)">
          <Bloco r={p.origemEAparelho}>
            {(o) => (
              <Tabela cabecalho={["Aparelho · sistema", "Sessões"]} linhas={o.aparelhos.map((l) => [l.rotulo, l.sessoes])} />
            )}
          </Bloco>
        </Secao>

        <Secao titulo="Navegador (por sessão)">
          <Bloco r={p.origemEAparelho}>
            {(o) => (
              <Tabela cabecalho={["Navegador", "Sessões"]} linhas={o.navegadores.map((l) => [l.rotulo, l.sessoes])} />
            )}
          </Bloco>
        </Secao>
      </div>

      <Secao
        titulo="O que mais clicam"
        ajuda="Texto do botão/link clicado. Cliques de frustração = vários cliques seguidos no mesmo lugar (sinal de que algo não respondeu como a pessoa esperava)."
      >
        <Bloco r={p.cliques}>
          {(linhas) => (
            <Tabela
              cabecalho={["Página", "Onde clicou", "Cliques", "Frustração"]}
              linhas={linhas.map((l) => [l.pagina, l.alvo, l.cliques, l.frustracao])}
              vazio="Nenhum clique registrado no período."
            />
          )}
        </Bloco>
      </Secao>

      <Secao titulo="Acessos por dia (horário de Brasília)">
        <Bloco r={p.porDia}>
          {(linhas) => (
            <Tabela
              cabecalho={["Dia", "Páginas", "Visitantes", "Sessões", "Cliques", "Partidas"]}
              linhas={linhas.map((l) => [l.dia, l.paginas, l.visitantes, l.sessoes, l.cliques, l.partidas])}
            />
          )}
        </Bloco>
      </Secao>

      <Secao
        titulo="Gravações de sessão mais recentes"
        ajuda="Abrem no PostHog (é preciso estar logado lá). Campos de texto, nomes e fotos aparecem ocultos."
      >
        <Bloco r={p.gravacoes}>
          {(linhas) => (
            <Tabela
              cabecalho={["Início", "Primeira página", "Duração", "Tempo ativo", "Cliques", ""]}
              linhas={linhas.map((l) => [
                l.inicio,
                l.caminho,
                duracao(l.duracao),
                duracao(l.ativoMs === null ? null : l.ativoMs / 1000),
                l.cliques,
                <a key={l.sessao} href={linkReplay(l.sessao) ?? "#"} target="_blank" rel="noreferrer" className="font-semibold underline">
                  Assistir
                </a>,
              ])}
              vazio="Nenhuma gravação no período."
            />
          )}
        </Bloco>
      </Secao>
    </Pagina>
  );
}

/** Mostra o conteúdo, ou o erro daquela consulta sem derrubar o resto. */
function Bloco<T>({ r, children }: { r: Resultado<T>; children: (dados: T) => React.ReactNode }) {
  if (!r.ok) return <Aviso>Não foi possível consultar o PostHog: {r.erro}</Aviso>;
  return <>{children(r.dados)}</>;
}

function filtroParaUrl(f: FiltroUso): Record<string, string> {
  return { dias: String(f.dias), ambiente: f.ambiente, vinculo: f.vinculo ?? "" };
}

function Filtros({ filtro }: { filtro: FiltroUso }) {
  return (
    <FormFiltros>
      <CampoFiltro rotulo="Período">
        <select name="dias" defaultValue={String(filtro.dias)} className={CAMPO_FILTRO}>
          <option value="7">Últimos 7 dias</option>
          <option value="30">Últimos 30 dias</option>
          <option value="90">Últimos 90 dias</option>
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
          {AMBIENTES_USO.map((a) => (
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
