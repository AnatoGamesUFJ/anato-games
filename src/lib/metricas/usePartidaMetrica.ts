"use client";

// src/lib/metricas/usePartidaMetrica.ts
//
// Hook que cada jogo usa para registrar UMA partida (uma instância do
// componente do jogo = uma partida; o "jogar de novo" do treino troca a key
// e cria outra). Fluxo:
//
//   iniciar()            quando a partida começa de fato
//   apresentar(ids)      termos que apareceram para o jogador
//   acerto(id) / erro(id)
//   detalhes({...})      informação extra do jogo (ex.: nível alcançado)
//   finalizar({...})     ao terminar (vitória ou derrota)
//
// Se a pessoa sai antes de finalizar (fecha a aba, volta para a estante), a
// partida é enviada como abandono. Tudo é "dispara e esquece": falha de rede
// nunca afeta o jogo. Nada é enviado no `npm run dev` (ver config.ts).

import { useCallback, useEffect, useMemo, useRef } from "react";
import posthog from "posthog-js";
import type { GameSlug } from "@/games/meta";
import type { ModoJogo } from "@/games/modes";
import { METRICAS_NO_NAVEGADOR, TERMOS_NO_TREINO } from "./config";
import type { Detalhes, Dispositivo, EventoPartida, TermoDaPartida } from "./evento";

interface TermoEmAndamento {
  acertou: boolean;
  erros: number;
  tempoMs: number | null;
  apresentadoEm: number;
}

interface PartidaEmAndamento {
  id: string;
  iniciadaEm: number;
  termos: Map<string, TermoEmAndamento>;
  detalhes: Detalhes | null;
  encerrada: boolean;
}

export interface Finalizacao {
  pontuacao: number;
  venceu: boolean;
  /** Tempo medido pelo próprio jogo (o cronômetro que o jogador vê) */
  tempoJogoMs: number;
}

const CHAVE_SESSAO = "anato:sessao-metricas";

function novoId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  // randomUUID só existe em contexto seguro (https/localhost); no celular
  // testando pela rede local (http://192.168...) usa este fallback.
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Id da aba/visita (some ao fechar a aba). Não identifica a pessoa. */
function sessaoId(): string {
  try {
    let id = sessionStorage.getItem(CHAVE_SESSAO);
    if (!id) {
      id = novoId();
      sessionStorage.setItem(CHAVE_SESSAO, id);
    }
    return id;
  } catch {
    return novoId();
  }
}

function dispositivo(): Dispositivo {
  const toque = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  if (!toque) return "computador";
  return Math.min(window.innerWidth, window.innerHeight) < 600 ? "celular" : "tablet";
}

function enviar(evento: EventoPartida) {
  try {
    void fetch("/api/metricas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(evento),
      keepalive: true, // continua mesmo se a página estiver fechando
    }).catch(() => {});
  } catch {
    // sem métricas, sem problema
  }
}

function capturarPostHog(nome: string, props: Record<string, unknown>) {
  if (posthog.__loaded) posthog.capture(nome, props);
}

export function usePartidaMetrica(jogo: GameSlug, modo: ModoJogo) {
  const partida = useRef<PartidaEmAndamento | null>(null);
  const montado = useRef(false);
  const coletarTermos = modo === "diario" || TERMOS_NO_TREINO;

  const encerrar = useCallback(
    (acao: "fim" | "abandono", fim?: Finalizacao) => {
      const p = partida.current;
      if (!p || p.encerrada) return;
      p.encerrada = true;
      const termos: TermoDaPartida[] = coletarTermos
        ? [...p.termos].map(([id, t]) => ({
            id,
            acertou: t.acertou,
            erros: t.erros,
            tempoMs: t.tempoMs,
          }))
        : [];
      enviar({
        acao,
        id: p.id,
        sessaoId: sessaoId(),
        tempoJogoMs: fim ? Math.max(0, Math.round(fim.tempoJogoMs)) : null,
        pontuacao: fim ? Math.round(fim.pontuacao) : null,
        venceu: fim ? fim.venceu : null,
        detalhes: p.detalhes,
        termos,
      });
      capturarPostHog(acao === "fim" ? "partida_finalizada" : "partida_abandonada", {
        jogo,
        modo,
        venceu: fim?.venceu,
        pontuacao: fim?.pontuacao,
        duracao_ms: Date.now() - p.iniciadaEm,
      });
    },
    [coletarTermos, jogo, modo],
  );

  const iniciar = useCallback(() => {
    if (!METRICAS_NO_NAVEGADOR || partida.current) return;
    const id = novoId();
    partida.current = {
      id,
      iniciadaEm: Date.now(),
      termos: new Map(),
      detalhes: null,
      encerrada: false,
    };
    enviar({ acao: "inicio", id, sessaoId: sessaoId(), jogo, modo, dispositivo: dispositivo() });
    capturarPostHog("partida_iniciada", { jogo, modo });
  }, [jogo, modo]);

  const termo = useCallback((id: string) => {
    const p = partida.current;
    if (!p || p.encerrada) return null;
    let t = p.termos.get(id);
    if (!t) {
      t = { acertou: false, erros: 0, tempoMs: null, apresentadoEm: Date.now() };
      p.termos.set(id, t);
    }
    return t;
  }, []);

  const apresentar = useCallback(
    (ids: string[]) => {
      ids.forEach((id) => termo(id));
    },
    [termo],
  );

  const acerto = useCallback(
    (id: string) => {
      const t = termo(id);
      if (!t || t.acertou) return;
      t.acertou = true;
      t.tempoMs = Date.now() - t.apresentadoEm;
    },
    [termo],
  );

  const erro = useCallback(
    (id: string) => {
      const t = termo(id);
      if (t) t.erros += 1;
    },
    [termo],
  );

  const detalhes = useCallback((d: Detalhes) => {
    const p = partida.current;
    if (p && !p.encerrada) p.detalhes = { ...p.detalhes, ...d };
  }, []);

  const finalizar = useCallback((fim: Finalizacao) => encerrar("fim", fim), [encerrar]);

  // Abandono: aba fechada/recarregada (pagehide) ou componente desmontado
  // (voltou para a estante). O setTimeout ignora a desmontagem falsa que o
  // React StrictMode faz em desenvolvimento (desmonta e remonta na hora).
  useEffect(() => {
    montado.current = true;
    const aoSair = () => encerrar("abandono");
    window.addEventListener("pagehide", aoSair);
    return () => {
      window.removeEventListener("pagehide", aoSair);
      montado.current = false;
      setTimeout(() => {
        if (!montado.current) encerrar("abandono");
      }, 0);
    };
  }, [encerrar]);

  return useMemo(
    () => ({ iniciar, apresentar, acerto, erro, detalhes, finalizar }),
    [iniciar, apresentar, acerto, erro, detalhes, finalizar],
  );
}
