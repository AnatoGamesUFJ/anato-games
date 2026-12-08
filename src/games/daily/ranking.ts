// src/games/daily/ranking.ts
//
// Regras puras do ranking diário (sem I/O): ordenação e posições.
//
// Ordem: maior pontuação primeiro; em empate de pontos, menor tempo primeiro.
// Quem empata em pontuação E em milissegundos divide a mesma posição
// ("ranking de competição": 1, 2, 2, 4 — o próximo colocado pula as posições
// ocupadas pelo grupo).

export interface EntradaRanking {
  pessoaId: string;
  nome: string;
  pontuacao: number;
  /** Tempo da partida em milissegundos (null se não registrado) */
  tempoMilissegundos: number | null;
  /** Só no ranking geral: em quantos jogos a pessoa pontuou */
  jogos?: number;
}

export interface EntradaClassificada extends EntradaRanking {
  posicao: number;
  /** true se mais de uma pessoa ocupa essa mesma posição */
  empatado: boolean;
}

/** Só o primeiro nome, para não expor o nome completo no ranking público. */
export function primeiroNome(nomeCompleto: string): string {
  const [primeiro] = nomeCompleto.trim().split(/\s+/);
  return primeiro || "Jogador";
}

function tempoParaOrdem(tempo: number | null): number {
  return tempo === null ? Number.POSITIVE_INFINITY : tempo;
}

export function compararEntradas(a: EntradaRanking, b: EntradaRanking): number {
  if (a.pontuacao !== b.pontuacao) return b.pontuacao - a.pontuacao;
  const ta = tempoParaOrdem(a.tempoMilissegundos);
  const tb = tempoParaOrdem(b.tempoMilissegundos);
  if (ta !== tb) return ta < tb ? -1 : 1;
  return 0;
}

export function classificar(entradas: EntradaRanking[]): EntradaClassificada[] {
  const ordenadas = [...entradas].sort(
    (a, b) => compararEntradas(a, b) || a.nome.localeCompare(b.nome, "pt-BR"),
  );

  const resultado: EntradaClassificada[] = [];
  ordenadas.forEach((entrada, i) => {
    const anterior = resultado[i - 1];
    const mesmaPosicao = anterior && compararEntradas(anterior, entrada) === 0;
    resultado.push({
      ...entrada,
      posicao: mesmaPosicao ? anterior.posicao : i + 1,
      empatado: false,
    });
  });

  const contagem = new Map<number, number>();
  resultado.forEach((e) =>
    contagem.set(e.posicao, (contagem.get(e.posicao) ?? 0) + 1),
  );
  return resultado.map((e) => ({
    ...e,
    empatado: (contagem.get(e.posicao) ?? 0) > 1,
  }));
}

export interface RecorteRanking {
  /** As primeiras `limite` entradas, para exibir */
  entradas: EntradaClassificada[];
  /** Quantas pessoas há no ranking completo */
  total: number;
  /** A entrada de quem está logado (mesmo fora das primeiras), ou null */
  minha: EntradaClassificada | null;
}

/** Corta o ranking completo para exibição sem perder a posição de quem pediu. */
export function recortarRanking(
  todas: EntradaClassificada[],
  pessoaId: string | null,
  limite: number,
): RecorteRanking {
  return {
    entradas: todas.slice(0, limite),
    total: todas.length,
    minha:
      pessoaId === null
        ? null
        : (todas.find((e) => e.pessoaId === pessoaId) ?? null),
  };
}
