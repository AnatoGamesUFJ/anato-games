"use client";

import { useCallback, useState } from "react";
import { salvarResultadoDiario, type ResultadoRegistro } from "@/actions/progresso";
import { formatTime } from "@/utils/format-time";

export function useDailySubmission(jogo: string, dia?: string) {
  const [resultado, setResultado] = useState<ResultadoRegistro | null>(null);
  const [enviando, setEnviando] = useState(false);
  const enviar = useCallback(async (pontuacao: number, tempoMilissegundos: number, venceu: boolean, estadoDiario: unknown = { versao: 1, jogo }) => {
    if (!dia || enviando || resultado?.status === "salvo" || resultado?.status === "ja-jogou") return;
    setEnviando(true);
    setResultado(await salvarResultadoDiario({ jogo, dia, pontuacao, tempoMilissegundos, venceu, estadoDiario }));
    setEnviando(false);
  }, [dia, enviando, jogo, resultado?.status]);
  return { resultado, enviando, enviar, tentarNovamente: () => setResultado(null) };
}

export function DailyResultModal({
  open, jogo, score, elapsedMilliseconds, won, resultado, enviando, onRetry,
}: {
  open: boolean; jogo: string; score: number; elapsedMilliseconds: number; won: boolean;
  resultado: ResultadoRegistro | null; enviando: boolean; onRetry: () => void;
}) {
  if (!open) return null;
  const saved = resultado?.status === "salvo";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-2xl bg-plate p-6 text-center shadow-2xl">
        <h2 className="text-2xl font-bold">{won ? "Desafio concluído!" : "Desafio encerrado"}</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-paper p-3"><b className="block text-xl">{score}</b><span>Pontos</span></div>
          <div className="rounded-xl bg-paper p-3"><b className="block text-xl">{formatTime(Math.floor(elapsedMilliseconds / 1000))}</b><span>Tempo</span></div>
        </div>
        <p className="mt-4 text-sm text-ink-soft">
          {enviando ? "Salvando seu resultado..." : saved ? `Ofensiva: ${resultado.progresso.ofensivaAtual} dia(s)` : resultado?.status === "erro" ? resultado.mensagem : "Preparando resultado..."}
        </p>
        {resultado?.status === "erro" && <button onClick={onRetry} className="mt-3 rounded-xl border px-4 py-2">Tentar salvar novamente</button>}
        <div className="mt-5 flex gap-2">
          <a href="/" className="flex-1 rounded-xl bg-action px-3 py-2 font-semibold text-on-action">Estante</a>
          <a href={`/${jogo}/treino`} className="flex-1 rounded-xl border px-3 py-2 font-semibold">Treino</a>
        </div>
      </div>
    </div>
  );
}
