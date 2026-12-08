"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useHangmanLogic } from "./useHangmanLogic";
import HangmanDrawing from "./HangmanDrawing";
import { Button } from "@/components/ui/button";
import GameHeader from "@/components/shell/GameHeader";
import { formatTime } from "@/utils/format-time";
import { Timer, Trophy } from "lucide-react";
import type { GameProps } from "@/games/modes";
import { usePartidaMetrica } from "@/lib/metricas/usePartidaMetrica";
import { termoIdPorNormalizado } from "@/games/content/termos";
import type { ForcaEstadoDiario } from "./types";
import {
  DailyResultModal,
  useDailySubmission,
} from "@/components/games/DailyResultModal";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function ForcaGame({
  modo,
  seed,
  daily,
  onPlayAgain,
  dailyState,
}: GameProps) {
  const router = useRouter();
  const restored = modo === "diario" ? parseForcaState(dailyState) : undefined;
  const { state, guessLetter, restart } = useHangmanLogic(
    modo === "diario" ? seed : undefined,
    restored,
  );
  const dailySubmit = useDailySubmission("forca", daily?.dia);
  const {
    word,
    guessedLetters,
    wrongCount,
    maxWrong,
    status,
    score: rawScore,
    lastGain,
    startedAt,
    finishedAt,
  } = state;

  const score = Math.max(0, rawScore);

  // Cronômetro: conta para cima e congela quando a partida termina.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (status !== "playing") return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [status, startedAt]);
  const elapsedMilliseconds = Math.max(0, (finishedAt ?? now) - startedAt);
  useEffect(() => {
    if (modo === "diario" && status !== "playing" && !restored)
      void dailySubmit.enviar(score, elapsedMilliseconds, status === "won", {
        versao: 1,
        jogo: "forca",
        word,
        guessedLetters,
        wrongCount,
        status,
        score,
        elapsedMilliseconds,
      });
  }, [
    modo,
    status,
    score,
    elapsedMilliseconds,
    dailySubmit.enviar,
    restored,
    word,
    guessedLetters,
    wrongCount,
  ]);

  // ---- Métricas (lib/metricas/usePartidaMetrica.ts) ---------------------
  // Uma palavra por partida: acertou = venceu; erros = letras erradas.
  const metrica = usePartidaMetrica("forca", modo);
  const termoId = termoIdPorNormalizado(word.normalized);
  const errosAnteriores = useRef(wrongCount);
  useEffect(() => {
    if (restored || status !== "playing") return;
    metrica.iniciar();
    if (termoId) metrica.apresentar([termoId]);
  }, [restored, status, termoId, metrica]);
  useEffect(() => {
    if (wrongCount > errosAnteriores.current && termoId) metrica.erro(termoId);
    errosAnteriores.current = wrongCount;
  }, [wrongCount, termoId, metrica]);
  useEffect(() => {
    if (restored || status === "playing") return;
    if (status === "won" && termoId) metrica.acerto(termoId);
    metrica.detalhes({ letrasErradas: wrongCount, letrasTentadas: guessedLetters.length });
    metrica.finalizar({ pontuacao: score, venceu: status === "won", tempoJogoMs: elapsedMilliseconds });
  }, [restored, status, termoId, metrica, wrongCount, guessedLetters.length, score, elapsedMilliseconds]);

  const goToStart = useCallback(() => {
    router.push("/");
  }, [router]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (/^[a-zA-Z]$/.test(e.key)) {
        guessLetter(e.key);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [guessLetter]);

  const guessedSet = new Set(
    guessedLetters.map((g: { letter: string }) => g.letter),
  );

  function renderWord() {
    // Coloca cada palavra em sua própria linha (centralizada) para evitar
    // que as linhas de sublinhado se sobreponham entre palavras.
    const words = word.display.split(" ");
    let normalizedIndex = 0;

    return words.map((w: string, wi: number) => {
      // Container de palavra: ocupa 100% da largura e centraliza as letras
      return (
        <div key={wi} className="w-full flex flex-wrap justify-center mb-2">
          {w.split("").map((char: string, ci: number) => {
            const normalizedChar = word.normalized[normalizedIndex];
            normalizedIndex++;

            const revealed =
              guessedSet.has(normalizedChar) || status === "lost";

            return (
              <span
                key={`${wi}-${ci}`}
                className="inline-flex h-7 min-[400px]:h-8 sm:h-10 w-5 min-[400px]:w-6 sm:w-8 items-end justify-center border-b-2 border-ink-soft mx-0.5 text-lg min-[400px]:text-xl sm:text-2xl leading-none font-bold uppercase"
              >
                {revealed ? char : ""}
              </span>
            );
          })}
        </div>
      );
    });
  }

  return (
    // Tela cheia: cobre a casca (GameShell) para o header ocupar toda a largura
    <div className="game-grid-background fixed inset-0 z-10 flex flex-col overflow-y-auto select-none">
      <GameHeader
        title="Forca Anatômica"
        onBack={goToStart}
        stats={[
          {
            icon: Timer,
            value: formatTime(Math.floor(elapsedMilliseconds / 1000)),
            label: "Tempo decorrido",
          },
          {
            icon: Trophy,
            value: score,
            label: "Pontuação",
            iconClassName: "text-gold",
          },
        ]}
        info={`Erros: ${wrongCount}/${maxWrong}`}
      />

      {/* Alinhado ao topo (só centraliza na horizontal) para que o desenho e a
          palavra não mudem de posição quando o conteúdo abaixo muda de altura. */}
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-2 sm:gap-6 p-2 sm:p-4">
        <HangmanDrawing wrongCount={wrongCount} />

        <div className="flex flex-wrap justify-center">{renderWord()}</div>

        {/* Altura reservada: a mensagem aparece sem empurrar o resto */}
        <p
          className={`h-5 text-sm font-semibold ${
            lastGain && lastGain.points > 0 ? "text-success" : "text-danger"
          }`}
        >
          {status === "playing" && lastGain
            ? lastGain.points > 0
              ? `+${lastGain.points}${lastGain.bonus > 0 ? ` +${lastGain.bonus} de bônus` : ""}`
              : `${lastGain.points}`
            : ""}
        </p>

        {status === "playing" && (
          <div className="grid grid-cols-7 sm:grid-cols-9 gap-1.5 touch-manipulation rounded-2xl border-[1.5px] border-ink bg-plate p-3">
            {ALPHABET.map((letter: string) => {
              const guess = guessedLetters.find(
                (g: { letter: string }) => g.letter === letter,
              );
              return (
                <button
                  key={letter}
                  disabled={!!guess}
                  onClick={() => guessLetter(letter)}
                  className={`w-9 h-9 sm:w-9 sm:h-9 rounded text-sm font-semibold border shadow-sm transition-colors
                  ${
                    !guess
                      ? "bg-plate hover:bg-paper border-ink-soft"
                      : guess.status === "correct"
                        ? "bg-success-soft border-success-line text-success"
                        : "bg-danger-soft border-danger-line text-danger"
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        )}

        {status !== "playing" && modo === "treino" && (
          <div className="flex flex-col items-center gap-3">
            <p className="text-lg font-bold">
              {status === "won" ? "Você acertou! 🎉" : "Fim de jogo"}
            </p>
            <p className="text-ink">
              Pontuação final: <strong>{score}</strong> em{" "}
              {formatTime(Math.floor(elapsedMilliseconds / 1000))}
            </p>
            {status === "lost" && (
              <p className="text-ink-soft">
                A palavra era: <strong>{word.display}</strong>
              </p>
            )}
            <div className="flex gap-2">
              <Button
                onClick={() =>
                  onPlayAgain ? onPlayAgain() : restart(word.normalized)
                }
              >
                Jogar novamente
              </Button>
            </div>
          </div>
        )}
      </div>
      <DailyResultModal
        jogo="forca"
        open={modo === "diario" && status !== "playing" && !restored}
        score={score}
        elapsedMilliseconds={elapsedMilliseconds}
        won={status === "won"}
        resultado={dailySubmit.resultado}
        enviando={dailySubmit.enviando}
        onRetry={() => {
          dailySubmit.tentarNovamente();
          void dailySubmit.enviar(
            score,
            elapsedMilliseconds,
            status === "won",
            {
              versao: 1,
              jogo: "forca",
              word,
              guessedLetters,
              wrongCount,
              status,
              score,
              elapsedMilliseconds,
            },
          );
        }}
      />
    </div>
  );
}

function parseForcaState(value: unknown): ForcaEstadoDiario | undefined {
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return undefined;
    }
  }
  if (!value || typeof value !== "object") return undefined;
  const state = value as Partial<ForcaEstadoDiario>;
  if (
    state.versao !== 1 ||
    state.jogo !== "forca" ||
    !state.word ||
    !Array.isArray(state.guessedLetters) ||
    (state.status !== "won" && state.status !== "lost") ||
    !Number.isFinite(state.elapsedMilliseconds) ||
    !Number.isFinite(state.score)
  ) {
    return undefined;
  }
  return state as ForcaEstadoDiario;
}
