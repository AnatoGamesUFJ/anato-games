"use client";

// Feedback de carregamento do painel /admin.
//
// Filtros, "Atualizar agora" e troca de abas navegam com router.push dentro
// de useTransition: `pendente` fica true até o servidor devolver a página
// nova (na aba do PostHog isso pode levar alguns segundos). Enquanto isso o
// conteúdo atual continua na tela, esmaecido e sem cliques, com um aviso no
// topo, e o botão Aplicar mostra que está trabalhando.

import { createContext, use, useCallback, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

interface Carregamento {
  pendente: boolean;
  navegar: (url: string, opcoes?: { manterRolagem?: boolean }) => void;
}

const Contexto = createContext<Carregamento>({ pendente: false, navegar: () => {} });

export function ProvedorCarregamento({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [pendente, iniciar] = useTransition();
  const navegar = useCallback<Carregamento["navegar"]>(
    (url, opcoes) => iniciar(() => router.push(url, { scroll: !opcoes?.manterRolagem })),
    [router],
  );
  return (
    <Contexto value={{ pendente, navegar }}>
      {children}
      <AvisoCarregando visivel={pendente} />
    </Contexto>
  );
}

function AvisoCarregando({ visivel }: { visivel: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={
        "pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center transition-opacity duration-150 " +
        (visivel ? "opacity-100" : "opacity-0")
      }
    >
      {visivel && (
        <span className="flex items-center gap-2 rounded-full border-[1.5px] border-ink bg-paper px-4 py-2 font-grotesk text-sm font-semibold text-ink shadow-lg">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          Carregando dados… pode levar alguns segundos
        </span>
      )}
    </div>
  );
}

/** Conteúdo que esmaece (e não aceita cliques) enquanto carrega. */
export function AreaDados({ children }: { children: React.ReactNode }) {
  const { pendente } = use(Contexto);
  return (
    <div
      aria-busy={pendente}
      className={
        "flex flex-col gap-8 transition-opacity duration-200 " +
        (pendente ? "pointer-events-none opacity-40" : "opacity-100")
      }
    >
      {children}
    </div>
  );
}

/** Formulário GET de filtros que navega com feedback (em vez de recarregar a página). */
export function FormFiltros({ children }: { children: React.ReactNode }) {
  const { navegar } = use(Contexto);
  const caminho = usePathname();
  return (
    <form
      method="get"
      onSubmit={(e) => {
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        const busca = new URLSearchParams();
        for (const [chave, valor] of dados) if (typeof valor === "string" && valor) busca.set(chave, valor);
        navegar(`${caminho}?${busca}`, { manterRolagem: true });
      }}
      className="flex flex-wrap items-end gap-3 rounded-xl border-[1.5px] border-rule p-3"
    >
      {children}
    </form>
  );
}

export function BotaoAplicar() {
  const { pendente } = use(Contexto);
  return (
    <button
      type="submit"
      disabled={pendente}
      className="flex h-9 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-paper disabled:opacity-70"
    >
      {pendente && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {pendente ? "Carregando…" : "Aplicar"}
    </button>
  );
}

export function BotaoAtualizar({ href, children }: { href: string; children: React.ReactNode }) {
  const { pendente, navegar } = use(Contexto);
  return (
    <button
      type="button"
      disabled={pendente}
      onClick={() => navegar(href, { manterRolagem: true })}
      className="underline disabled:no-underline disabled:opacity-60"
    >
      {children}
    </button>
  );
}

/** Aba do painel: troca de página com o mesmo feedback. */
export function LinkAba({
  href,
  ativa,
  title,
  className,
  children,
}: {
  href: string;
  ativa: boolean;
  title?: string;
  className: string;
  children: React.ReactNode;
}) {
  const { navegar } = use(Contexto);
  return (
    <Link
      href={href}
      title={title}
      aria-current={ativa ? "page" : undefined}
      className={className}
      onClick={(e) => {
        // Ctrl/Cmd+clique e botão do meio continuam abrindo em nova aba
        if (ativa || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navegar(href);
      }}
    >
      {children}
    </Link>
  );
}
