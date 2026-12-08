// GET /api/admin/exportar?tabela=partidas|termos|cadastros&ambiente=production
//
// CSV para análise (Excel, R, Python). Separador ";" e UTF-8 com BOM, que o
// Excel em português abre direto. Nenhum nome ou e-mail sai daqui: pessoas
// aparecem só pelo pseudônimo `participante`, o mesmo das partidas.
// Protegido pelo proxy.ts E por adminAtual() (Route Handlers não passam pelo
// layout do /admin).

import type { RowDataPacket } from "mysql2/promise";
import { adminAtual } from "@/lib/admin";
import {
  AMBIENTES,
  exportarCadastros,
  exportarPartidas,
  exportarTermos,
} from "@/lib/metricas/consultas";
import { participanteDe } from "@/lib/metricas/participante";

export const dynamic = "force-dynamic";

function celula(v: unknown): string {
  if (v === null || v === undefined) return "";
  const texto = typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[;"\n\r]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

function paraCsv(linhas: Record<string, unknown>[], colunas: string[]): string {
  const corpo = linhas.map((l) => colunas.map((c) => celula(l[c])).join(";"));
  return "﻿" + [colunas.join(";"), ...corpo].join("\r\n") + "\r\n";
}

const colunasDe = (linhas: RowDataPacket[], padrao: string[]) =>
  linhas[0] ? Object.keys(linhas[0]) : padrao;

export async function GET(req: Request) {
  if (!(await adminAtual())) return new Response(null, { status: 404 });

  const url = new URL(req.url);
  const tabela = url.searchParams.get("tabela");
  const ambienteParam = url.searchParams.get("ambiente") ?? "production";
  const ambiente = (AMBIENTES as readonly string[]).includes(ambienteParam)
    ? ambienteParam
    : "production";

  let csv: string;
  if (tabela === "partidas") {
    const linhas = await exportarPartidas(ambiente);
    csv = paraCsv(linhas, colunasDe(linhas, ["partida_id"]));
  } else if (tabela === "termos") {
    const linhas = await exportarTermos(ambiente);
    csv = paraCsv(linhas, colunasDe(linhas, ["partida_id"]));
  } else if (tabela === "cadastros") {
    const linhas = (await exportarCadastros()).map(({ id, ...resto }) => ({
      participante: participanteDe(id as string),
      ...resto,
    }));
    csv = paraCsv(linhas, linhas[0] ? Object.keys(linhas[0]) : ["participante"]);
  } else {
    return new Response("Tabela inválida", { status: 400 });
  }

  const data = new Date().toISOString().slice(0, 10);
  const nome = tabela === "cadastros" ? `cadastros-${data}.csv` : `${tabela}-${ambiente}-${data}.csv`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nome}"`,
      "Cache-Control": "no-store",
    },
  });
}
