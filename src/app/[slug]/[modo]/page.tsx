import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getGameMeta } from "@/games/meta";
import { isModoJogo } from "@/games/modes";
import { diaEmSaoPaulo, numeroDoDia } from "@/games/daily/dia";
import { obterResumoDiario } from "@/lib/progresso";
import GameRoute from "@/components/games/GameRoute";

export const dynamic = "force-dynamic";

export default async function ModePage({ params }: { params: Promise<{ slug: string; modo: string }> }) {
  const { slug, modo } = await params;
  if (!getGameMeta(slug) || !isModoJogo(modo)) notFound();
  const dia = diaEmSaoPaulo();
  if (modo === "diario") {
    const session = await getServerSession(authOptions);
    // Sem login: volta para a tela inicial com o login aberto, e depois do
    // login o NextAuth traz de volta para cá
    if (!session?.user?.id)
      redirect(`/?entrar=${encodeURIComponent(`/${slug}/diario`)}`);
    const resumo = await obterResumoDiario(session.user.id, slug, dia);
    return <GameRoute slug={slug} modo="diario" dia={dia} numeroDoDia={numeroDoDia(dia)} resumo={resumo} />;
  }
  return <GameRoute slug={slug} modo="treino" />;
}
