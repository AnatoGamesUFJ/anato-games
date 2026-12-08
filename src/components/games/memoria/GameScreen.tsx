// components/screens/GameScreen.tsx

import Card from "@/components/ui/card";
import { CardData, GameStatus, LevelConfig } from "./types";
import GameHeader from "@/components/shell/GameHeader";
import LevelCompleteOverlay from "./LevelCompleteOverlay";
import { formatTime } from "@/utils/format-time";
import { Award, Timer } from "lucide-react";
import React from "react";
import type { ResultadoRegistro } from "@/actions/progresso";
import { DailyResultModal } from "@/components/games/DailyResultModal";

interface GameScreenProps {
  playerName: string;
  gameStatus: GameStatus;
  currentLevelConfig: LevelConfig;
  /** Segundos de jogo acumulados (crescente) */
  elapsedMilliseconds: number;
  score: number;
  cards: CardData[];
  isFlippingDisabled: boolean;
  isFinalLevel: boolean;
  handleCardClick: (id: number) => void;
  nextLevel: () => void;
  goToStart: () => void;
  modo: "diario" | "treino";
  dailyRestored?: boolean;
  dailyResult?: { resultado: ResultadoRegistro | null; enviando: boolean; retry: () => void };
}

// Colunas/linhas do tabuleiro por quantidade de cartas e breakpoint.
// São expostas como CSS vars (--c / --r) para que o grid calcule o próprio
// aspect-ratio e se ajuste ao espaço disponível sem estourar a tela.
// (Evitamos as classes grid-cols-N porque o globals.css força aspect-ratio 1/1
// nos filhos delas.)
const getBoardDimensions = (count: number) => {
  if (count <= 4) return "[--c:2] [--r:2]"; // 2x2
  if (count <= 8) return "[--c:2] [--r:4] md:[--c:4] md:[--r:2]"; // 2x4 / 4x2
  if (count <= 12) return "[--c:3] [--r:4] md:[--c:4] md:[--r:3]"; // 3x4 / 4x3
  if (count <= 16) return "[--c:4] [--r:4]"; // 4x4
  return "[--c:4] [--r:6] lg:[--c:6] lg:[--r:4]"; // 4x6 / 5x5
};

const GameScreen: React.FC<GameScreenProps> = ({
  playerName,
  gameStatus,
  currentLevelConfig,
  elapsedMilliseconds,
  score,
  cards,
  isFlippingDisabled,
  isFinalLevel,
  handleCardClick,
  nextLevel,
  goToStart,
  modo,
  dailyRestored = false,
  dailyResult,
}) => {
  const levelComplete =
    gameStatus === GameStatus.Win || gameStatus === GameStatus.FinalWin;
  const memorizing = gameStatus === GameStatus.InitialFlip;

  return (
    // Tela cheia: cobre a casca (GameShell) para o header ocupar toda a largura
    <div className="game-grid-background fixed inset-0 z-10 flex select-none flex-col">
      <GameHeader
        title="AnatoMatch"
        onBack={goToStart}
        stats={[
          { icon: Timer, value: formatTime(Math.floor(elapsedMilliseconds / 1000)), label: "Tempo decorrido" },
          {
            icon: Award,
            value: score,
            label: "Pontuação",
            iconClassName: "text-gold",
          },
        ]}
        info={
          memorizing
            ? `Nível ${currentLevelConfig.level} - Memorize as cartas!`
            : `Nível ${currentLevelConfig.level} - ${playerName}`
        }
      />

      {/* Área do tabuleiro: ocupa o espaço restante e centraliza o grid */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center p-3 sm:p-6"
        style={{ containerType: "size" }}
      >
        <div
          className={`grid gap-2 sm:gap-3 ${getBoardDimensions(cards.length)}`}
          style={{
            gridTemplateColumns: "repeat(var(--c), minmax(0, 1fr))",
            gridTemplateRows: "repeat(var(--r), minmax(0, 1fr))",
            // Cartas 3:4 — o grid assume a proporção do conjunto e encolhe
            // para caber tanto na largura quanto na altura disponíveis.
            aspectRatio: "calc(var(--c) * 3 / (var(--r) * 4))",
            width:
              "min(100cqw, calc(100cqh * var(--c) * 3 / (var(--r) * 4)))",
          }}
        >
          {cards.map((card) => (
            <div key={card.id} className="h-full w-full min-h-0 min-w-0">
              <Card
                card={card}
                onClick={handleCardClick}
                isFlippingDisabled={isFlippingDisabled}
              />
            </div>
          ))}
        </div>

        {/* Nível concluído: painel sobre o tabuleiro, mantendo header e sub-barra */}
        {levelComplete && (modo === "treino" || !isFinalLevel) && (
          <LevelCompleteOverlay
            score={score}
            elapsedMilliseconds={elapsedMilliseconds}
            currentLevelConfig={currentLevelConfig}
            isFinal={isFinalLevel}
            nextLevel={nextLevel}
            goToStart={goToStart}
          />
        )}
      </div>
      <DailyResultModal jogo="memoria" open={modo === "diario" && gameStatus === GameStatus.FinalWin && !dailyRestored} score={score} elapsedMilliseconds={elapsedMilliseconds} won={true}
        resultado={dailyResult?.resultado ?? null} enviando={dailyResult?.enviando ?? true} onRetry={dailyResult?.retry ?? (() => undefined)} />
    </div>
  );
};

export default GameScreen;
