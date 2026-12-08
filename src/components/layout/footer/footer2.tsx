"use client";
import React from "react";
import Link from "next/link";
import AnatomatchLogo from "@/assets/svg/anatomatch-logo";

const LINK =
  "rounded text-ink-soft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

function Footer2() {
  return (
    <footer className="w-full border-t-[1.5px] border-ink bg-paper font-grotesk">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <AnatomatchLogo className="size-9" aria-hidden="true" />
          <div>
            <p className="font-display text-lg leading-tight text-ink">
              Anato Jogos
            </p>
            <p className="text-sm text-ink-soft">
              © {new Date().getFullYear()} Computação UFJ
            </p>
          </div>
        </div>

        <nav
          aria-label="Rodapé"
          className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium"
        >
          <Link href="/privacidade" className={LINK}>
            Privacidade
          </Link>
          <Link href="/termos" className={LINK}>
            Termos
          </Link>
          <a
            href="https://github.com/ThiagoAKAtrist/anato-games-prototipo"
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            Código no GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}

export default Footer2;
