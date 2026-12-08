"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

// Tema claro/escuro via classe `.dark` no <html> (ver globals.css).
// Padrão: segue o sistema operacional até a pessoa escolher no BotaoTema;
// a escolha fica no localStorage ("tema").
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      storageKey="tema"
      // A animação do BotaoTema já cuida da transição; sem isso, toda troca
      // vinda do sistema operacional "piscaria" as transições de cor da página
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
