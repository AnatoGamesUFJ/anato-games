// components/shell/GameShell.tsx
//
// Casca visual comum a todos os jogos. Extraída do que antes estava
// hardcoded dentro de src/app/memoria/page.tsx. Qualquer jogo novo passa
// a usar isso via a rota genérica em src/app/[slug]/page.tsx — não é
// necessário reescrever esse container pra cada jogo.

import React from "react";

interface GameShellProps {
  children: React.ReactNode;
}

export default function GameShell({ children }: GameShellProps) {
  return (
    // h-[100dvh] e overflow-hidden garantem que a página nunca passe do
    // tamanho do monitor/celular, independentemente de qual jogo está montado.
    <main className="h-[100dvh] w-full flex items-center justify-center bg-paper p-2 sm:p-4 overflow-hidden">
      {children}
    </main>
  );
}
