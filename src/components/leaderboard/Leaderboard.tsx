// components/leaderboard/Leaderboard.tsx
//
// Ranking da tela inicial, em dois períodos (hoje ou todos os tempos) e dois
// recortes (geral, somando todos os jogos, ou um jogo). Ordenado por
// pontuação (desempate: menor tempo); quem empata em pontos e milissegundos
// aparece na mesma posição.
//
// Mostra as 5 primeiras posições, com "Ver mais" para expandir. Se quem está
// logado não aparece entre as exibidas, sua linha vem logo abaixo delas. No modo dev, a action devolve dados de
// exemplo (ver lib/leaderboard-mock.ts).

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GAMES_META } from "@/games/meta";
import type { EntradaClassificada } from "@/games/daily/ranking";
import type { PeriodoRanking } from "@/lib/leaderboard";
import {
  obterLeaderboard,
  type ResultadoLeaderboard,
} from "@/actions/leaderboard";

// Filtro que soma todos os jogos (mesmo valor aceito pela action)
const GERAL = "geral";

// Quantas posições aparecem antes do "Ver mais"
const VISIVEIS = 5;

const ROTULOS: Record<string, string> = {
  memoria: "Memória",
  "caca-palavras": "Caça-palavras",
  forca: "Forca",
  queda: "Queda",
};

const FILTROS = [
  { slug: GERAL, rotulo: "Geral" },
  ...GAMES_META.map((g) => ({
    slug: g.slug,
    rotulo: ROTULOS[g.slug] ?? g.title,
  })),
];

const PERIODOS: { valor: PeriodoRanking; rotulo: string }[] = [
  { valor: "hoje", rotulo: "Hoje" },
  { valor: "sempre", rotulo: "Todos os tempos" },
];

function formatarTempo(ms: number | null): string {
  if (ms === null) return "--:--";
  const totalSegundos = Math.floor(ms / 1000);
  const m = String(Math.floor(totalSegundos / 60)).padStart(2, "0");
  const s = String(totalSegundos % 60).padStart(2, "0");
  const milis = String(ms % 1000).padStart(3, "0");
  return `${m}:${s}.${milis}`;
}

function descricao(periodo: PeriodoRanking, geral: boolean): string {
  if (periodo === "hoje") {
    return geral
      ? "A soma dos pontos de todos os desafios diários vencidos hoje. No empate, fica na frente quem somou menos tempo."
      : "Quem venceu o desafio diário de hoje, da maior para a menor pontuação. No empate, fica na frente o menor tempo.";
  }
  return geral
    ? "A soma dos recordes de cada jogo: a maior pontuação que cada pessoa já fez em cada desafio diário."
    : "O recorde de cada pessoa neste jogo: a maior pontuação que já fez no desafio diário.";
}

// Cor do disco atrás do número nas três primeiras posições
const MEDALHAS: Record<number, { rotulo: string; cor: string }> = {
  1: { rotulo: "Ouro", cor: "var(--medal-gold)" },
  2: { rotulo: "Prata", cor: "var(--medal-silver)" },
  3: { rotulo: "Bronze", cor: "var(--medal-bronze)" },
};

type Estado =
  | { status: "carregando" }
  | { status: "erro"; mensagem: string }
  | Extract<ResultadoLeaderboard, { status: "ok" }>;

