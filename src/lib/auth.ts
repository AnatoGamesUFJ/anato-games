import type { AuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { getDb } from "@/lib/db"; // Conexão com o TiDB
import { carregarPerfil } from "@/lib/perfil";
import { participanteDe } from "@/lib/metricas/participante";

// Configuração do NextAuth. Fica fora de app/api/auth/[...nextauth]/route.ts
// porque arquivos de rota do Next só podem exportar handlers HTTP — assim ela
// também pode ser usada por getServerSession() em Server Components e Actions.
//
// A sessão é um JWT (sem adapter). O JWT carrega, além do id, o cadastro da
// pessoa (vínculo, curso, período) e se ela é admin, lidos do banco:
//   - no login;
//   - quando o cliente chama update() do useSession (depois de salvar o
//     cadastro, ver components/auth/VinculoModal.tsx);
//   - quando o token ainda não tem esses campos (sessões abertas antes desta
//     versão), para que quem já estava logado também responda o vínculo.
// O `admin` do JWT só serve para mostrar o link do painel e para o filtro
// rápido do proxy.ts; a liberação de verdade consulta o banco (lib/admin.ts).
export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async signIn({ user }) {
      const email = user.email;
      if (!email) return false;

      // Salva qualquer pessoa no banco. O vínculo NÃO é deduzido do e-mail:
      // a própria pessoa informa no formulário que abre depois do login.
      try {
        await getDb().execute(
          `INSERT INTO pessoa (id, nome, email, imagem_url)
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
            nome = VALUES(nome), imagem_url = VALUES(imagem_url)`,
          [user.id, user.name ?? "", email, user.image ?? null],
        );
        return true;
      } catch (error) {
        console.error("Erro ao salvar usuário no banco:", error);
        return false;
      }
    },

    async jwt({ token, user, trigger }) {
      const precisaCarregar =
        Boolean(user) || trigger === "update" || token.vinculo === undefined;
      if (precisaCarregar && token.sub) {
        try {
          const perfil = await carregarPerfil(token.sub);
          token.vinculo = perfil?.vinculo ?? null;
          token.curso = perfil?.curso ?? null;
          token.periodo = perfil?.periodo ?? null;
          token.admin = perfil?.admin ?? false;
        } catch (error) {
          // Sem banco, mantém o token como está e tenta de novo depois
          console.error("Erro ao carregar o perfil:", error);
        }
      }
      return token;
    },

    // Anexa id, cadastro e pseudônimo de métricas na sessão
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.vinculo = token.vinculo ?? null;
        session.user.curso = token.curso ?? null;
        session.user.periodo = token.periodo ?? null;
        session.user.admin = token.admin === true;
        session.user.participante = participanteDe(token.sub);
      }
      return session;
    },
  },
};
