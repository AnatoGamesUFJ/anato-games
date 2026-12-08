// Peças visuais do painel /admin, compartilhadas pelas duas abas
// ("Dados do sistema" e "Uso do site (PostHog)").

import Link from "next/link";
import { OPCOES_VINCULO } from "@/lib/vinculo";
import { BotaoTema } from "@/components/shared/BotaoTema";
import { COLETA_AUTORIZADA } from "@/lib/metricas/config";
import { AreaDados, LinkAba, ProvedorCarregamento } from "./carregamento";

export { BotaoAplicar, BotaoAtualizar, FormFiltros } from "./carregamento";

// ---- Formatação ------------------------------------------------------------

const ROTULO_VINCULO = new Map<string | null, string>([
  ...OPCOES_VINCULO.map((o) => [o.valor, o.rotulo] as [string, string]),
  [null, "Não informado"],
]);
export const rotuloVinculo = (v: string | null) => ROTULO_VINCULO.get(v) ?? v ?? "Não informado";
/** Para dados de uso: sem vínculo = quem não estava logado */
export const rotuloVinculoUso = (v: string | null) => (v ? rotuloVinculo(v) : "Anônimo / sem vínculo");

export const pct = (parte: number, total: number) =>
  total > 0 ? `${Math.round((parte / total) * 100)}%` : "–";
export const seg = (ms: number | null) => (ms === null ? "–" : `${(ms / 1000).toFixed(1)} s`);
export const num = (v: number | null, casas = 0) => (v === null ? "–" : v.toFixed(casas));
export function duracao(segundos: number | null): string {
  if (segundos === null) return "–";
  if (segundos < 60) return `${Math.round(segundos)} s`;
  const m = Math.floor(segundos / 60);
  const s = Math.round(segundos % 60);
  return `${m} min ${String(s).padStart(2, "0")} s`;
}

// ---- Layout ----------------------------------------------------------------

export type Aba = "sistema" | "uso";

const ABAS: { aba: Aba; href: string; rotulo: string; ajuda: string }[] = [
  { aba: "sistema", href: "/admin", rotulo: "Dados do sistema", ajuda: "Partidas, desempenho por termo e cadastros (nosso banco)" },
  { aba: "uso", href: "/admin/uso", rotulo: "Uso do site (PostHog)", ajuda: "Páginas, cliques, origem, aparelhos e gravações" },
];

export function Pagina({ aba, children }: { aba: Aba; children: React.ReactNode }) {
  return (
    <ProvedorCarregamento>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 font-grotesk text-ink sm:px-6">
        <header className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-display text-3xl">Painel de métricas</h1>
            <div className="flex items-center gap-3">
              <BotaoTema />
              <Link href="/" className="text-sm underline">
                Voltar ao site
              </Link>
            </div>
          </div>
          <nav className="flex flex-wrap gap-2 border-b-[1.5px] border-rule" aria-label="Abas do painel">
            {ABAS.map((a) => (
              <LinkAba
                key={a.aba}
                href={a.href}
                ativa={a.aba === aba}
                title={a.ajuda}
                className={
                  "-mb-[1.5px] rounded-t-lg border-[1.5px] px-4 py-2 text-sm font-semibold transition-colors " +
                  (a.aba === aba
                    ? "border-rule border-b-paper bg-paper text-ink"
                    : "border-transparent text-ink-soft hover:text-ink")
                }
              >
                {a.rotulo}
              </LinkAba>
            ))}
          </nav>
        </header>
        {!COLETA_AUTORIZADA && <AvisoColetaDesativada />}
        <AreaDados>{children}</AreaDados>
      </main>
    </ProvedorCarregamento>
  );
}

export function Secao({
  titulo,
  children,
  ajuda,
}: {
  titulo: string;
  children: React.ReactNode;
  ajuda?: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">{titulo}</h2>
      {children}
      {ajuda && <p className="text-xs text-ink-soft">{ajuda}</p>}
    </section>
  );
}

