// components/ui/Card.tsx
//
// Carta do jogo da memória, no estilo "prancha de atlas" do site:
//   - verso: azul-petróleo da marca, liso; ao passar o mouse, clareia
//     suavemente (sem crescer, para não invadir o espaço das vizinhas);
//   - frente com imagem: fundo branco fixo (bg-photo), porque as imagens
//     têm fundo branco embutido e não mudam com o tema;
//   - frente com texto: prancha (bg-plate) com tinta (text-ink);
//   - par encontrado: verde de acerto.

import { CardData } from "../games/memoria/types";
import { CheckCircle, Zap } from "lucide-react";
import React from "react";
import Image from "next/image";

interface CardProps {
  card: CardData;
  onClick: (id: number) => void;
  isFlippingDisabled: boolean;
}

const FACE =
  "absolute flex h-full w-full items-center justify-center overflow-hidden rounded-xl border-[1.5px] backface-hidden memo-sombra";

const Card: React.FC<CardProps> = ({ card, onClick, isFlippingDisabled }) => {
  const isFlipped = card.isFlipped || card.isMatched;

  let content: React.ReactNode;
  let backFaceClass: string;

  if (card.isMatched) {
    backFaceClass = "border-success-line bg-success-soft text-success p-2";
    content = (
      <div className="flex flex-col items-center">
        <CheckCircle className="mb-1 h-8 w-8 md:h-10 md:w-10" />
        <span className="text-xs font-bold md:text-sm">Encontrado!</span>
      </div>
    );
  } else if (card.type === "image") {
    backFaceClass = "border-ink bg-photo p-1";
    content = (
      <div className="relative h-full w-full">
        <Image
          src={card.content as string}
          alt="Estrutura Anatômica"
          fill
          sizes="(max-width: 768px) 25vw, 16vw"
          className="object-contain"
          priority={true} // As imagens do nível já nascem com prioridade
        />
      </div>
    );
  } else {
    backFaceClass = "border-ink bg-plate text-ink p-2";
    content = (
      <span className="line-clamp-5 w-full text-center text-xs leading-tight font-extrabold wrap-break-word sm:text-sm md:text-base">
        {card.content}
      </span>
    );
  }

  return (
    <div
      className="perspective-1000 group h-full w-full"
      onClick={() => !isFlippingDisabled && !isFlipped && onClick(card.id)}
      style={{
        pointerEvents: isFlippingDisabled || isFlipped ? "none" : "auto",
      }}
    >
      <div
        className={`preserve-3d relative h-full w-full transition-transform duration-500 ease-in-out ${isFlipped ? "rotate-y-180" : "cursor-pointer"}`}
      >
        {/* Verso (carta virada para baixo) */}
        <div
          className={`${FACE} border-memo-edge bg-memo-back p-2 text-on-memo transition-colors duration-200 ease-out group-hover:bg-memo-back-hover`}
        >
          <div className="flex flex-col items-center">
            <Zap className="mb-1 h-8 w-8 md:h-10 md:w-10" />
            <span className="text-xs font-semibold sm:text-sm">Anatomia</span>
          </div>
        </div>

        {/* Frente (conteúdo da carta) */}
        <div className={`${FACE} rotate-y-180 ${backFaceClass}`}>
          {content}
        </div>
      </div>
    </div>
  );
};

export default Card;
