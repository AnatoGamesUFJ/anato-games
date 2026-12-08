// components/games/queda/audio.ts
//
// Sons da Queda Anatômica, sintetizados com Web Audio (sem arquivos de áudio
// para baixar nem licenças para cuidar). O AudioContext só é criado depois
// de um clique (exigência dos navegadores), no botão "Começar".
//
// Música: arpejo em lá menor pentatônico sobre Am–F–C–G, com baixo e
// chimbal discretos. Usa o agendador com antecedência ("lookahead") para o
// ritmo não depender da precisão do setInterval.

// Frequência de uma nota MIDI (69 = lá 440 Hz)
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

// Am, F, C, G: fundamental do baixo e notas do arpejo (uma por colcheia)
const COMPASSOS: { baixo: number; arpejo: number[] }[] = [
  { baixo: 45, arpejo: [69, 72, 76, 72, 81, 76, 72, 76] },
  { baixo: 41, arpejo: [69, 72, 77, 72, 81, 77, 72, 77] },
  { baixo: 48, arpejo: [67, 72, 76, 72, 79, 76, 72, 76] },
  { baixo: 43, arpejo: [67, 71, 74, 71, 79, 74, 71, 74] },
];

const VOLUME_MUSICA = 0.32;
const VOLUME_EFEITOS = 0.7;
const ANTECEDENCIA_S = 0.12;
const INTERVALO_AGENDADOR_MS = 25;

export class QuedaAudio {
  private ctx: AudioContext | null = null;
  private mestre: GainNode | null = null;
  private musica: GainNode | null = null;
  private efeitos: GainNode | null = null;
  private ruido: AudioBuffer | null = null;
  private agendador: ReturnType<typeof setInterval> | null = null;
  private proximaNota = 0;
  private passo = 0;
  private bpm = 108;
  private mudo = false;

  /** Cria o contexto. Chame dentro de um evento de clique/toque. */
  iniciar() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.mestre = this.ctx.createGain();
      this.mestre.gain.value = this.mudo ? 0 : 1;
      this.mestre.connect(this.ctx.destination);
      this.musica = this.ctx.createGain();
      this.musica.gain.value = VOLUME_MUSICA;
      this.musica.connect(this.mestre);
      this.efeitos = this.ctx.createGain();
      this.efeitos.gain.value = VOLUME_EFEITOS;
      this.efeitos.connect(this.mestre);
      this.ruido = this.criarRuido();
    }
    void this.ctx.resume();
  }

  setMudo(mudo: boolean) {
    this.mudo = mudo;
    if (this.ctx && this.mestre) {
      this.mestre.gain.setTargetAtTime(mudo ? 0 : 1, this.ctx.currentTime, 0.02);
    }
  }

  /** Andamento da música; sobe a cada imagem para criar tensão. */
  setBpm(bpm: number) {
    this.bpm = bpm;
  }

  tocarMusica() {
    if (!this.ctx || this.agendador) return;
    this.passo = 0;
    this.proximaNota = this.ctx.currentTime + 0.05;
    this.agendador = setInterval(() => this.agendar(), INTERVALO_AGENDADOR_MS);
  }

  pararMusica() {
    if (this.agendador) clearInterval(this.agendador);
    this.agendador = null;
  }

  /** Dois toques subindo, brilhantes. */
  acerto() {
    this.tom(hz(84), 0, 0.12, "triangle", 0.5);
    this.tom(hz(91), 0.07, 0.22, "triangle", 0.45);
    this.tom(hz(96), 0.07, 0.18, "sine", 0.2);
  }

  /** Zumbido curto e grave. */
  erro() {
    this.tom(hz(43), 0, 0.16, "square", 0.18, hz(38));
    this.tom(hz(44), 0, 0.16, "sawtooth", 0.1, hz(39));
  }

  /** Nota descendo + baque no chão. */
  queda() {
    this.tom(hz(72), 0, 0.35, "triangle", 0.35, hz(52));
    this.baque(0.3);
  }

  fim(venceu: boolean) {
    const notas = venceu ? [72, 76, 79, 84] : [69, 65, 62, 57];
    notas.forEach((n, i) =>
      this.tom(hz(n), i * 0.13, i === notas.length - 1 ? 0.5 : 0.14, "triangle", 0.4),
    );
  }

  encerrar() {
    this.pararMusica();
    void this.ctx?.close();
    this.ctx = null;
  }

  // Agenda as colcheias que caem dentro da janela de antecedência
  private agendar() {
    if (!this.ctx) return;
    const colcheia = 60 / this.bpm / 2;
    while (this.proximaNota < this.ctx.currentTime + ANTECEDENCIA_S) {
      const compasso = COMPASSOS[Math.floor(this.passo / 8) % COMPASSOS.length];
      const i = this.passo % 8;
      const t = this.proximaNota;

      this.nota(hz(compasso.arpejo[i]), t, colcheia * 0.9, "triangle", 0.16);
      if (i % 4 === 0) this.nota(hz(compasso.baixo), t, colcheia * 3.6, "sine", 0.4);
      if (i % 2 === 1) this.chimbal(t);

      this.proximaNota += colcheia;
      this.passo++;
    }
  }

  private nota(
    freq: number,
    inicio: number,
    duracao: number,
    tipo: OscillatorType,
    volume: number,
  ) {
    if (!this.ctx || !this.musica) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = tipo;
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0, inicio);
    env.gain.linearRampToValueAtTime(volume, inicio + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
    osc.connect(env).connect(this.musica);
    osc.start(inicio);
    osc.stop(inicio + duracao + 0.02);
  }

  private chimbal(inicio: number) {
    if (!this.ctx || !this.musica || !this.ruido) return;
    const fonte = this.ctx.createBufferSource();
    fonte.buffer = this.ruido;
    const filtro = this.ctx.createBiquadFilter();
    filtro.type = "highpass";
    filtro.frequency.value = 7000;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.05, inicio);
    env.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.04);
    fonte.connect(filtro).connect(env).connect(this.musica);
    fonte.start(inicio);
    fonte.stop(inicio + 0.05);
  }

  // Efeito curto, com deslize opcional de frequência até `freqFinal`
  private tom(
    freq: number,
    atraso: number,
    duracao: number,
    tipo: OscillatorType,
    volume: number,
    freqFinal?: number,
  ) {
    if (!this.ctx || !this.efeitos) return;
    const inicio = this.ctx.currentTime + atraso;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, inicio);
    if (freqFinal) {
      osc.frequency.exponentialRampToValueAtTime(freqFinal, inicio + duracao);
    }
    env.gain.setValueAtTime(0, inicio);
    env.gain.linearRampToValueAtTime(volume, inicio + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
    osc.connect(env).connect(this.efeitos);
    osc.start(inicio);
    osc.stop(inicio + duracao + 0.02);
  }

  private baque(atraso: number) {
    if (!this.ctx || !this.efeitos || !this.ruido) return;
    const inicio = this.ctx.currentTime + atraso;
    const fonte = this.ctx.createBufferSource();
    fonte.buffer = this.ruido;
    const filtro = this.ctx.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 400;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.9, inicio);
    env.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.25);
    fonte.connect(filtro).connect(env).connect(this.efeitos);
    fonte.start(inicio);
    fonte.stop(inicio + 0.3);
    this.tom(hz(33), atraso, 0.25, "sine", 0.6, hz(26));
  }

  private criarRuido(): AudioBuffer | null {
    if (!this.ctx) return null;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.5, this.ctx.sampleRate);
    const dados = buffer.getChannelData(0);
    for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
    return buffer;
  }
}
