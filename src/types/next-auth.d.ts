import "next-auth";
import "next-auth/jwt";
import type { Vinculo } from "@/lib/vinculo";

// Campos extras da sessão, preenchidos nos callbacks `jwt` e `session` de
// src/lib/auth.ts.
declare module "next-auth" {
  interface Session {
    user: {
      /** sub do Google, igual a pessoa.id no banco */
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      /** null = ainda não informou (abre o formulário de vínculo) */
      vinculo: Vinculo | null;
      curso: string | null;
      periodo: number | null;
      /** Só para exibir o link do painel. Acesso real é checado no banco. */
      admin: boolean;
      /** Pseudônimo usado nas métricas (null se METRICAS_SAL não existir) */
      participante: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    /** undefined = ainda não carregado do banco */
    vinculo?: Vinculo | null;
    curso?: string | null;
    periodo?: number | null;
    admin?: boolean;
  }
}
