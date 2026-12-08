"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Check,
  Flame,
  Heart,
  Images,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { useQuedaLogic } from "./useQuedaLogic";
import FallingImage from "./FallingImage";
import { QuedaAudio } from "./audio";
import GameHeader from "@/components/shell/GameHeader";
import QuedaGameIcon from "@/assets/svg/queda-game";
import { formatTime } from "@/utils/format-time";
import { MODO_DEV } from "@/utils/modo-dev";
import { normalizarTermo } from "@/games/content/termos";
import type { GameProps } from "@/games/modes";
import { usePartidaMetrica } from "@/lib/metricas/usePartidaMetrica";
import type { QuedaEstadoDiario, QuedaState, ResultadoRodada } from "./types";
import {
  DailyResultModal,
  useDailySubmission,
} from "@/components/games/DailyResultModal";
import "./QuedaGame.css";

// Música acelera a cada imagem: 104 bpm na primeira, +5 por rodada
const BPM_INICIAL = 104;
const BPM_POR_RODADA = 5;

const CHAVE_MUDO = "queda:mudo";

// Altura do cartão: imagem quadrada + faixa da dica (+ faixa da resposta no
// modo dev). Lida pelo FallingImage e pelo cartão amassado.
const ESTILO_CAMPO = {
  "--card-h": `calc(var(--card-w) + ${MODO_DEV ? "4rem" : "2.5rem"})`,
} as CSSProperties;

// Botões no estilo da tela inicial (contorno de tinta, pílula)
const BOTAO_PRIMARIO =
  "inline-flex h-12 items-center justify-center rounded-full bg-ink px-7 font-grotesk font-semibold text-paper transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

function estadoDiario(state: QuedaState, elapsedMilliseconds: number) {
  return {
    versao: 1,
    jogo: "queda",
    rodadas: state.rodadas,
    resultados: state.resultados,
    vidas: state.vidas,
    erros: state.erros,
    status: state.status,
    score: Math.max(0, state.score),
    elapsedMilliseconds,
  };
}

/** Acertos seguidos no fim da lista e a maior sequência da partida. */
function sequencias(resultados: ResultadoRodada[]) {
  let atual = 0;
  let melhor = 0;
  for (const r of resultados) {
    atual = r === "acerto" ? atual + 1 : 0;
    melhor = Math.max(melhor, atual);
  }
  return { atual, melhor };
}

function lerMudo(): boolean {
  try {
    return window.localStorage.getItem(CHAVE_MUDO) === "1";
  } catch {
    return false;
  }
}

function salvarMudo(mudo: boolean) {
  try {
    window.localStorage.setItem(CHAVE_MUDO, mudo ? "1" : "0");
  } catch {
    // Sem armazenamento (aba anônima, bloqueio): só não lembra a escolha
  }
}

