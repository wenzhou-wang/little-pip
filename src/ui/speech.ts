// Pip's voice: the one built into the device, so it needs no network and no account.
const synth = typeof speechSynthesis === 'undefined' ? undefined : speechSynthesis;

let on = true;
let chosen = '';
let rate = 0.9;

export function setVoice(options: { on: boolean; name: string; rate: number }): void {
  if (!options.on) hush();
  ({ on, name: chosen, rate } = options);
}

/** Best first: the natural voices, then the usual good ones. */
const BEST = [/\b(ava|zoe|evan|joelle|noelle|nathan)\b.*(premium|enhanced)/i, /premium|natural/i, /enhanced/i, /google us english/i, /samantha/i, /\b(ava|allison|susan|zoe|karen|moira)\b/i];
/** Joke voices that Apple files under English. */
const JOKES = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;

export function voices(): SpeechSynthesisVoice[] {
  const rank = (v: SpeechSynthesisVoice) => {
    const place = BEST.findIndex((test) => test.test(v.name));
    return (place < 0 ? BEST.length : place) + (v.lang.replace('_', '-') === 'en-US' ? 0 : 0.5);
  };
  return (synth?.getVoices() ?? []).filter((v) => /^en\b/i.test(v.lang.replace('_', '-')) && !JOKES.test(v.name)).sort((a, b) => rank(a) - rank(b));
}

let turn = 0;

export function hush(): void {
  turn++;
  synth?.cancel();
}

const listeners = new Set<(talking: boolean) => void>();
/** Tells when Pip starts and stops talking, to move the beak. */
export function onTalking(listener: (talking: boolean) => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
const talking = (value: boolean) => listeners.forEach((listener) => listener(value));

/**
 * Says something, cutting off whatever came before. Resolves true when it is done, false when it
 * was cut off. Browsers sometimes forget to report the end, so there is a time limit as well.
 */
export function speak(text: string): Promise<boolean> {
  hush();
  const mine = turn;
  const guess = 450 + (text.length * 75) / rate;
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(limit);
      if (mine === turn) talking(false);
      resolve(mine === turn);
    };
    const silent = !on || !synth || !text.trim();
    const limit = setTimeout(finish, silent ? Math.min(guess, 1400) : guess * 1.8 + 1200);
    if (silent) return;
    // Chrome drops a sentence that follows a cancel too closely.
    setTimeout(() => {
      if (mine !== turn) return finish();
      const line = new SpeechSynthesisUtterance(text);
      const list = voices();
      const voice = list.find((v) => v.name === chosen) ?? list[0];
      if (voice) line.voice = voice;
      line.lang = voice?.lang ?? 'en-US';
      line.rate = rate;
      line.pitch = 1.1;
      line.onstart = () => mine === turn && talking(true);
      line.onend = finish;
      line.onerror = finish;
      synth.speak(line);
    }, 60);
  });
}

export const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

if (typeof document !== 'undefined' && synth) {
  synth.getVoices();
  // iPhones only let a page talk later on if it first spoke during a tap.
  const prime = () => {
    const silent = new SpeechSynthesisUtterance(' ');
    silent.volume = 0;
    if (!synth.speaking) synth.speak(silent);
    document.removeEventListener('click', prime, true);
  };
  document.addEventListener('click', prime, true);
  document.addEventListener('visibilitychange', () => document.hidden && hush());
}
