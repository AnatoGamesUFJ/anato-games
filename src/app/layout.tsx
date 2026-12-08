import "./globals.css";
import { Inter, Schibsted_Grotesk, Young_Serif } from "next/font/google";
import { cn } from "@/lib/utils";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { VinculoGate } from "@/components/auth/VinculoGate";
import { PostHogIdentificador } from "@/components/providers/PostHogIdentificador";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

// Identidade da tela inicial, cabeçalho e rodapé (os jogos seguem com Inter)
const grotesk = Schibsted_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-grotesk-src",
});
const youngSerif = Young_Serif({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-display-src",
});

export const metadata = {
  title: "AnatoMatch",
  description: "Jogo de Anatomia para Estudantes",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: o next-themes põe a classe do tema no <html>
    // antes da hidratação (só este elemento, não os filhos)
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={cn(
        "font-sans",
        inter.variable,
        grotesk.variable,
        youngSerif.variable,
      )}
    >
      <body className="page-shell">
        <ThemeProvider>
          <SessionProvider>
            {children}
            <VinculoGate />
            <PostHogIdentificador />
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
