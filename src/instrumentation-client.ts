// src/instrumentation-client.ts
//
// Roda no navegador antes da página ficar interativa (convenção do Next).
// Inicializa o PostHog: cliques (autocapture), páginas vistas, mapas de calor
// e gravações de sessão. Só liga se houver chave e as métricas estiverem
// ativas (em `npm run dev` fica desligado, ver lib/metricas/config.ts).
//
// Privacidade:
//   - persistence "sessionStorage": nada de cookie; o id anônimo some ao
//     fechar a aba (logado, a pessoa é identificada pelo pseudônimo, ver
//     components/providers/PostHogIdentificador.tsx);
//   - perfis só para quem está logado (person_profiles: identified_only);
//   - campos de texto mascarados nas gravações; elementos com a classe
//     `ph-no-capture` (nome/foto no cabeçalho, nomes do ranking) não são
//     gravados nem capturados;
//   - cada evento leva `ambiente` (production/preview/local);
//   - os eventos vão para /ingest (mesmo domínio, ver rewrites em
//     next.config.ts), que o Next repassa ao PostHog.

import posthog from "posthog-js";
import { AMBIENTE_NAVEGADOR, METRICAS_NO_NAVEGADOR } from "@/lib/metricas/config";

const chave = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const regiao = process.env.NEXT_PUBLIC_POSTHOG_REGIAO === "eu" ? "eu" : "us";

if (chave && METRICAS_NO_NAVEGADOR) {
  try {
    posthog.init(chave, {
      api_host: "/ingest",
      ui_host: `https://${regiao}.posthog.com`,
      defaults: "2026-08-30",
      persistence: "sessionStorage",
      person_profiles: "identified_only",
      session_recording: { maskAllInputs: true },
    });
    // Vai em todo evento: o painel /admin/uso filtra por ambiente, como as
    // tabelas de métricas (dev e produção mandam para o mesmo projeto)
    posthog.register({ ambiente: AMBIENTE_NAVEGADOR });
  } catch (error) {
    console.error("[posthog] falha ao iniciar:", error);
  }
}