const BOTAO_PILULA =
  "h-9 rounded-full border-[1.5px] px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export default function Leaderboard() {
  const [jogo, setJogo] = useState<string>(GERAL);
  const [periodo, setPeriodo] = useState<PeriodoRanking>("hoje");
  const [expandido, setExpandido] = useState(false);
  const [estado, setEstado] = useState<Estado>({ status: "carregando" });

  useEffect(() => {
    let cancelado = false;
    setEstado({ status: "carregando" });
    setExpandido(false);
    obterLeaderboard(jogo, periodo)
      .then((r) => {
        if (!cancelado) setEstado(r);
      })
      .catch(() => {
        if (!cancelado)
          setEstado({
            status: "erro",
            mensagem: "Não foi possível carregar o ranking.",
          });
      });
    return () => {
      cancelado = true;
    };
  }, [jogo, periodo]);

  const geral = jogo === GERAL;
  const rotuloJogo = (ROTULOS[jogo] ?? jogo).toLowerCase();
  const visiveis =
    estado.status !== "ok"
      ? []
      : expandido
        ? estado.entradas
        : estado.entradas.slice(0, VISIVEIS);
  const minhaVisivel =
    estado.status === "ok" &&
    estado.minha !== null &&
    visiveis.some((e) => e.pessoaId === estado.minha?.pessoaId);

  return (
    <section
      id="ranking"
      aria-labelledby="leaderboard-titulo"
      className="mx-auto grid w-full max-w-6xl scroll-mt-20 gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16"
    >
      <div>
        <h2
          id="leaderboard-titulo"
          className="font-display text-3xl text-ink sm:text-4xl"
        >
          Ranking
        </h2>

        <div
          role="radiogroup"
          aria-label="Período"
          className="mt-4 inline-flex rounded-full border-[1.5px] border-ink p-1"
        >
          {PERIODOS.map((p) => {
            const ativo = p.valor === periodo;
            return (
              <button
                key={p.valor}
                role="radio"
                aria-checked={ativo}
                onClick={() => setPeriodo(p.valor)}
                className={`h-8 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                  ativo ? "bg-ink text-paper" : "text-ink hover:bg-ink/5"
                }`}
              >
                {p.rotulo}
              </button>
            );
          })}
        </div>

        <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-ink-soft">
          {descricao(periodo, geral)}
        </p>

        <div
          role="tablist"
          aria-label="Filtrar por jogo"
          className="mt-6 flex flex-wrap gap-2"
        >
          {FILTROS.map((f) => {
            const ativo = f.slug === jogo;
            return (
              <button
                key={f.slug}
                role="tab"
                aria-selected={ativo}
                onClick={() => setJogo(f.slug)}
                className={`${BOTAO_PILULA} ${
                  ativo
                    ? "border-ink bg-ink text-paper"
                    : "border-rule text-ink hover:border-ink"
                }`}
              >
                {f.rotulo}
              </button>
            );
          })}
        </div>
      </div>

      <div className="self-start overflow-hidden rounded-[20px] border-[1.5px] border-ink bg-plate">
        {estado.status === "carregando" && (
          <ol aria-label="Carregando ranking" className="divide-y divide-rule">
            {[0, 1, 2].map((i) => (
              <li key={i} className="flex items-center gap-4 px-5 py-4">
                <span className="size-10 animate-pulse rounded-full bg-paper" />
                <span className="h-4 w-32 animate-pulse rounded bg-paper" />
              </li>
            ))}
          </ol>
        )}

        {estado.status === "erro" && (
          <p className="p-8 text-center text-sm text-pointer">
            {estado.mensagem}
          </p>
        )}

        {estado.status === "ok" && (
          <>
            {estado.exemplo && (
              <p className="border-b border-rule bg-highlight px-5 py-2 text-center text-xs text-on-highlight">
                Dados de exemplo (modo dev): o banco não é consultado.
              </p>
            )}

            {estado.entradas.length === 0 ? (
              <Vazio
                periodo={periodo}
                geral={geral}
                jogo={jogo}
                rotuloJogo={rotuloJogo}
              />
            ) : (
              <>
                <ol className="divide-y divide-rule">
                  {visiveis.map((e) => (
                    <Linha
                      key={e.pessoaId}
                      entrada={e}
                      destaque={e.pessoaId === estado.minha?.pessoaId}
                    />
                  ))}
                </ol>

                {/* Quem está logado e não aparece na lista acima */}
                {!minhaVisivel && (
                  <SuaPosicao
                    logado={estado.logado}
                    minha={estado.minha}
                    periodo={periodo}
                    ultimaExibida={visiveis[visiveis.length - 1]?.posicao ?? 0}
                  />
                )}

                {estado.entradas.length > VISIVEIS && (
                  <div className="border-t border-rule px-5 py-3 text-center">
                    <button
                      onClick={() => setExpandido((v) => !v)}
                      aria-expanded={expandido}
                      className={`${BOTAO_PILULA} border-ink text-ink hover:bg-paper`}
                    >
                      {expandido
                        ? "Mostrar menos"
                        : `Ver mais ${estado.entradas.length - VISIVEIS}`}
                    </button>
                    {expandido && estado.total > estado.entradas.length && (
                      <p className="mt-2 text-xs text-ink-soft">
                        Mostrando as {estado.entradas.length} primeiras de{" "}
                        {estado.total} posições.
                      </p>
                    )}
                  </div>
                )}
              </>
            )}

            {estado.entradas.length === 0 && (
              <SuaPosicao
                logado={estado.logado}
                minha={estado.minha}
                periodo={periodo}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}

function Linha({
  entrada: e,
  destaque,
}: {
  entrada: EntradaClassificada;
  destaque: boolean;
}) {
  const medalha = MEDALHAS[e.posicao];
  return (
    <li
      className={`flex items-center gap-4 px-4 py-3 sm:px-5 ${
        destaque ? "bg-brand/8" : ""
      }`}
    >
      <span
        className={`flex size-10 shrink-0 items-center justify-center rounded-full font-display text-lg tabular-nums ${
          medalha ? "text-on-accent" : "text-ink"
        }`}
        style={
          medalha
            ? {
                backgroundColor: medalha.cor,
                boxShadow: "inset 0 0 0 1.5px var(--atlas-ink)",
              }
            : undefined
        }
        aria-label={
          medalha
            ? `Posição ${e.posicao} (medalha de ${medalha.rotulo.toLowerCase()})`
            : `Posição ${e.posicao}`
        }
      >
        {e.posicao}
      </span>
      <span className="min-w-0 flex-1">
        {/* ph-no-capture: nomes não vão para as gravações do PostHog */}
        <span className="ph-no-capture block truncate font-medium text-ink">
          {e.nome}
          {destaque && <span className="sr-only"> (você)</span>}
        </span>
        <span className="flex gap-3 text-xs text-ink-soft">
          {e.jogos !== undefined && (
            <span>
              {e.jogos} de {GAMES_META.length}{" "}
              {e.jogos === 1 ? "jogo" : "jogos"}
            </span>
          )}
          {e.empatado && <span>Empatado</span>}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block font-semibold tabular-nums text-ink">
          {e.pontuacao} pts
        </span>
        <span className="block text-xs tabular-nums text-ink-soft">
          {formatarTempo(e.tempoMilissegundos)}
        </span>
      </span>
    </li>
  );
}

// Linha de quem está logado quando ela não aparece entre as exibidas: fica
// dentro da tabela, logo abaixo das posições. Se há posições puladas entre a
// última exibida e a sua, uma faixa com "⋯" marca o intervalo.
function SuaPosicao({
  logado,
  minha,
  periodo,
  ultimaExibida = 0,
}: {
  logado: boolean;
  minha: EntradaClassificada | null;
  periodo: PeriodoRanking;
  /** Posição da última linha exibida acima (0 se nenhuma) */
  ultimaExibida?: number;
}) {
  const aviso = "border-t border-rule px-5 py-3 text-center text-sm text-ink-soft";
  if (!logado) {
    return <p className={aviso}>Entre com Google para ver sua posição.</p>;
  }
  if (!minha) {
    return (
      <p className={aviso}>
        {periodo === "hoje"
          ? "Você ainda não venceu um desafio que conte aqui hoje."
          : "Você ainda não pontuou aqui."}
      </p>
    );
  }
  const pulou = minha.posicao > ultimaExibida + 1;
  return (
    <ol aria-label="Sua posição" className="border-t border-rule">
      {pulou && (
        <li
          aria-hidden="true"
          className="border-b border-rule bg-paper text-center text-sm leading-6 tracking-[0.3em] text-ink-soft"
        >
          ⋯
        </li>
      )}
      <Linha entrada={minha} destaque />
    </ol>
  );
}

function Vazio({
  periodo,
  geral,
  jogo,
  rotuloJogo,
}: {
  periodo: PeriodoRanking;
  geral: boolean;
  jogo: string;
  rotuloJogo: string;
}) {
  const titulo =
    periodo === "sempre"
      ? "Ainda não há recordes aqui."
      : geral
        ? "Ninguém venceu um desafio hoje ainda."
        : `Ninguém venceu o desafio de ${rotuloJogo} hoje.`;
  const classeBotao =
    "flex h-11 items-center rounded-full bg-ink px-5 text-sm font-semibold text-paper transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
      <p className="font-display text-xl text-ink">{titulo}</p>
      {geral ? (
        <a href="#jogos" className={classeBotao}>
          Escolher um jogo
        </a>
      ) : (
        <Link href={`/${jogo}/diario`} className={classeBotao}>
          Jogar o desafio de {rotuloJogo}
        </Link>
      )}
    </div>
  );
}
