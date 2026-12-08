"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { LogOut, ShieldCheck, UserPen } from "lucide-react";
import { cn } from "@/lib/utils";
import { useScroll } from "@/components/ui/use-scroll";
import { LoginModal } from "@/components/auth/LoginModal";
import { VinculoModal } from "@/components/auth/VinculoModal";
import AnatomatchLogo from "@/assets/svg/anatomatch-logo";
import { BotaoTema } from "@/components/shared/BotaoTema";
import { COLETA_AUTORIZADA } from "@/lib/metricas/config";

export function Header() {
  const [loginOpen, setLoginOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const [vinculoOpen, setVinculoOpen] = React.useState(false);
  const scrolled = useScroll(8);
  const { data: session, status } = useSession();

  // Primeiro nome do usuário logado
  const firstName = session?.user?.name?.split(" ")[0] ?? "";
  const avatarUrl = session?.user?.image ?? "";

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b font-grotesk transition-colors duration-200",
          scrolled
            ? "border-rule bg-paper/90 backdrop-blur-md"
            : "border-transparent bg-paper",
        )}
      >
        <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-md text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            <AnatomatchLogo className="size-8" aria-hidden="true" />
            <span className="font-display text-xl leading-none">
              Anato Jogos
            </span>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <BotaoTema />
            {status === "loading" ? (
              // Skeleton enquanto carrega a sessão
              <div className="h-9 w-24 animate-pulse rounded-full bg-rule/60" />
            ) : session ? (
              // Usuário logado: avatar + primeiro nome + menu de saída
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                  // ph-no-capture: nome e foto não vão para o PostHog
                  className="ph-no-capture flex items-center gap-2 rounded-full py-1 pl-3 pr-1 text-sm font-medium text-ink transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <span className="max-sm:sr-only">{firstName}</span>
                  <span className="relative size-8 overflow-hidden rounded-full border-[1.5px] border-ink">
                    {avatarUrl ? (
                      <Image
                        src={avatarUrl}
                        alt=""
                        fill
                        sizes="32px"
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      // Fallback: inicial do nome
                      <span className="flex size-full items-center justify-center bg-brand text-xs font-bold text-on-brand">
                        {firstName[0]?.toUpperCase()}
                      </span>
                    )}
                  </span>
                </button>

                {userMenuOpen && (
                  <>
                    {/* Overlay para fechar ao clicar fora */}
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setUserMenuOpen(false)}
                    />
                    <div
                      role="menu"
                      className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border-[1.5px] border-ink bg-plate p-1"
                    >
                      <p className="ph-no-capture truncate px-3 pb-2 pt-1.5 text-xs text-ink-soft">
                        {session.user?.name}
                      </p>
                      {/* Vínculo é dado de pesquisa: só com a coleta autorizada */}
                      {COLETA_AUTORIZADA && (
                        <button
                          role="menuitem"
                          onClick={() => {
                            setUserMenuOpen(false);
                            setVinculoOpen(true);
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-paper"
                        >
                          <UserPen className="size-4" />
                          Meu vínculo
                        </button>
                      )}
                      {/* Só conveniência: o acesso ao /admin é checado no servidor */}
                      {session.user?.admin && (
                        <Link
                          role="menuitem"
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-paper"
                        >
                          <ShieldCheck className="size-4" />
                          Painel admin
                        </Link>
                      )}
                      <button
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          signOut();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink transition-colors hover:bg-paper"
                      >
                        <LogOut className="size-4" />
                        Sair
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={() => setLoginOpen(true)}
                className="h-9 rounded-full border-[1.5px] border-ink px-4 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Entrar
              </button>
            )}
          </div>
        </nav>
      </header>

      {/* Modal de login — renderizado fora do header via portal */}
      <LoginModal open={loginOpen} onOpenChange={setLoginOpen} />
      <VinculoModal open={vinculoOpen} onClose={() => setVinculoOpen(false)} />
    </>
  );
}
