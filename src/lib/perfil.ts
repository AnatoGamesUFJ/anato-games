// src/lib/perfil.ts
//
// Leitura e gravação do cadastro (vínculo, curso, período) e da permissão de
// admin na tabela `pessoa`. Código de SERVIDOR.

import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "@/lib/db";
import { isVinculo, type Cadastro, type Vinculo } from "@/lib/vinculo";

export interface Perfil {
  vinculo: Vinculo | null;
  curso: string | null;
  periodo: number | null;
  admin: boolean;
}

interface LinhaPerfil extends RowDataPacket {
  vinculo: string | null;
  curso: string | null;
  periodo: number | null;
  admin: number;
}

/** null quando a pessoa não está no banco. */
export async function carregarPerfil(pessoaId: string): Promise<Perfil | null> {
  const [linhas] = await getDb().execute<LinhaPerfil[]>(
    "SELECT vinculo, curso, periodo, admin FROM pessoa WHERE id = ?",
    [pessoaId],
  );
  const linha = linhas[0];
  if (!linha) return null;
  return {
    vinculo: isVinculo(linha.vinculo) ? linha.vinculo : null,
    curso: linha.curso,
    periodo: linha.periodo,
    admin: linha.admin === 1,
  };
}

/**
 * Grava o cadastro. Usa INSERT ... ON DUPLICATE KEY UPDATE para recriar a
 * linha caso ela tenha sido apagada com a sessão ainda aberta (ex.: limpeza
 * do banco), senão o UPDATE não teria efeito e o modal nunca fecharia.
 */
export async function gravarCadastro(
  pessoa: { id: string; nome: string; email: string; imagem: string | null },
  cadastro: Cadastro,
): Promise<void> {
  await getDb().execute(
    `INSERT INTO pessoa (id, nome, email, imagem_url, vinculo, curso, periodo, vinculo_informado_em)
       VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
     ON DUPLICATE KEY UPDATE
       vinculo = VALUES(vinculo),
       curso = VALUES(curso),
       periodo = VALUES(periodo),
       vinculo_informado_em = CURRENT_TIMESTAMP`,
    [
      pessoa.id,
      pessoa.nome,
      pessoa.email,
      pessoa.imagem,
      cadastro.vinculo,
      cadastro.curso,
      cadastro.periodo,
    ],
  );
}

/** Consulta direta no banco (não confia no JWT): usada para liberar o /admin. */
export async function ehAdmin(pessoaId: string): Promise<boolean> {
  const [linhas] = await getDb().execute<LinhaPerfil[]>(
    "SELECT admin FROM pessoa WHERE id = ?",
    [pessoaId],
  );
  return linhas[0]?.admin === 1;
}
