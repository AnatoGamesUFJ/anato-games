"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import posthog from "posthog-js";
import { AMBIENTE_NAVEGADOR } from "@/lib/metricas/config";

/**
 * Liga os eventos do PostHog à pessoa logada usando SÓ o pseudônimo
 * (`participante`, o mesmo das tabelas de métricas). Nome, e-mail e foto
 * nunca são enviados. Ao sair da conta, volta a ser anônimo.
 *
 * Vínculo, curso e período vão de dois jeitos:
 *   - como propriedades de TODO evento (register): é o que o painel /admin/uso
 *     usa, e guarda o valor do momento, como as tabelas `partida`;
 *   - como propriedades da pessoa no PostHog, via `$set` nas OPÇÕES do
 *     capture. (Passar dentro das propriedades, como identify() faz quando a
 *     pessoa já está identificada, perde os valores: o servidor fica com o
 *     `$set` que o próprio posthog-js monta.)
 */
export function PostHogIdentificador() {
  const { data: session, status } = useSession();
  const enviado = useRef<string | null>(null);
  const usuario = session?.user;
  const participante = usuario?.participante ?? null;
  const vinculo = usuario?.vinculo ?? null;
  const curso = usuario?.curso ?? null;
  const periodo = usuario?.periodo ?? null;

  useEffect(() => {
    if (!posthog.__loaded || status === "loading") return;

    if (status === "authenticated" && participante) {
      const perfil = { vinculo, curso, periodo };
      posthog.register({ logado: true, ...perfil });

      const chave = JSON.stringify([participante, perfil]);
      if (enviado.current === chave) return;
      if (posthog.get_distinct_id() !== participante) posthog.identify(participante);
      posthog.capture("$set", {}, { $set: perfil });
      enviado.current = chave;
      return;
    }

    // Deslogado (ou sem METRICAS_SAL): anônimo. O teste é pelo id atual do
    // PostHog (pseudônimo = 32 hex; anônimo = UUID com hífens), e não por
    // estado do React, porque o signOut recarrega a página e a identificação
    // continuaria salva na sessionStorage. reset() apaga as propriedades
    // registradas, então o ambiente é registrado de novo.
    enviado.current = null;
    if (/^[0-9a-f]{32}$/.test(posthog.get_distinct_id())) posthog.reset();
    posthog.register({ ambiente: AMBIENTE_NAVEGADOR, logado: false, vinculo: null, curso: null, periodo: null });
  }, [status, participante, vinculo, curso, periodo]);

  return null;
}
