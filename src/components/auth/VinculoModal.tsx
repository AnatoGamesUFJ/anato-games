"use client";

import * as React from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { signOut, useSession } from "next-auth/react";
import { X } from "lucide-react";
import { salvarCadastro } from "@/actions/perfil";
import { cn } from "@/lib/utils";
import {
  CURSOS,
  OPCOES_VINCULO,
  PERIODO_MAXIMO,
  sugerirVinculo,
  type Vinculo,
} from "@/lib/vinculo";

interface VinculoModalProps {
  open: boolean;
  /**
   * Obrigatório: aberto pelo VinculoGate para quem ainda não respondeu. Não
   * fecha por clique fora, Esc ou botão; a saída é responder ou sair da conta.
   */
  obrigatorio?: boolean;
  onClose?: () => void;
}

export function VinculoModal({ open, obrigatorio = false, onClose }: VinculoModalProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(aberto) => {
        if (!aberto && !obrigatorio) onClose?.();
      }}
      disablePointerDismissal={obrigatorio}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-scrim backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-[60] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border-[1.5px] border-ink bg-paper p-6 font-grotesk text-ink shadow-2xl outline-none sm:p-8">
          {!obrigatorio && (
            <Dialog.Close
              className="absolute right-4 top-4 rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
              aria-label="Fechar"
            >
              <X className="size-4" />
            </Dialog.Close>
          )}
          {/* Montado só quando aberto: o formulário sempre começa do valor atual */}
          {open && <FormularioVinculo obrigatorio={obrigatorio} onSalvo={onClose} />}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function FormularioVinculo({
  obrigatorio,
  onSalvo,
}: {
  obrigatorio: boolean;
  onSalvo?: () => void;
}) {
  const { data: session, update } = useSession();
  const usuario = session?.user;

  const [vinculo, setVinculo] = React.useState<Vinculo>(
    () => usuario?.vinculo ?? sugerirVinculo(usuario?.email),
  );
  const [curso, setCurso] = React.useState(usuario?.curso ?? "");
  const [periodo, setPeriodo] = React.useState(
    usuario?.periodo ? String(usuario.periodo) : "",
  );
  const [salvando, setSalvando] = React.useState(false);
  const [erro, setErro] = React.useState<string | null>(null);

  const sugestao = sugerirVinculo(usuario?.email);
  const ehEstudante = vinculo === "discente";

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    const resultado = await salvarCadastro({
      vinculo,
      curso: ehEstudante ? curso || null : null,
      periodo: ehEstudante && periodo ? Number(periodo) : null,
    });
    if (!resultado.ok) {
      setErro(resultado.mensagem);
      setSalvando(false);
      return;
    }
    // Relê o cadastro do banco para dentro do JWT (callback jwt, trigger "update")
    await update();
    setSalvando(false);
    onSalvo?.();
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5 pr-6">
        <Dialog.Title className="font-display text-2xl leading-tight">
          {obrigatorio ? "Complete seu cadastro" : "Seu vínculo"}
        </Dialog.Title>
        <Dialog.Description className="text-sm text-ink-soft">
          Qual é a sua relação com a anatomia? Essa informação é usada, sem o
          seu nome ou e-mail, em estudos sobre o uso da plataforma.
        </Dialog.Description>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">Vínculo</legend>
        {OPCOES_VINCULO.map((opcao) => (
          <label
            key={opcao.valor}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border-[1.5px] px-4 py-3 transition-colors",
              vinculo === opcao.valor
                ? "border-ink bg-plate"
                : "border-rule hover:border-ink/50",
            )}
          >
            <input
              type="radio"
              name="vinculo"
              value={opcao.valor}
              checked={vinculo === opcao.valor}
              onChange={() => setVinculo(opcao.valor)}
              className="mt-1 accent-(--color-brand)"
            />
            <span className="flex flex-col">
              <span className="text-sm font-semibold">
                {opcao.rotulo}
                {opcao.valor === sugestao && !usuario?.vinculo && (
                  <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-medium text-brand">
                    sugerido pelo seu e-mail
                  </span>
                )}
              </span>
              <span className="text-xs text-ink-soft">{opcao.ajuda}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {ehEstudante && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">
              Curso <span className="font-normal text-ink-soft">(opcional)</span>
            </span>
            <select
              value={curso}
              onChange={(e) => setCurso(e.target.value)}
              className="h-10 rounded-lg border-[1.5px] border-rule bg-paper px-3 text-sm focus:border-ink focus:outline-none"
            >
              <option value="">Prefiro não informar</option>
              {CURSOS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">
              Período <span className="font-normal text-ink-soft">(opcional)</span>
            </span>
            <select
              value={periodo}
              onChange={(e) => setPeriodo(e.target.value)}
              className="h-10 rounded-lg border-[1.5px] border-rule bg-paper px-3 text-sm focus:border-ink focus:outline-none"
            >
              <option value="">Não informar</option>
              {Array.from({ length: PERIODO_MAXIMO }, (_, i) => i + 1).map((p) => (
                <option key={p} value={p}>
                  {p}º período
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {erro && (
        <p role="alert" className="text-sm text-danger">
          {erro}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <button
          type="submit"
          disabled={salvando}
          className="h-11 rounded-full bg-ink text-sm font-semibold text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {salvando ? "Salvando..." : "Salvar"}
        </button>
        {obrigatorio && (
          <button
            type="button"
            onClick={() => signOut()}
            className="h-9 text-xs text-ink-soft underline-offset-2 hover:text-ink hover:underline"
          >
            Prefiro sair da conta
          </button>
        )}
      </div>

      <p className="text-center text-xs text-ink-soft">
        Você pode alterar depois no menu da sua conta. Veja a{" "}
        <Link href="/privacidade" target="_blank" className="underline hover:text-ink">
          Política de Privacidade
        </Link>
        .
      </p>
    </form>
  );
}
