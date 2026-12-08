"use client";

import { useState } from "react";
import GameShell from "@/components/shell/GameShell";
import { getGameBySlug } from "@/games/registry";
import { randomSeed } from "@/utils/seeded-random";
import { seedDoDia } from "@/games/daily/dia";
import type { ModoJogo } from "@/games/modes";
import DailyProgressModal from "@/components/games/DailyProgressModal";
import type { ResumoDiario } from "@/lib/progresso";

export default function GameRoute({ slug, modo, dia, numeroDoDia, resumo }: {
  slug: string; modo: ModoJogo; dia?: string; numeroDoDia?: number; resumo?: ResumoDiario;
}) {
  const [progressOpen, setProgressOpen] = useState(Boolean(resumo?.jogouHoje));
  const game = getGameBySlug(slug);
  const [seed, setSeed] = useState(() => modo === "diario" && dia && numeroDoDia !== undefined ? seedDoDia(slug, numeroDoDia) : randomSeed());
  if (!game) return null;
  const Component = game.component;
  const playAgain = modo === "treino" ? () => setSeed(randomSeed()) : undefined;
  return (
    <GameShell>
      {resumo?.jogouHoje && <DailyProgressModal open={progressOpen} resumo={resumo} onClose={() => setProgressOpen(false)} />}
      <Component key={`${slug}-${seed}`} modo={modo} seed={seed} onPlayAgain={playAgain}
        dailyState={modo === "diario" ? resumo?.estadoDiario : undefined}
        daily={dia && numeroDoDia !== undefined ? { dia, numeroDoDia } : undefined} />
    </GameShell>
  );
}
