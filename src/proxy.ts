// src/proxy.ts (no Next 16, o antigo middleware.ts)
//
// Primeira barreira do painel admin: sem JWT de admin, /admin e /api/admin
// respondem como página inexistente. É só um filtro rápido; a checagem que
// vale é a do servidor, que consulta o banco (ver src/lib/admin.ts).

import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (token?.admin === true) return NextResponse.next();

  if (req.nextUrl.pathname.startsWith("/api/")) {
    return new NextResponse(null, { status: 404 });
  }
  // Reescreve para um caminho de 2 segmentos que não é jogo: cai no notFound()
  // de app/[slug]/[modo] e mostra o 404 padrão do site. (Um segmento só não
  // serve: app/[slug] redireciona qualquer coisa para a tela inicial.)
  return NextResponse.rewrite(new URL("/nao-encontrado/404", req.url));
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
