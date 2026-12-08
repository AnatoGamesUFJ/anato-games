// components/games/memoria/LevelCompleteOverlay.tsx
//
// Painel exibido SOBRE o tabuleiro quando um nível é concluído (substitui as
// antigas telas WinScreen/GameOverScreen, que trocavam a tela inteira e
// escondiam o header). O header e a sub-barra continuam visíveis e o tempo
// fica parado enquanto o painel está aberto.

import { LevelConfig } from "./types";
import { formatTime } from "@/utils/format-time";
import { motion } from "motion/react";
import { ArrowRight, Award, CheckCircle, Home, Timer } from "lucide-react";
import React from "react";
import { useSession } from "next-auth/react";

interface LevelCompleteOverlayProps {
  score: number;
  /** Segundos de jogo acumulados até aqui */
  elapsedMilliseconds: number;
  currentLevelConfig: LevelConfig;
  isFinal: boolean;
  nextLevel: () => void;
  goToStart: () => void;
}

const LevelCompleteOverlay: React.FC<LevelCompleteOverlayProps> = ({
    score,
    elapsedMilliseconds,
    currentLevelConfig,
    isFinal,
    nextLevel,
    goToStart,
}) => {

    const { data: session } = useSession();
  const rawName = session?.user?.name?.split(" ")[0] ?? "Jogador";
  const firstName = rawName.charAt(0).toUpperCase() + rawName.slice(1).toLowerCase();

  return (
  // O atraso deixa a última carta terminar de virar antes do painel aparecer.
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ duration: 0.3, delay: 0.7 }}
    className="absolute inset-0 z-20 flex items-center justify-center bg-paper/75 p-4 backdrop-blur-sm"
  >
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.25, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
      role="dialog"
      aria-label={`Nível ${currentLevelConfig.level} concluído`}
      className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-border bg-background p-6 text-center shadow-2xl"
    >
      <CheckCircle className="mb-3 size-12 text-success" />
      <h2 className="text-2xl font-extrabold text-success">
        {isFinal
          ? "Você é um MESTRE da Anatomia!"
          : `Nível ${currentLevelConfig.level} concluído!`}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Parabéns, {firstName}!
      </p>

      <div className="mt-5 grid w-full grid-cols-2 gap-3">
        <div className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-muted p-3 shadow-md">
          <Timer className="size-5 text-ink-soft" />
          <span className="text-xl font-bold tabular-nums">
            {formatTime(Math.floor(elapsedMilliseconds / 1000))}
          </span>
          <span className="text-xs text-muted-foreground">Tempo</span>
        </div>
        <div className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-muted p-3 shadow-md">
          <Award className="size-5 text-gold" />
          <span className="text-xl font-bold tabular-nums">{score}</span>
          <span className="text-xs text-muted-foreground">Pontos</span>
        </div>
      </div>

      <div className="mt-5 flex w-full flex-col gap-2">
        {isFinal ? (
          <button
            onClick={goToStart}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-action px-4 py-2.5 text-sm font-bold text-on-action shadow-md transition-colors hover:bg-action-hover"
          >
            <Home className="size-4" /> Voltar à estante
          </button>
        ) : (
          <>
            <button
              onClick={nextLevel}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-action px-4 py-2.5 text-sm font-bold text-on-action shadow-md transition-colors hover:bg-action-hover"
            >
              Próximo nível ({currentLevelConfig.level + 1})
              <ArrowRight className="size-4" />
            </button>
            <button
              onClick={goToStart}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-success px-4 py-2 text-sm font-semibold text-success transition-colors hover:bg-success-soft"
            >
              <Home className="size-4" /> Voltar à estante
            </button>
          </>
        )}
      </div>
    </motion.div>
  </motion.div>
  );
};

export default LevelCompleteOverlay;
