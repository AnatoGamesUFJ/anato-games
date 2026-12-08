// POST /api/metricas — recebe os eventos de partida enviados por
// usePartidaMetrica (lib/metricas/usePartidaMetrica.ts).
//
// Quem jogou vem da SESSÃO (nunca do corpo) e é gravado só como pseudônimo
// (lib/metricas/participante.ts), com o vínculo/curso/período do momento.
// Horários e o dia do desafio são do servidor. Respostas são sempre curtas:
// o navegador dispara e esquece, então erro aqui nunca atrapalha o jogo.

import type { ResultSetHeader } from "mysql2/promise";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { TERMOS } from "@/games/content/termos";
import { diaEmSaoPaulo } from "@/games/daily/dia";
import { validarEvento } from "@/lib/metricas/evento";
import { participanteDe } from "@/lib/metricas/participante";
import { ambienteAtual, COLETA_AUTORIZADA } from "@/lib/metricas/config";

const TAMANHO_MAXIMO = 16_000; // bytes
const IDS_TERMOS = new Set(TERMOS.map((t) => t.id));

const resposta = (status: number) => new Response(null, { status });

export async function POST(req: Request) {
  // Sem autorização do CEP não grava nada, mesmo que um navegador com uma
  // versão antiga do site ainda envie eventos
  if (!COLETA_AUTORIZADA || !process.env.DATABASE_URL) return resposta(204);

  const texto = await req.text();
  if (texto.length > TAMANHO_MAXIMO) return resposta(413);

  let corpo: unknown;
  try {
    corpo = JSON.parse(texto);
  } catch {
    return resposta(400);
  }
  const evento = validarEvento(corpo, (id) => IDS_TERMOS.has(id));
  if (!evento) return resposta(400);

  try {
    const db = getDb();

    if (evento.acao === "inicio") {
      const session = await getServerSession(authOptions);
      const usuario = session?.user;
      await db.execute(
        `INSERT IGNORE INTO partida
           (id, participante, sessao_id, ambiente, jogo, modo, dia,
            vinculo, curso, periodo, dispositivo, iniciou_em)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3))`,
        [
          evento.id,
          participanteDe(usuario?.id),
          evento.sessaoId,
          ambienteAtual(),
          evento.jogo,
          evento.modo,
          evento.modo === "diario" ? diaEmSaoPaulo() : null,
          usuario?.vinculo ?? null,
          usuario?.curso ?? null,
          usuario?.periodo ?? null,
          evento.dispositivo,
        ],
      );
      return resposta(204);
    }

    // fim / abandono: só fecha partida aberta da mesma aba (sessao_id)
    const [resultado] = await db.execute<ResultSetHeader>(
      `UPDATE partida
          SET terminou_em = UTC_TIMESTAMP(3),
              duracao_ms = LEAST(TIMESTAMPDIFF(MICROSECOND, iniciou_em, UTC_TIMESTAMP(3)) DIV 1000, 4294967295),
              tempo_jogo_ms = ?,
              pontuacao = ?,
              venceu = ?,
              abandonou = ?,
              detalhes = ?
        WHERE id = ? AND sessao_id = ? AND terminou_em IS NULL`,
      [
        evento.tempoJogoMs,
        evento.pontuacao,
        evento.venceu === null ? null : evento.venceu ? 1 : 0,
        evento.acao === "abandono" ? 1 : 0,
        evento.detalhes ? JSON.stringify(evento.detalhes) : null,
        evento.id,
        evento.sessaoId,
      ],
    );

    if (resultado.affectedRows === 1 && evento.termos.length > 0) {
      const linhas = evento.termos.map(() => "(?, ?, ?, ?, ?)").join(", ");
      await db.execute(
        `INSERT IGNORE INTO partida_termo (partida_id, termo_id, acertou, erros, tempo_ms)
         VALUES ${linhas}`,
        evento.termos.flatMap((t) => [evento.id, t.id, t.acertou ? 1 : 0, t.erros, t.tempoMs]),
      );
    }
    return resposta(204);
  } catch (error) {
    console.error("[metricas] erro ao gravar evento:", error);
    return resposta(500);
  }
}
