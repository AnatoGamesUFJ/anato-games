"use client";

import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";

interface LoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Para onde ir depois do login (caminho interno, ex.: "/queda/diario") */
  callbackUrl?: string;
}

// Só caminhos do próprio site ("/..." mas não "//outro-site")
function destinoInterno(url?: string): string | undefined {
  return url && url.startsWith("/") && !url.startsWith("//") ? url : undefined;
}

// Ícone oficial do Google (SVG inline)
const GoogleIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 48 48"
    className="size-5 shrink-0"
  >
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
    <path fill="none" d="M0 0h48v48H0z" />
  </svg>
);

export function LoginModal({ open, onOpenChange, callbackUrl }: LoginModalProps) {
  const [loading, setLoading] = React.useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    const destino = destinoInterno(callbackUrl);
    await signIn("google", destino ? { callbackUrl: destino } : undefined);
    // NextAuth vai redirecionar e voltar — não precisa setar loading false
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        {/* Backdrop com blur */}
        <Dialog.Backdrop
          render={
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-scrim backdrop-blur-sm"
            />
          }
        />

        {/* Popup centralizado */}
        <Dialog.Popup
          render={
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="fixed left-1/2 top-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 outline-none"
            />
          }
        >
          <div className="relative rounded-2xl border border-border bg-background p-8 shadow-2xl">
            {/* Botão fechar */}
            <Dialog.Close
              className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Fechar"
            >
              <X className="size-4" />
            </Dialog.Close>

            {/* Cabeçalho */}
            <div className="mb-6 flex flex-col items-center gap-2 text-center">
              <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10">
                {/* Ícone de cápsula/átomo simples como placeholder do logo */}
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="size-6 text-primary"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <circle cx="12" cy="12" r="3" />
                  <ellipse cx="12" cy="12" rx="10" ry="4" />
                  <ellipse
                    cx="12"
                    cy="12"
                    rx="10"
                    ry="4"
                    transform="rotate(60 12 12)"
                  />
                  <ellipse
                    cx="12"
                    cy="12"
                    rx="10"
                    ry="4"
                    transform="rotate(120 12 12)"
                  />
                </svg>
              </div>

              <Dialog.Title className="text-xl font-bold tracking-tight text-foreground">
                Entrar no Anato Jogos
              </Dialog.Title>
              <Dialog.Description className="text-sm text-muted-foreground">
                Use sua conta Google para acessar os jogos e salvar seu
                progresso.
              </Dialog.Description>
            </div>

            {/* Botão Google */}
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium text-foreground shadow-sm transition-all hover:bg-muted hover:shadow-md active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <svg
                  className="size-5 animate-spin text-muted-foreground"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
              ) : (
                <GoogleIcon />
              )}
              {loading ? "Redirecionando..." : "Continuar com o Google"}
            </button>

            <p className="mt-5 text-center text-xs text-muted-foreground">
              Ao entrar, você concorda com os{" "}
              <Link href="/termos" target="_blank" className="underline hover:text-foreground">
                Termos de Uso
              </Link>{" "}
              e a{" "}
              <Link href="/privacidade" target="_blank" className="underline hover:text-foreground">
                Política de Privacidade
              </Link>
              .
            </p>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
