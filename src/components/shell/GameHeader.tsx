// components/shell/GameHeader.tsx
//
// Header padrão de todos os jogos, em duas faixas:
//   1. voltar (ícone, à esquerda) | título do jogo (centro)
//   2. contadores (à esquerda)    | informação auxiliar (à direita)
//
// Deve ser renderizado dentro de um container flex-col em tela cheia
// (ex.: `fixed inset-0 flex flex-col`) para ocupar toda a largura.
//
// Exemplo de uso em um jogo novo:
//
//   <GameHeader
//     title="Meu Jogo"
//     onBack={goToStart}
//     stats={[
//       { icon: Timer, value: formatTime(elapsed), label: "Tempo decorrido" },
//       { icon: Trophy, value: score, label: "Pontuação", iconClassName: "text-gold" },
//     ]}
//     info="Erros: 1/6"
//   />

import React from "react";
import { ChevronLeft, type LucideIcon } from "lucide-react";
import { BotaoTema } from "@/components/shared/BotaoTema";

export interface GameHeaderStat {
  icon: LucideIcon;
  value: React.ReactNode;
  /** Texto acessível (aria-label), ex.: "Tempo decorrido" */
  label: string;
  /** Classes extras para o ícone (ex.: cor) */
  iconClassName?: string;
}

interface GameHeaderProps {
  title: string;
  onBack: () => void;
  stats?: GameHeaderStat[];
  /** Conteúdo à direita da sub-barra (progresso, nível, erros...) */
  info?: React.ReactNode;
}

export default function GameHeader({
  title,
  onBack,
  stats = [],
  info,
}: GameHeaderProps) {
  return (
    <>
      {/* Mobile: barra única e compacta (voltar | contadores | info).
          O título fica só para leitores de tela para economizar altura. */}
      <header className="flex h-11 shrink-0 items-center gap-2 border-b border-rule bg-plate px-1.5 text-ink sm:hidden">
        <button
          onClick={onBack}
          aria-label="Voltar à estante"
          title="Voltar à estante"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/10"
        >
          <ChevronLeft size={22} />
        </button>
        <h2 className="sr-only">{title}</h2>
        <div className="flex shrink-0 items-center gap-2.5">
          {stats.map(({ icon: Icon, value, label, iconClassName }) => (
            <span
              key={label}
              aria-label={`${label}: ${value}`}
              className="inline-flex items-center gap-1 text-base font-bold tabular-nums text-ink"
            >
              <Icon size={17} className={iconClassName} />
              {value}
            </span>
          ))}
        </div>
        <p className="m-0 min-w-0 flex-1 truncate text-right text-xs font-semibold text-ink-soft">
          {info}
        </p>
        <BotaoTema className="size-8" />
      </header>

      {/* Desktop/tablet: layout original em duas faixas */}
      <header className="relative hidden h-14 shrink-0 items-center justify-center border-b border-rule bg-plate px-4 text-ink sm:flex">
        <button
          onClick={onBack}
          aria-label="Voltar à estante"
          title="Voltar à estante"
          className="absolute left-3 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/10"
        >
          <ChevronLeft size={26} />
        </button>
        <h2 className="max-w-[calc(100%-6rem)] truncate text-center text-lg font-bold">
          {title}
        </h2>
        <BotaoTema className="absolute right-3 top-1/2 -translate-y-1/2" />
      </header>

      <div className="hidden min-h-13 shrink-0 items-center justify-between gap-4 border-b border-rule bg-plate px-4 text-[0.95rem] text-ink sm:flex">
        <div className="flex items-center gap-6">
          {stats.map(({ icon: Icon, value, label, iconClassName }) => (
            <span
              key={label}
              aria-label={`${label}: ${value}`}
              className="inline-flex items-center gap-2 text-[1.4rem] font-bold tabular-nums text-ink"
            >
              <Icon size={24} className={iconClassName} />
              {value}
            </span>
          ))}
        </div>
        {info != null && (
          <p className="m-0 truncate font-semibold text-ink-soft">{info}</p>
        )}
      </div>
    </>
  );
}
