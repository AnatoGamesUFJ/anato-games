// src/lib/metricas/participante.ts
//
// Pseudônimo usado nas tabelas de métricas e no PostHog no lugar do id da
// pessoa. É um HMAC-SHA256 do id com o segredo METRICAS_SAL: o mesmo id gera
// sempre o mesmo pseudônimo (dá para contar acessos e retorno por pessoa), mas
// quem só tem os dados de métricas não consegue chegar ao nome ou e-mail.
//
// Trocar METRICAS_SAL "desliga" a ligação com tudo o que já foi coletado
// (as mesmas pessoas passam a ter pseudônimos novos). Não troque no meio de
// uma coleta. Código de SERVIDOR.

import { createHmac } from "node:crypto";

let avisou = false;

export function participanteDe(pessoaId: string | null | undefined): string | null {
  if (!pessoaId) return null;
  const sal = process.env.METRICAS_SAL;
  if (!sal) {
    if (!avisou) {
      console.warn("[metricas] METRICAS_SAL não definido: partidas ficam sem participante.");
      avisou = true;
    }
    return null;
  }
  return createHmac("sha256", sal).update(pessoaId).digest("hex").slice(0, 32);
}
