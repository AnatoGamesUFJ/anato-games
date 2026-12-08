"use client";

import { useSession } from "next-auth/react";
import { VinculoModal } from "./VinculoModal";
import { COLETA_AUTORIZADA } from "@/lib/metricas/config";

/**
 * Abre o formulário de vínculo, obrigatório, para quem está logado e ainda
 * não respondeu (inclusive contas criadas antes desta coleta existir).
 * Fica no layout raiz, então aparece em qualquer página depois do login.
 * Desligado enquanto a coleta não for autorizada (ver COLETA_AUTORIZADA);
 * ao ligar, aparece para todo mundo que ainda não respondeu.
 */
export function VinculoGate() {
  const { data: session, status } = useSession();
  const pendente =
    COLETA_AUTORIZADA &&
    status === "authenticated" &&
    session?.user?.vinculo === null;
  return <VinculoModal open={pendente} obrigatorio />;
}