export default function QuedaGame({
  modo,
  seed,
  daily,
  onPlayAgain,
  dailyState,
}: GameProps) {
  const router = useRouter();
  const restored = modo === "diario" ? parseQuedaState(dailyState) : undefined;
  const { state, iniciar, responder, registrarQueda, restart } = useQuedaLogic(
    seed,
    restored,
  );
  const dailySubmit = useDailySubmission("queda", daily?.dia);
  const {
    rodadas,
    atual,
    resultados,
    vidas,
    maxVidas,
    status,
    score: rawScore,
    lastGain,
    transicao,
    startedAt,
    finishedAt,
  } = state;

  const score = Math.max(0, rawScore);
  const terminou = status === "won" || status === "lost";
  const rodada = rodadas[atual];
  const sequencia = sequencias(resultados);

  // Cronômetro: conta para cima durante a partida e congela no fim.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (status !== "playing") return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [status, startedAt]);
  const elapsedMilliseconds =
    status === "pronto" ? 0 : Math.max(0, (finishedAt ?? now) - startedAt);

  useEffect(() => {
    if (modo === "diario" && terminou && !restored)
      void dailySubmit.enviar(
        score,
        elapsedMilliseconds,
        status === "won",
        estadoDiario(state, elapsedMilliseconds),
      );
  }, [
    modo,
    terminou,
    status,
    score,
    elapsedMilliseconds,
    dailySubmit.enviar,
    restored,
    state,
  ]);

  // ---- Métricas (lib/metricas/usePartidaMetrica.ts) ---------------------
  const metrica = usePartidaMetrica("queda", modo);
  const { erros } = state;
  const errosAnteriores = useRef(erros);
  useEffect(() => {
    if (status === "playing") metrica.iniciar();
  }, [status, metrica]);
  // Cada imagem conta a partir de quando aparece (fim da transição)
  useEffect(() => {
    if (status === "playing" && !transicao && rodadas[atual])
      metrica.apresentar([rodadas[atual].id]);
  }, [status, transicao, atual, rodadas, metrica]);
  useEffect(() => {
    if (erros > errosAnteriores.current && rodadas[atual]) metrica.erro(rodadas[atual].id);
    errosAnteriores.current = erros;
  }, [erros, atual, rodadas, metrica]);
  useEffect(() => {
    const i = resultados.length - 1;
    if (i >= 0 && resultados[i] === "acerto") metrica.acerto(rodadas[i].id);
  }, [resultados, rodadas, metrica]);
  useEffect(() => {
    if (!terminou || restored) return;
    metrica.detalhes({ rodadasJogadas: resultados.length, vidasRestantes: vidas, errosDigitados: erros });
    metrica.finalizar({ pontuacao: score, venceu: status === "won", tempoJogoMs: elapsedMilliseconds });
  }, [terminou, restored, metrica, resultados.length, vidas, erros, score, status, elapsedMilliseconds]);

  // Pré-carrega as imagens da partida para nenhuma começar a cair vazia
  useEffect(() => {
    for (const r of rodadas) new window.Image().src = r.imagem;
  }, [rodadas]);

  const goToStart = useCallback(() => {
    router.push("/");
  }, [router]);

  // ---- Som ---------------------------------------------------------------
  const audioRef = useRef<QuedaAudio | null>(null);
  const [mudo, setMudo] = useState(false);
  useEffect(() => {
    setMudo(lerMudo());
  }, []);
  useEffect(() => {
    audioRef.current?.setMudo(mudo);
  }, [mudo]);
  useEffect(() => () => audioRef.current?.encerrar(), []);

  const alternarMudo = () => {
    setMudo((m) => {
      salvarMudo(!m);
      return !m;
    });
  };

  // Música durante a partida, acelerando a cada imagem; vinheta no fim
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (status === "playing") {
      audio.setBpm(BPM_INICIAL + atual * BPM_POR_RODADA);
      audio.tocarMusica();
    } else if (terminou) {
      audio.pararMusica();
      audio.fim(status === "won");
    }
  }, [status, atual, terminou]);

  // ---- Resposta visual ---------------------------------------------------
  const inputRef = useRef<HTMLInputElement>(null);
  const progressoRef = useRef(0);
  // Onde o cartão estava no momento da resposta (para as faíscas)
  const posicaoRef = useRef({ x: 0.5, p: 0 });
  const [texto, setTexto] = useState("");
  const [errou, setErrou] = useState(false);
  const [impacto, setImpacto] = useState<{
    id: number;
    x: number;
    p: number;
    pontos: number;
  } | null>(null);
  const [chaoImpacto, setChaoImpacto] = useState(false);

  // Nova rodada: limpa o campo
  useEffect(() => {
    setTexto("");
    progressoRef.current = 0;
  }, [atual]);

  // Resposta errada: som + cartão e campo tremem
  useEffect(() => {
    if (!lastGain || lastGain.points > 0) return;
    audioRef.current?.erro();
    setErrou(true);
    const timer = setTimeout(() => setErrou(false), 350);
    return () => clearTimeout(timer);
  }, [lastGain]);

  // Fim de rodada: acerto solta faíscas e pontos; queda bate no chão
  useEffect(() => {
    if (!transicao) return;
    if (transicao.tipo === "acerto") {
      audioRef.current?.acerto();
      setImpacto({
        id: Date.now(),
        ...posicaoRef.current,
        pontos: (lastGain?.points ?? 0) + (lastGain?.bonus ?? 0),
      });
      const timer = setTimeout(() => setImpacto(null), 900);
      return () => clearTimeout(timer);
    }
    audioRef.current?.queda();
    setChaoImpacto(true);
    const timer = setTimeout(() => setChaoImpacto(false), 300);
    return () => clearTimeout(timer);
    // lastGain já está atualizado quando a transição começa
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transicao]);

  const comecar = () => {
    audioRef.current ??= new QuedaAudio();
    audioRef.current.iniciar();
    audioRef.current.setMudo(mudo);
    iniciar();
    // O iOS não abre o teclado quando o input ainda está readOnly no momento
    // do foco. Removemos a propriedade neste mesmo gesto do usuário; a
    // atualização de `status` mantém o controle normal nas renderizações
    // seguintes.
    const input = inputRef.current;
    if (input) {
      input.readOnly = false;
      input.focus();
    }
  };

  const tentar = (valor: string) => {
    posicaoRef.current = { x: rodada?.x ?? 0.5, p: progressoRef.current };
    responder(valor, progressoRef.current);
  };

  const digitar = (valor: string) => {
    setTexto(valor);
    // Acertou o nome inteiro: conta na hora, sem precisar de Enter
    if (rodada && normalizarTermo(valor) === rodada.normalized) tentar(valor);
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!texto.trim() || transicao) return;
    tentar(texto);
    setTexto("");
  };

  const rodadaQueCaiu =
    transicao?.tipo === "queda" ? rodadas[atual - 1] : undefined;

  return (
    // Tela cheia: cobre a casca (GameShell) para o header ocupar toda a largura
    // Cabeçalho fica na fonte padrão dos jogos; a identidade vale do campo para baixo
    <div className="queda fixed inset-0 z-10 flex flex-col bg-paper select-none">
      <GameHeader
        title="Queda Anatômica"
        onBack={goToStart}
        stats={[
          {
            icon: Timer,
            value: formatTime(Math.floor(elapsedMilliseconds / 1000)),
            label: "Tempo decorrido",
          },
          {
            icon: Trophy,
            value: score,
            label: "Pontuação",
            iconClassName: "text-gold",
          },
        ]}
        info={
          <span className="inline-flex items-center gap-3">
            <span>
              Imagem {terminou ? resultados.length : atual + 1}/
              {rodadas.length}
            </span>
            <span
              className="inline-flex items-center gap-0.5"
              aria-label={`Vidas: ${vidas} de ${maxVidas}`}
            >
              {Array.from({ length: maxVidas }, (_, i) => (
                <Heart
                  key={`${i}-${i === vidas && chaoImpacto}`}
                  aria-hidden="true"
                  className={`size-4 ${
                    i < vidas
                      ? "fill-pointer text-pointer"
                      : "fill-rule text-rule"
                  } ${i === vidas && chaoImpacto ? "queda-coracao-perdido" : ""}`}
                />
              ))}
            </span>
          </span>
        }
      />

      {terminou ? (
        <Resumo
          state={state}
          score={score}
          melhorSequencia={sequencia.melhor}
          elapsedMilliseconds={elapsedMilliseconds}
          treino={modo === "treino"}
          onPlayAgain={() => (onPlayAgain ? onPlayAgain() : restart())}
        />
      ) : (
        <>
          {/* Área de queda: o cartão desce até o chão (borda inferior) */}
          <div
            className="queda-campo relative min-h-0 flex-1 overflow-hidden font-grotesk text-ink [--card-w:8.5rem] sm:[--card-w:12rem]"
            style={ESTILO_CAMPO}
          >
            {/* Sequência e som, sempre no canto superior */}
            <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-start justify-between">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-(--queda-acento) px-3 py-1 text-sm font-semibold text-on-accent transition-opacity ${
                  sequencia.atual >= 2 && status === "playing"
                    ? "opacity-100"
                    : "opacity-0"
                }`}
                aria-hidden={sequencia.atual < 2}
              >
                <Flame className="size-4" aria-hidden="true" />
                {sequencia.atual} seguidas
              </span>
              <button
                type="button"
                onClick={alternarMudo}
                aria-label={mudo ? "Ligar som" : "Desligar som"}
                aria-pressed={!mudo}
                className="pointer-events-auto inline-flex size-10 items-center justify-center rounded-full border-[1.5px] border-ink bg-plate transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {mudo ? (
                  <VolumeX className="size-5" />
                ) : (
                  <Volume2 className="size-5" />
                )}
              </button>
            </div>

            {status === "pronto" && (
              <TelaInicial
                rodadas={rodadas.length}
                vidas={maxVidas}
                numeroDoDia={
                  modo === "diario" && daily ? daily.numeroDoDia + 1 : undefined
                }
                onComecar={comecar}
              />
            )}

            {status === "playing" && rodada && !transicao && (
              <FallingImage
                key={`${atual}-${rodada.id}`}
                rodada={rodada}
                numero={atual + 1}
                errou={errou}
                progressoRef={progressoRef}
                onChao={registrarQueda}
              />
            )}

            {/* Cartão que caiu, amassado no chão */}
            {rodadaQueCaiu && (
              <div
                className="queda-amassado absolute bottom-0 flex h-(--card-h) w-(--card-w) flex-col overflow-hidden rounded-2xl border-[1.5px] border-(--queda-perigo) bg-plate opacity-90"
                style={{
                  left: `calc(${rodadaQueCaiu.x} * (100% - var(--card-w)))`,
                }}
                aria-hidden="true"
              >
                <div className="relative aspect-square w-full bg-photo">
                  <Image
                    src={rodadaQueCaiu.imagem}
                    alt=""
                    fill
                    unoptimized
                    className="object-contain p-2 grayscale"
                  />
                </div>
              </div>
            )}

            {/* Faíscas e pontos no lugar do acerto */}
            {impacto && <Faiscas key={impacto.id} {...impacto} />}

            {transicao && (
              <div
                className="absolute inset-x-0 top-16 z-10 flex justify-center px-4"
                aria-live="assertive"
              >
                <p
                  className={`queda-aviso flex items-center gap-2 rounded-full border-[1.5px] px-5 py-2.5 text-center text-base font-semibold sm:text-lg ${
                    transicao.tipo === "acerto"
                      ? "border-(--queda-acerto) bg-success-soft text-success"
                      : "border-(--queda-perigo) bg-danger-soft text-danger"
                  }`}
                >
                  {transicao.tipo === "acerto" ? (
                    <>
                      <Check className="size-5 shrink-0" />
                      {transicao.display}
                    </>
                  ) : (
                    <>
                      <X className="size-5 shrink-0" />
                      Caiu! Era {transicao.display}
                    </>
                  )}
                </p>
              </div>
            )}
          </div>

          {/* Chão + campo de resposta */}
          <form
            onSubmit={enviar}
            data-impacto={chaoImpacto}
            className="queda-chao shrink-0 px-3 pb-3 pt-3 font-grotesk text-ink sm:px-4 sm:pb-4"
          >
            <div className="mx-auto flex max-w-xl flex-col gap-1.5">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  value={texto}
                  onChange={(e) => digitar(e.target.value)}
                  readOnly={status !== "playing" || !!transicao}
                  placeholder={
                    status === "playing"
                      ? "Nome da estrutura"
                      : "Clique em Começar"
                  }
                  aria-label="Nome da estrutura"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  enterKeyHint="send"
                  className={`h-12 min-w-0 flex-1 rounded-full border-[1.5px] bg-plate px-5 text-base text-ink outline-none transition-colors placeholder:text-ink-soft/70 focus:border-brand focus:ring-4 focus:ring-brand/15 ${
                    errou
                      ? "animate-shake border-(--queda-perigo)"
                      : "border-ink"
                  }`}
                />
                <button
                  type="submit"
                  disabled={status !== "playing"}
                  className={BOTAO_PRIMARIO + " h-12 px-5"}
                >
                  Enviar
                </button>
              </div>
              {/* Altura reservada: a mensagem aparece sem empurrar o resto */}
              <p
                className={`h-5 rounded-full bg-plate/80 text-center text-sm font-semibold ${
                  lastGain && lastGain.points > 0
                    ? "text-success"
                    : "text-danger"
                }`}
              >
                {lastGain
                  ? lastGain.points > 0
                    ? `+${lastGain.points}${lastGain.bonus > 0 ? ` +${lastGain.bonus} de bônus` : ""}`
                    : `${lastGain.points}`
                  : ""}
              </p>
            </div>
          </form>
        </>
      )}

      <DailyResultModal
        open={modo === "diario" && terminou && !restored}
        jogo="queda"
        score={score}
        elapsedMilliseconds={elapsedMilliseconds}
        won={status === "won"}
        resultado={dailySubmit.resultado}
        enviando={dailySubmit.enviando}
        onRetry={() => {
          dailySubmit.tentarNovamente();
          void dailySubmit.enviar(
            score,
            elapsedMilliseconds,
            status === "won",
            estadoDiario(state, elapsedMilliseconds),
          );
        }}
      />
    </div>
  );
}

function TelaInicial({
  rodadas,
  vidas,
  numeroDoDia,
  onComecar,
}: {
  rodadas: number;
  vidas: number;
  numeroDoDia?: number;
  onComecar: () => void;
}) {
  const regras = [
    { icone: Images, texto: `${rodadas} imagens, cada uma cai mais rápido` },
    { icone: Heart, texto: `${vidas} vidas: cada imagem no chão custa uma` },
    { icone: Zap, texto: "Quanto mais alto o acerto, maior o bônus" },
  ];
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center overflow-y-auto p-4">
      <div className="queda-aviso w-full max-w-md rounded-3xl border-[1.5px] border-ink bg-plate p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <QuedaGameIcon className="size-14 shrink-0" aria-hidden="true" />
          <div>
            <h3 className="font-display text-2xl leading-tight sm:text-3xl">
              Queda Anatômica
            </h3>
            <p className="text-sm text-ink-soft">
              {numeroDoDia ? `Desafio nº ${numeroDoDia}` : "Treino livre"}
            </p>
          </div>
        </div>
        <p className="mt-5 text-base leading-relaxed text-ink">
          Digite o nome da estrutura antes que a imagem chegue ao chão.
          Acentos e maiúsculas não importam.
        </p>
        <ul className="mt-4 space-y-2.5">
          {regras.map(({ icone: Icone, texto }) => (
            <li key={texto} className="flex items-center gap-3 text-sm">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink bg-(--queda-acento) text-on-accent">
                <Icone className="size-4" aria-hidden="true" />
              </span>
              {texto}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onComecar}
          className={BOTAO_PRIMARIO + " mt-6 w-full"}
        >
          Começar
        </button>
        {MODO_DEV && (
          <p className="mt-3 rounded-lg bg-highlight px-3 py-2 text-center text-xs text-on-highlight">
            Modo dev ativo: as respostas aparecem nos cartões.
          </p>
        )}
      </div>
    </div>
  );
}

// 12 pontos em círculo, alternando as cores do jogo
const FAISCAS = Array.from({ length: 12 }, (_, i) => {
  const angulo = (i / 12) * 2 * Math.PI;
  const raio = i % 2 === 0 ? 70 : 48;
  return {
    dx: `${Math.cos(angulo) * raio}px`,
    dy: `${Math.sin(angulo) * raio}px`,
    cor: ["var(--queda-acento)", "var(--queda-acerto)", "var(--atlas-brand)"][i % 3],
  };
});

function Faiscas({ x, p, pontos }: { x: number; p: number; pontos: number }) {
  // Centro do cartão no momento do acerto (mesmas contas do FallingImage)
  const estilo = {
    left: `calc(${x} * (100% - var(--card-w)) + var(--card-w) / 2)`,
    top: `calc(${p} * (100% - var(--card-h)) + var(--card-h) / 2)`,
  };
  return (
    <div className="pointer-events-none absolute z-10" style={estilo} aria-hidden="true">
      {FAISCAS.map((f, i) => (
        <span
          key={i}
          className="queda-faisca absolute -ml-1.5 -mt-1.5 size-3 rounded-full border border-ink"
          style={
            { backgroundColor: f.cor, "--dx": f.dx, "--dy": f.dy } as CSSProperties
          }
        />
      ))}
      <span className="queda-pontos absolute -top-6 left-0 font-display text-3xl whitespace-nowrap text-(--queda-acerto)">
        +{pontos}
      </span>
    </div>
  );
}

// Tela final: o que aconteceu com cada imagem. É também o que aparece ao
// reabrir um desafio diário já concluído.
function Resumo({
  state,
  score,
  melhorSequencia,
  elapsedMilliseconds,
  treino,
  onPlayAgain,
}: {
  state: QuedaState;
  score: number;
  melhorSequencia: number;
  elapsedMilliseconds: number;
  treino: boolean;
  onPlayAgain: () => void;
}) {
  const acertos = state.resultados.filter((r) => r === "acerto").length;
  const numeros = [
    { valor: `${acertos}/${state.rodadas.length}`, rotulo: "Acertos" },
    {
      valor: formatTime(Math.floor(elapsedMilliseconds / 1000)),
      rotulo: "Tempo",
    },
    { valor: melhorSequencia, rotulo: "Melhor sequência" },
  ];
  return (
    <div className="queda-campo min-h-0 flex-1 overflow-y-auto font-grotesk text-ink">
      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
        <div className="queda-aviso rounded-3xl border-[1.5px] border-ink bg-plate p-6 text-center sm:p-8">
          <p className="text-sm font-semibold text-ink-soft">
            {state.status === "won" ? "Você chegou ao fim" : "Acabaram as vidas"}
          </p>
          <p className="mt-1 font-display text-6xl leading-none sm:text-7xl">
            {score}
          </p>
          <p className="mt-1 text-sm text-ink-soft">pontos</p>
          <dl className="mt-6 grid grid-cols-3 divide-x divide-rule border-t border-rule pt-4">
            {numeros.map((n) => (
              <div key={n.rotulo} className="flex flex-col-reverse px-2">
                <dt className="text-xs text-ink-soft">{n.rotulo}</dt>
                <dd className="font-display text-2xl">{n.valor}</dd>
              </div>
            ))}
          </dl>
          {treino && (
            <button
              type="button"
              onClick={onPlayAgain}
              className={BOTAO_PRIMARIO + " mt-6"}
            >
              Jogar novamente
            </button>
          )}
        </div>

        <ol className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2">
          {state.rodadas.map((r, i) => {
            const resultado = state.resultados[i];
            return (
              <li
                key={`${i}-${r.id}`}
                className={`flex items-center gap-3 rounded-2xl border-[1.5px] bg-plate p-2 pr-3 ${
                  resultado === "acerto"
                    ? "border-(--queda-acerto)"
                    : resultado === "queda"
                      ? "border-(--queda-perigo)"
                      : "border-rule"
                }`}
              >
                <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-photo">
                  <Image
                    src={r.imagem}
                    alt=""
                    fill
                    unoptimized
                    className="rounded-lg object-contain"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">
                    {r.display}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      resultado === "acerto"
                        ? "text-success"
                        : resultado === "queda"
                          ? "text-danger"
                          : "text-ink-soft"
                    }`}
                  >
                    {resultado === "acerto"
                      ? "Acertou"
                      : resultado === "queda"
                        ? "Caiu"
                        : "Não jogada"}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function parseQuedaState(value: unknown): QuedaEstadoDiario | undefined {
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return undefined;
    }
  }
  if (!value || typeof value !== "object") return undefined;
  const state = value as Partial<QuedaEstadoDiario>;
  if (
    state.versao !== 1 ||
    state.jogo !== "queda" ||
    !Array.isArray(state.rodadas) ||
    !Array.isArray(state.resultados) ||
    (state.status !== "won" && state.status !== "lost") ||
    !Number.isFinite(state.vidas) ||
    !Number.isFinite(state.erros) ||
    !Number.isFinite(state.elapsedMilliseconds) ||
    !Number.isFinite(state.score)
  ) {
    return undefined;
  }
  return state as QuedaEstadoDiario;
}
