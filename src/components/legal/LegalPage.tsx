import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/layout/header/header2";
import Footer2 from "@/components/layout/footer/footer2";

// Canal de contato da equipe para pedidos de titulares (LGPD): e-mail oficial
// do projeto. Se um dia ficar null, a página orienta o contato pelos canais
// da equipe, sem exibir um endereço inventado.
export const EMAIL_CONTATO: string | null = "anatogames.ufj@proton.me";

export const ATUALIZADO_EM = "7 de dezembro de 2026";

export function LegalPage({
  titulo,
  children,
}: {
  titulo: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center">
      <Header />
      <main className="w-full max-w-3xl flex-1 px-4 pb-12 pt-10 sm:px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-brand"
        >
          <ArrowLeft className="size-4" />
          Voltar ao início
        </Link>
        <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">
          {titulo}
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          Última atualização: {ATUALIZADO_EM}
        </p>
        <div className="mt-8 space-y-8">{children}</div>
      </main>
      <div className="w-full">
        <Footer2 />
      </div>
    </div>
  );
}

export function Secao({
  titulo,
  children,
}: {
  titulo: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold text-ink">{titulo}</h2>
      <div className="space-y-3 text-[15px] leading-relaxed text-ink">
        {children}
      </div>
    </section>
  );
}

export function Lista({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-1.5 pl-5">{children}</ul>;
}

export function Contato() {
  return EMAIL_CONTATO ? (
    <p>
      Fale com a equipe pelo e-mail{" "}
      <a
        href={`mailto:${EMAIL_CONTATO}`}
        className="font-medium text-brand underline"
      >
        {EMAIL_CONTATO}
      </a>
      .
    </p>
  ) : (
    <p>
      Fale com a equipe do projeto pelos canais de contato do curso de
      Computação da UFJ.
    </p>
  );
}