export function Numero({ rotulo, valor, extra }: { rotulo: string; valor: React.ReactNode; extra?: string }) {
  return (
    <div className="rounded-xl border-[1.5px] border-rule bg-plate p-3">
      <div className="text-2xl font-bold tabular-nums">{valor}</div>
      <div className="text-xs text-ink-soft">
        {rotulo}
        {extra && <span className="ml-1 font-semibold text-ink">({extra})</span>}
      </div>
    </div>
  );
}

export function Tabela({
  cabecalho,
  linhas,
  vazio = "Sem dados no período.",
}: {
  cabecalho: string[];
  linhas: React.ReactNode[][];
  vazio?: string;
}) {
  if (linhas.length === 0) return <p className="text-sm text-ink-soft">{vazio}</p>;
  return (
    <div className="overflow-x-auto rounded-xl border-[1.5px] border-rule">
      <table className="w-full text-left text-sm">
        <thead className="bg-plate text-xs text-ink-soft">
          <tr>
            {cabecalho.map((c) => (
              <th key={c} className="whitespace-nowrap px-3 py-2 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.map((linha, i) => (
            <tr key={i} className="border-t border-rule">
              {linha.map((celula, j) => (
                <td key={j} className="max-w-xs truncate whitespace-nowrap px-3 py-2 tabular-nums">
                  {celula}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Explica por que não há dados novos e como ligar a coleta (aprovação do CEP). */
function AvisoColetaDesativada() {
  return (
    <section
      aria-labelledby="aviso-coleta"
      className="flex flex-col gap-3 rounded-xl border-[1.5px] border-gold bg-highlight p-5 text-sm leading-relaxed text-on-highlight"
    >
      <h2 id="aviso-coleta" className="font-display text-xl">
        Coleta de dados desativada
      </h2>
      <p>
        No momento, <b>nenhum dado novo de pesquisa está sendo coletado</b>. O
        site não grava partidas nem desempenho por termo no banco de dados, não
        envia páginas, cliques ou gravações de sessão ao PostHog e não pede o
        vínculo (estudante, curso, período) a quem faz login. Os jogos, o
        login, o desafio diário e o ranking continuam funcionando normalmente.
        Os números abaixo, se houver, são de antes desta trava (testes).
      </p>
      <p>
        <b>Por quê:</b> esses dados serão usados em pesquisa com pessoas, que só
        pode começar depois da aprovação do projeto pelo Comitê de Ética em
        Pesquisa (CEP). Dados coletados antes da aprovação não podem ser usados
        no estudo.
      </p>
      <div>
        <p>
          <b>Como ativar</b> (somente depois da aprovação do CEP):
        </p>
        <ol className="mt-1 list-decimal space-y-1 pl-5">
          <li>
            Na Vercel, abra o projeto → <i>Settings</i> →{" "}
            <i>Environment Variables</i>.
          </li>
          <li>
            Crie ou edite a variável{" "}
            <code className="rounded bg-plate/60 px-1 font-mono text-xs">
              NEXT_PUBLIC_COLETA_AUTORIZADA
            </code>{" "}
            com o valor{" "}
            <code className="rounded bg-plate/60 px-1 font-mono text-xs">true</code>{" "}
            no ambiente <i>Production</i>.
          </li>
          <li>
            Faça um novo deploy (<i>Deployments</i> → <i>Redeploy</i>): a
            variável só passa a valer a partir de um novo build.
          </li>
          <li>
            Recomendado: anote a data da ativação e o número do parecer do CEP,
            para delimitar no estudo a partir de quando os dados valem.
          </li>
        </ol>
      </div>
      <p>
        Ao ativar, quem fizer login e ainda não informou o vínculo verá o
        formulário, e este aviso some.
      </p>
    </section>
  );
}

export function Aviso({ children, tipo = "erro" }: { children: React.ReactNode; tipo?: "erro" | "info" }) {
  return (
    <div
      className={
        "rounded-xl border-[1.5px] p-4 text-sm " +
        (tipo === "erro" ? "border-danger bg-danger-soft text-danger" : "border-rule bg-plate text-ink")
      }
    >
      {children}
    </div>
  );
}

export const CAMPO_FILTRO = "h-9 rounded-lg border-[1.5px] border-rule bg-paper px-2 text-sm";

export function CampoFiltro({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return <label className="flex flex-col gap-1 text-xs text-ink-soft">{rotulo}{children}</label>;
}
