"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import Image from "next/image";
import type { QuedaRodada } from "./types";
import { MODO_DEV } from "@/utils/modo-dev";

// Maior passo de tempo aceito entre dois quadros. Se a aba fica em segundo
// plano o navegador para de chamar requestAnimationFrame; ao voltar, o salto
// é limitado a isto, então a queda fica pausada em vez de terminar de uma vez.
const PASSO_MAXIMO_MS = 100;

// Balanço do cartão enquanto cai (graus e período)
const BALANCO_GRAUS = 2.5;
const BALANCO_PERIODO_MS = 2800;

/**
 * Imagem caindo do topo até o chão da área de jogo. A posição é escrita
 * direto no DOM a cada quadro (sem re-render). `progressoRef` expõe a altura
 * atual (0 = topo, 1 = chão) para o cálculo do bônus, e a variável CSS
 * --queda-p no campo acende o perigo perto do chão. Monte com uma `key` por
 * rodada para recomeçar do topo.
 */
export default function FallingImage({
  rodada,
  numero,
  errou,
  progressoRef,
  onChao,
}: {
  rodada: QuedaRodada;
  /** Posição da imagem na partida (1, 2, 3...) */
  numero: number;
  /** Pisca o cartão em vermelho (resposta errada) */
  errou: boolean;
  progressoRef: MutableRefObject<number>;
  onChao: () => void;
}) {
  const elRef = useRef<HTMLDivElement>(null);
  const decorridoRef = useRef(0);
  const [mostrarDica, setMostrarDica] = useState(false);

  // Mantém a última versão do callback sem reiniciar a animação
  const onChaoRef = useRef(onChao);
  useEffect(() => {
    onChaoRef.current = onChao;
  }, [onChao]);

  useEffect(() => {
    const el = elRef.current;
    const campo = el?.parentElement;
    const balanca = !window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    let frame = 0;
    let anterior: number | null = null;

    const passo = (agora: number) => {
      const delta = anterior === null ? 0 : agora - anterior;
      anterior = agora;
      decorridoRef.current += Math.min(delta, PASSO_MAXIMO_MS);

      const p = Math.min(1, decorridoRef.current / rodada.duracaoMs);
      progressoRef.current = p;
      if (el) {
        el.style.top = `calc(${p} * (100% - var(--card-h)))`;
        if (balanca) {
          const angulo =
            Math.sin((decorridoRef.current / BALANCO_PERIODO_MS) * 2 * Math.PI) *
            BALANCO_GRAUS;
          el.style.transform = `rotate(${angulo}deg)`;
        }
      }
      campo?.style.setProperty("--queda-p", String(p));
      if (p >= 0.5) setMostrarDica(true);

      if (p >= 1) {
        onChaoRef.current();
        return;
      }
      frame = requestAnimationFrame(passo);
    };

    frame = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(frame);
      campo?.style.setProperty("--queda-p", "0");
    };
  }, [rodada.duracaoMs, progressoRef]);

  return (
    <div
      ref={elRef}
      data-errou={errou}
      className="queda-cartao absolute flex h-(--card-h) w-(--card-w) flex-col rounded-2xl bg-plate"
      style={{
        top: 0,
        left: `calc(${rodada.x} * (100% - var(--card-w)))`,
      }}
    >
      {/* Etiqueta com o número da imagem, como numa prancha de atlas.
          z-10: fica por cima da moldura da imagem, que vem depois no DOM */}
      <span className="absolute -top-3 left-3 z-10 rounded-full border-[1.5px] border-ink bg-(--queda-acento) px-2 py-0.5 font-display text-xs leading-none text-on-accent">
        {numero}
      </span>
      {/* Fundo branco fixo (bg-photo): as imagens têm fundo branco embutido */}
      <div className="relative aspect-square w-full overflow-hidden rounded-t-2xl bg-photo">
        <Image
          src={rodada.imagem}
          alt="Estrutura anatômica a identificar"
          fill
          // URL original: o QuedaGame pré-carrega todas as imagens da partida,
          // então a queda não começa com o cartão vazio
          unoptimized
          draggable={false}
          className="object-contain p-2"
        />
      </div>
      <p className="flex flex-1 items-center justify-center border-t border-rule px-2 text-center text-[11px] leading-tight text-ink-soft sm:text-xs">
        {mostrarDica && rodada.dica ? rodada.dica : ""}
      </p>
      {MODO_DEV && (
        <p
          className="rounded-b-2xl bg-highlight px-2 py-1 text-center text-[11px] font-semibold leading-tight text-on-highlight"
          title="Visível só com NEXT_PUBLIC_MODO_DEV=true fora de produção"
        >
          {rodada.display}
        </p>
      )}
    </div>
  );
}
