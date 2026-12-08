"use client";

import { X, Flame, Trophy, Timer, Award } from "lucide-react";
import type React from "react";
import type { ResumoDiario } from "@/lib/progresso";
import { formatTime } from "@/utils/format-time";

export default function DailyProgressModal({
  open,
  resumo,
  onClose,
}: {
  open: boolean;
  resumo: ResumoDiario;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="relative w-full max-w-md rounded-3xl bg-plate p-6 text-ink shadow-2xl">
        <button onClick={onClose} aria-label="Fechar progresso" className="absolute right-4 top-4 rounded-full p-2 text-ink-soft hover:bg-paper">
          <X className="size-5" />
        </button>
        <h2 className="text-center text-2xl font-extrabold">Progresso do desafio</h2>
        <p className="mt-1 text-center text-sm text-ink-soft">Você já concluiu o desafio de hoje.</p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={<Trophy />} value={resumo.pontuacaoDiaria ?? 0} label="Pontos hoje" />
          <Stat icon={<Award />} value={resumo.maiorPontuacao} label="Maior pontuação" />
          <Stat icon={<Flame />} value={resumo.ofensivaAtual} label="Ofensiva atual" />
          <Stat icon={<Flame />} value={resumo.maiorOfensiva} label="Maior ofensiva" />
        </div>
        <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-paper p-3 text-sm">
          <Timer className="size-4" />
          Melhor tempo: <strong>{resumo.melhorTempoMilissegundos == null ? "—" : formatTime(Math.floor(resumo.melhorTempoMilissegundos / 1000))}</strong>
        </div>
        {resumo.tempoDiarioMilissegundos != null && (
          <p className="mt-3 text-center text-xs text-ink-soft">
            Tempo no desafio de hoje:{" "}
            <strong>{formatTime(Math.floor(resumo.tempoDiarioMilissegundos / 1000))}</strong>
            {resumo.venceuDiario === false ? " — tentativa encerrada" : ""}
          </p>
        )}
        <p className="mt-5 text-center text-xs text-ink-soft">Feche esta janela para visualizar o jogo completo.</p>
        <button onClick={onClose} className="mt-4 w-full rounded-xl bg-action px-4 py-2.5 font-bold text-on-action hover:bg-action-hover">Ver jogo</button>
      </div>
    </div>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return <div className="rounded-xl bg-paper p-3 text-center"><div className="mx-auto mb-1 size-5 text-action">{icon}</div><b className="block text-xl">{value}</b><span className="text-[11px] text-ink-soft">{label}</span></div>;
}
