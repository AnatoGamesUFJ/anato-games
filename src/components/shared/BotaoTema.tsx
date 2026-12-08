"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { cn } from "@/lib/utils";

const semInscricao = () => () => {};

/** true só depois da hidratação (no servidor o tema ainda é desconhecido). */
function useMontado() {
  return useSyncExternalStore(
    semInscricao,
    () => true,
    () => false,
  );
}

/**
 * Botão de alternar tema claro/escuro, usado nos três cabeçalhos
 * (site, jogos e painel admin). O estado fica com o next-themes.
 */
export function BotaoTema({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const montado = useMontado();

  const base = cn(
    "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&_svg]:size-[18px]",
    className,
  );

  // Antes de montar, reserva o espaço sem ícone para não "pular" o layout
  // nem mostrar o ícone errado por um instante
  if (!montado || !resolvedTheme) {
    return <span aria-hidden="true" className={base} />;
  }

  const escuro = resolvedTheme === "dark";
  const rotulo = escuro ? "Ativar tema claro" : "Ativar tema escuro";

  return (
    <AnimatedThemeToggler
      theme={escuro ? "dark" : "light"}
      onThemeChange={setTheme}
      title={rotulo}
      className={base}
    />
  );
}
