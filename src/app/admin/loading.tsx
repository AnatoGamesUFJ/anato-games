import { LoaderCircle } from "lucide-react";

// Aparece ao entrar no painel vindo de outra página (ex.: menu da conta).
// Dentro do painel, filtros e abas usam o aviso de components/admin/carregamento.tsx.
export default function CarregandoPainel() {
  return (
    <main
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-[60vh] w-full max-w-6xl flex-col items-center justify-center gap-3 px-4 font-grotesk text-ink"
    >
      <LoaderCircle className="size-8 animate-spin" aria-hidden="true" />
      <p className="text-sm font-semibold">Carregando o painel…</p>
      <p className="text-xs text-ink-soft">Os dados do PostHog podem levar alguns segundos.</p>
    </main>
  );
}
