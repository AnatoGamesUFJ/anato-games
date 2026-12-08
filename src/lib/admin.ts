// src/lib/admin.ts
//
// Liberação do painel /admin. Código de SERVIDOR.
//
// Camadas de proteção (todas precisam existir):
//   1. src/proxy.ts: filtro rápido pelo JWT (responde 404 a quem não é admin);
//   2. app/admin/layout.tsx: exigirAdmin() antes de renderizar qualquer página;
//   3. cada Route Handler / Server Action de admin chama adminAtual() de novo
//      (Server Actions e rotas de API NÃO passam pelo layout);
//   4. o link no menu só aparece para admin, mas isso é só conveniência.
//
// Aqui a permissão é relida do BANCO, não do JWT: tirar o admin de alguém
// (UPDATE pessoa SET admin = 0) vale na hora, mesmo com a sessão aberta.

import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ehAdmin } from "@/lib/perfil";

/** Id do admin logado, ou null. */
export async function adminAtual(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id) return null;
  try {
    return (await ehAdmin(id)) ? id : null;
  } catch (error) {
    console.error("Erro ao verificar admin:", error);
    return null;
  }
}

/** Para páginas: responde 404 (sem revelar que a rota existe). */
export async function exigirAdmin(): Promise<string> {
  const id = await adminAtual();
  if (!id) notFound();
  return id;
}
