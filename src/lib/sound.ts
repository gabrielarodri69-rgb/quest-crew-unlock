/**
 * Sons do Manual de Bordo, gerados no próprio navegador (Web Audio).
 * Nada é baixado: o mar é ruído filtrado e as moedas são tons metálicos curtos,
 * então não há direitos autorais nem peso extra no app.
 */
type Ctx = AudioContext;
const AudioCtor: typeof AudioContext | undefined =
  typeof window === "undefined"
    ? undefined
    : window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

const PREF_KEY = "manual-de-bordo:som";
let ctx: Ctx | null = null;
let master: GainNode | null = null;
let ocean: { gain: GainNode; filter: BiquadFilterNode; drone: GainNode; stop: () => void } | null = null;
let curse = 0;

function audio(): Ctx | null {
  if (!AudioCtor) return null;
  if (!ctx) {
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function soundEnabled(): boolean {
  try {
    return localStorage.getItem(PREF_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(on: boolean) {
  try {
    localStorage.setItem(PREF_KEY, on ? "on" : "off");
  } catch {
    /* navegação privada: vale só nesta visita */
  }
  if (on) startOcean();
  else stopOcean();
}

/** Ruído marrom: grave e contínuo, como mar ao longe */
function brownNoise(c: Ctx, seconds: number) {
  const buffer = c.createBuffer(2, c.sampleRate * seconds, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
  }
  return buffer;
}

/** Ondas: o volume e o brilho do ruído sobem e descem a cada ~11 s */
export function startOcean() {
  if (ocean || !soundEnabled()) return;
  const c = audio();
  if (!c || !master) return;

  const src = c.createBufferSource();
  src.buffer = brownNoise(c, 6);
  src.loop = true;

  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 520;

  const gain = c.createGain();
  gain.gain.value = 0;
  gain.gain.setTargetAtTime(0.09, c.currentTime, 2.5);

  const wave = c.createOscillator();
  wave.frequency.value = 0.09;
  const waveDepth = c.createGain();
  waveDepth.gain.value = 0.055;
  wave.connect(waveDepth).connect(gain.gain);
  const waveTone = c.createGain();
  waveTone.gain.value = 260;
  wave.connect(waveTone).connect(filter.frequency);

  // Zumbido grave que só aparece quando o mar está cobrando dívidas
  const droneOsc = c.createOscillator();
  droneOsc.type = "sine";
  droneOsc.frequency.value = 49;
  const drone = c.createGain();
  drone.gain.value = 0;
  droneOsc.connect(drone).connect(master);

  src.connect(filter).connect(gain).connect(master);
  src.start();
  wave.start();
  droneOsc.start();

  ocean = {
    gain,
    filter,
    drone,
    stop: () => {
      const t = c.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0, t, 0.6);
      drone.gain.setTargetAtTime(0, t, 0.6);
      setTimeout(() => {
        src.stop();
        wave.stop();
        droneOsc.stop();
      }, 3000);
    },
  };
  applyCurse();
}

export function stopOcean() {
  ocean?.stop();
  ocean = null;
}

/** 0 = mar calmo … 3 = maldição. Quanto pior, mais grave e escuro o mar. */
export function setOceanCurse(level: number) {
  curse = level;
  applyCurse();
}

function applyCurse() {
  if (!ocean || !ctx) return;
  const t = ctx.currentTime;
  ocean.filter.frequency.setTargetAtTime([520, 430, 330, 240][curse] ?? 520, t, 2);
  ocean.drone.gain.setTargetAtTime([0, 0, 0.02, 0.04][curse] ?? 0, t, 3);
}

function ping(c: Ctx, at: number, freq: number, volume: number, length: number) {
  if (!master) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, at);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.985, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

/** Moedas caindo: cada moeda bate, quica e tilinta */
export function playCoins(count = 5) {
  if (!soundEnabled()) return;
  const c = audio();
  if (!c) return;
  let t = c.currentTime + 0.02;
  for (let i = 0; i < count; i++) {
    const base = 2300 + Math.random() * 1700;
    let bounce = 0.11;
    let vol = 0.09;
    for (let b = 0; b < 3; b++) {
      ping(c, t, base, vol, 0.22);
      ping(c, t, base * 1.52, vol * 0.5, 0.14);
      ping(c, t, base * 2.41, vol * 0.25, 0.08);
      t += bounce;
      bounce *= 0.55;
      vol *= 0.5;
    }
    t += 0.05 + Math.random() * 0.06;
  }
}

/** Desmarcar: uma moeda grave voltando para o bolso */
export function playUncheck() {
  if (!soundEnabled()) return;
  const c = audio();
  if (!c) return;
  ping(c, c.currentTime + 0.01, 620, 0.08, 0.18);
}

/** Dia ou semana completos: um sino de navio e uma chuva de moedas */
export function playVictory() {
  if (!soundEnabled()) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime + 0.02;
  [0, 0.5].forEach((d) => {
    ping(c, t + d, 523, 0.14, 1.8);
    ping(c, t + d, 1046, 0.06, 1.2);
    ping(c, t + d, 1567, 0.03, 0.8);
  });
  setTimeout(() => playCoins(9), 700);
}
