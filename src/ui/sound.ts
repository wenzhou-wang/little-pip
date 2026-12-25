// Sounds are synthesized, so there are no audio files to ship. (From Letter Riot.)
let ctx: AudioContext | undefined;
let on = true;

export function setSounds(value: boolean): void {
  on = value;
}

/** Set when the app is put away: iOS can bring the old context back silent, or not at all. */
let stale = false;

/** Must be called from a tap: mobile browsers block audio until then. */
export function unlockAudio(): void {
  if (typeof AudioContext === 'undefined') return;
  if (stale) {
    void ctx?.close().catch(() => {});
    ctx = undefined;
    stale = false;
  }
  ctx ??= new AudioContext();
  if (ctx.state !== 'running') void ctx.resume().catch(() => {});
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (ctx && document.hidden) stale = true;
  });
  for (const type of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(type, unlockAudio, true);
}

function tone(freq: number, length: number, type: OscillatorType = 'triangle', delay = 0, volume = 0.1): void {
  if (!on || !ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length);
}

/** Five notes that sound good in any order. */
const SCALE = [0, 2, 4, 7, 9];
const note = (step: number) => 392 * 2 ** ((SCALE[step % 5] + 12 * Math.floor(step / 5)) / 12);

export const sfx = {
  tap() {
    tone(520, 0.08, 'sine', 0, 0.08);
  },
  /** Climbs a step with each thing counted. */
  step(n: number) {
    tone(note(n), 0.22);
  },
  good() {
    [0, 4, 7, 12].forEach((n, i) => tone(523 * 2 ** (n / 12), 0.2, 'triangle', i * 0.07));
    navigator.vibrate?.(20);
  },
  /** A soft "hm?", never a buzzer. */
  miss() {
    tone(330, 0.14, 'sine', 0, 0.09);
    tone(262, 0.2, 'sine', 0.11, 0.09);
  },
  flip() {
    tone(660, 0.07, 'sine', 0, 0.06);
  },
  munch() {
    [0, 0.09, 0.18].forEach((delay) => tone(190, 0.06, 'square', delay, 0.04));
  },
  win() {
    [523, 659, 784].forEach((f, i) => tone(f, 0.14, 'triangle', i * 0.12));
    [523, 659, 784, 1047].forEach((f) => tone(f, 0.9, 'triangle', 0.38, 0.06));
    [1568, 2093, 1760, 2637, 2093, 3136].forEach((f, i) => tone(f, 0.12, 'sine', 0.5 + i * 0.09, 0.035));
  },
};
