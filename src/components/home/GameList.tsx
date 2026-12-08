// components/home/GameList.tsx
//
// Os jogos da tela inicial, cada um com acesso direto ao desafio diário e ao
// treino (antes: carrossel + modal de escolha de modo). A lista vem de
// games/meta.ts; aqui ficam só a parte visual de cada jogo (ícone, cor,
// resumo das regras).

"use client";

import { useEffect, useState, type ComponentType, type SVGProps } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { LoginModal } from "@/components/auth/LoginModal";
import { GAMES_META, type GameSlug } from "@/games/meta";
import {
  diaEmSaoPaulo,
  numeroDoDia,
  proximaViradaEmMs,
} from "@/games/daily/dia";
import MemoGameIcon from "@/assets/svg/memo-game";
import CacaPalavrasGameIcon from "@/assets/svg/caca-palavras-game";
import ForcaGameIcon from "@/assets/svg/forca-game";
import QuedaGameIcon from "@/assets/svg/queda-game";

const VISUAL: Record<
  GameSlug,
  {
    nome: string;
    regras: string;
    cor: string;
    icone: ComponentType<SVGProps<SVGSVGElement>>;
  }
> = {
  memoria: {
    nome: "Memória",
    regras:
      "Combine cada ilustração com o nome da estrutura. Cinco níveis, de 2 a 12 pares.",
    cor: "var(--game-memoria)",
    icone: MemoGameIcon,
  },
  "caca-palavras": {
    nome: "Caça-palavras",
    regras:
      "Encontre sete termos escondidos na grade, em qualquer uma das oito direções.",
    cor: "var(--game-caca-palavras)",
    icone: CacaPalavrasGameIcon,
  },
  forca: {
    nome: "Forca",
    regras:
      "Descubra o nome da estrutura antes de errar seis letras. Alguns termos têm dica.",
    cor: "var(--game-forca)",
    icone: ForcaGameIcon,
  },
  queda: {
    nome: "Queda",
    regras:
      "Digite o nome da estrutura antes que a imagem caia no chão. Três vidas, dez imagens.",
    cor: "var(--game-queda)",
    icone: QuedaGameIcon,
  },
};

const BOTAO_DIARIO =
  "flex h-11 items-center justify-center rounded-full bg-ink px-3 text-sm font-semibold text-paper transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

function formatarRestante(ms: number): string {
  const minutos = Math.max(0, Math.ceil(ms / 60_000));
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

// Número do desafio e tempo até o próximo. Calculado no cliente (e
// atualizado a cada 30 s) para a página estática não ficar com o dia velho.
function useDesafioDeHoje() {
  const [info, setInfo] = useState<{ numero: number; restante: string } | null>(
    null,
  );

  useEffect(() => {
    const atualizar = () => {
      const dia = diaEmSaoPaulo();
      setInfo({
        numero: numeroDoDia(dia) + 1,
        restante: formatarRestante(proximaViradaEmMs(dia) - Date.now()),
      });
    };
    atualizar();
    const id = setInterval(atualizar, 30_000);
    return () => clearInterval(id);
  }, []);

  return info;
}

// Quem abre /<jogo>/diario sem login volta para cá com ?entrar=<caminho>
// (ver app/[slug]/[modo]/page.tsx); o modal de login abre sozinho.
function lerDestinoPendente(): string | null {
  const destino = new URLSearchParams(window.location.search).get("entrar");
  if (!destino || !destino.startsWith("/") || destino.startsWith("//")) return null;
  // Tira o parâmetro da barra de endereço para não reabrir ao recarregar
  window.history.replaceState(null, "", window.location.pathname + window.location.hash);
  return destino;
}

export default function GameList() {
  const hoje = useDesafioDeHoje();
  const { status } = useSession();
  const logado = status === "authenticated";
  // Destino do login aberto pelo "Desafio diário" (null = modal fechado)
  const [loginPara, setLoginPara] = useState<string | null>(null);

  useEffect(() => {
    const destino = lerDestinoPendente();
    if (destino) setLoginPara(destino);
  }, []);

  return (
    <section
      id="jogos"
      aria-labelledby="jogos-titulo"
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pt-8 sm:px-6 sm:pt-12"
    >
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
        <h1
          id="jogos-titulo"
          className="font-display text-[clamp(2.5rem,3.2vw+1.5rem,4.25rem)] leading-[1.03] tracking-[-0.01em] text-ink"
        >
          Anatomia, um desafio por dia.
        </h1>
        <div className="text-base leading-relaxed text-ink-soft">
          <p className="min-h-6 font-semibold text-ink">
            {hoje && (
              <>
                Desafio nº {hoje.numero}. O próximo começa em {hoje.restante}.
              </>
            )}
          </p>
          <p className="mt-2 max-w-[52ch]">
            O desafio diário é igual para todo mundo, vale uma partida por dia
            e exige login com Google. O treino sorteia uma partida nova a cada
            vez e não salva nada.
          </p>
        </div>
      </div>

      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {GAMES_META.map((jogo) => {
          const v = VISUAL[jogo.slug];
          const Icone = v.icone;
          return (
            <li
              key={jogo.slug}
              className="flex flex-col overflow-hidden rounded-[20px] border-[1.5px] border-ink bg-plate"
            >
              <div
                className="flex h-44 items-center justify-center border-b-[1.5px] border-ink"
                style={{ backgroundColor: v.cor }}
              >
                <Icone
                  aria-hidden="true"
                  className="h-auto w-24"
                  width="96"
                  height="96"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-2xl text-ink">{v.nome}</h3>
                <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-ink-soft">
                  {v.regras}
                </p>
                {/* flex, não grid-cols-2: globals.css força aspect-ratio 1/1
                    nos filhos de .grid-cols-2 (tabuleiro da memória).
                    Em 4 colunas os botões não cabem lado a lado: empilha. */}
                <div className="mt-5 flex gap-2 lg:flex-col [&>*]:flex-1 lg:[&>*]:flex-none [&>*]:whitespace-nowrap">
                  {/* Sem login, abre o login aqui mesmo e volta direto ao
                      desafio (antes caía numa tela que pedia o modo de novo) */}
                  {logado ? (
                    <Link
                      href={`/${jogo.slug}/diario`}
                      className={BOTAO_DIARIO}
                    >
                      Desafio diário
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setLoginPara(`/${jogo.slug}/diario`)}
                      className={BOTAO_DIARIO}
                    >
                      Desafio diário
                    </button>
                  )}
                  <Link
                    href={`/${jogo.slug}/treino`}
                    className="flex h-11 items-center justify-center rounded-full border-[1.5px] border-ink px-3 text-sm font-semibold text-ink transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    Treino
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <LoginModal
        open={loginPara !== null}
        onOpenChange={(aberto) => !aberto && setLoginPara(null)}
        callbackUrl={loginPara ?? undefined}
      />
    </section>
  );
}
