// src/lib/metricas/config.ts
//
// Liga/desliga da coleta de métricas (tabelas `partida` e `partida_termo` e
// PostHog). Acima de tudo vale COLETA_AUTORIZADA (aprovação do CEP). Como o banco de desenvolvimento é o mesmo de produção, `npm run
// dev` NÃO envia nada, a menos que NEXT_PUBLIC_METRICAS_EM_DEV=true. Mesmo
// assim cada linha guarda o `ambiente` (ver ambienteAtual), e o painel admin
// mostra só "production" por padrão.

/**
 * Chave geral da coleta de dados para pesquisa. Enquanto não for "true",
 * NADA é coletado, em nenhum ambiente: sem partidas/termos no banco, sem
 * PostHog e sem o formulário de vínculo. Só deve virar "true" depois da
 * aprovação do Comitê de Ética em Pesquisa (CEP). Por ser NEXT_PUBLIC_, o
 * valor entra no build: mudar na Vercel exige um novo deploy.
 */
export const COLETA_AUTORIZADA =
  process.env.NEXT_PUBLIC_COLETA_AUTORIZADA === "true";

export const METRICAS_NO_NAVEGADOR =
  COLETA_AUTORIZADA &&
  (process.env.NODE_ENV === "production" ||
    process.env.NEXT_PUBLIC_METRICAS_EM_DEV === "true");

/**
 * No Treino a coleta é reduzida: só o resumo da partida (início, fim,
 * duração, pontuação, vitória/abandono). O desempenho por termo fica só para
 * o Diário, em que todos jogam o mesmo conteúdo e dá para comparar.
 */
export const TERMOS_NO_TREINO = false;

/**
 * "production" e "preview" vêm da Vercel. Fora dela (npm run dev, ou um
 * npm start na máquina de alguém) é sempre "local".
 */
export function ambienteAtual(): string {
  return process.env.VERCEL_ENV || "local";
}

/**
 * Mesmo conceito no navegador (PostHog). A Vercel expõe VERCEL_ENV para o
 * navegador como NEXT_PUBLIC_VERCEL_ENV (opção "Automatically expose System
 * Environment Variables", ligada por padrão).
 */
export const AMBIENTE_NAVEGADOR = process.env.NEXT_PUBLIC_VERCEL_ENV || "local";
