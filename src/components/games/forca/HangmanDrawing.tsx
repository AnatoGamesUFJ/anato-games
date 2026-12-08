interface HangmanDrawingProps {
  wrongCount: number;
}

/**
 * Desenho progressivo da forca em SVG puro (sem dependências externas).
 * Cada `wrongCount` revela um traço a mais, até o boneco completo em 6 erros.
 */
export default function HangmanDrawing({ wrongCount }: HangmanDrawingProps) {
  const parts = [
    // 0: poste e trave (sempre visíveis)
    <line key="base" x1="10" y1="150" x2="110" y2="150" strokeWidth="4" />,
    <line key="pole" x1="30" y1="150" x2="30" y2="20" strokeWidth="4" />,
    <line key="beam" x1="30" y1="20" x2="90" y2="20" strokeWidth="4" />,
    <line key="rope" x1="90" y1="20" x2="90" y2="40" strokeWidth="4" />,
    // 1: cabeça
    <circle key="head" cx="90" cy="55" r="15" strokeWidth="3" fill="none" />,
    // 2: tronco
    <line key="body" x1="90" y1="70" x2="90" y2="105" strokeWidth="3" />,
    // 3: braço esquerdo
    <line key="armL" x1="90" y1="80" x2="70" y2="95" strokeWidth="3" />,
    // 4: braço direito
    <line key="armR" x1="90" y1="80" x2="110" y2="95" strokeWidth="3" />,
    // 5: perna esquerda
    <line key="legL" x1="90" y1="105" x2="72" y2="130" strokeWidth="3" />,
    // 6: perna direita
    <line key="legR" x1="90" y1="105" x2="108" y2="130" strokeWidth="3" />,
  ];

  // As 4 primeiras partes (poste) sempre aparecem; o resto revela por erro
  const visibleCount = 4 + wrongCount;

  return (
    <svg
      viewBox="0 0 120 160"
      className="w-24 h-32 max-h-[22dvh] min-[400px]:w-40 min-[400px]:h-52 sm:w-48 sm:h-64"
    >
      <g stroke="currentColor" className="text-ink">
        {parts.slice(0, visibleCount)}
      </g>
    </svg>
  );
}
