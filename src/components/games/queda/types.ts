export interface QuedaRodada {
  /** Id estável do termo no catálogo, ex: "olecrano" */
  id: string;
  /** Texto exibido no resultado, ex: "Olécrano" */
  display: string;
  /** Texto normalizado usado para comparar a resposta, ex: "OLECRANO" */
  normalized: string;
  dica?: string;
  imagem: string;
  /** Tempo que a imagem leva do topo até o chão */
  duracaoMs: number;
  /** Posição horizontal da queda, de 0 (esquerda) a 1 (direita) */
  x: number;
}

export type ResultadoRodada = "acerto" | "queda";

export type GameStatus = "pronto" | "playing" | "won" | "lost";

export interface QuedaState {
  rodadas: QuedaRodada[];
  /** Índice da rodada em jogo (ou a próxima, durante a transição) */
  atual: number;
  /** Resultado de cada rodada já encerrada, na ordem */
  resultados: ResultadoRodada[];
  vidas: number;
  maxVidas: number;
  /** Respostas enviadas que não batiam com o nome */
  erros: number;
  status: GameStatus;
  score: number;
  /** Pontos do último envio (positivo = acerto, negativo = erro); null se ainda não houve */
  lastGain: { points: number; bonus: number } | null;
  /** Feedback entre uma rodada e outra; enquanto existe, nada cai */
  transicao: { tipo: ResultadoRodada; display: string } | null;
  startedAt: number;
  finishedAt: number | null;
}

export interface QuedaEstadoDiario {
  versao: 1;
  jogo: "queda";
  rodadas: QuedaRodada[];
  resultados: ResultadoRodada[];
  vidas: number;
  erros: number;
  status: "won" | "lost";
  score: number;
  elapsedMilliseconds: number;
}
