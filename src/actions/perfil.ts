"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { gravarCadastro } from "@/lib/perfil";
import { validarCadastro } from "@/lib/vinculo";
import { COLETA_AUTORIZADA } from "@/lib/metricas/config";

export type ResultadoCadastro = { ok: true } | { ok: false; mensagem: string };

/**
 * Salva vínculo, curso e período de quem está logado. Depois de `ok`, o
 * cliente precisa chamar update() do useSession para o JWT ser relido.
 */
export async function salvarCadastro(entrada: unknown): Promise<ResultadoCadastro> {
  if (!COLETA_AUTORIZADA) {
    return { ok: false, mensagem: "A coleta de dados ainda não está ativa." };
  }
  const cadastro = validarCadastro(entrada);
  if (!cadastro) return { ok: false, mensagem: "Dados inválidos." };

  const session = await getServerSession(authOptions);
  const usuario = session?.user;
  if (!usuario?.id || !usuario.email) return { ok: false, mensagem: "Faça login novamente." };

  try {
    await gravarCadastro(
      {
        id: usuario.id,
        nome: usuario.name ?? "",
        email: usuario.email,
        imagem: usuario.image ?? null,
      },
      cadastro,
    );
    return { ok: true };
  } catch (error) {
    console.error("Erro ao salvar cadastro:", error);
    return { ok: false, mensagem: "Não foi possível salvar. Tente novamente." };
  }
}
