import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { nextQuestion, type Records } from '../core/progress';
import { randomRng } from '../core/rng';
import type { Skill } from '../core/skills';
import type { Question, Stage } from '../core/types';
import { preload } from './art';
import { Game, picturesIn } from './games';
import { CloseIcon, HomeIcon, PlayIcon, SpeakerIcon, Star } from './Icons';
import { Hill } from './Hill';
import { Pip, type Mood } from './Pip';
import { sfx } from './sound';
import { hush, speak, wait } from './speech';

const PRAISE = ['Yes!', 'Great job!', 'You got it!', 'Hooray!', 'Wow!', 'Super!'];
/** Quiet for this long, and Pip asks again. */
const NUDGE_MS = 15000;

interface Props {
  stage: Stage;
  /** Without a voice, what has to be heard is written out. */
  voice: boolean;
  /** One skill per question. */
  steps: Skill[];
  records: Records;
  onAnswer: (skill: Skill, firstTry: boolean) => void;
  onFinish: () => void;
  onQuit: () => void;
}

export function Play({ stage, voice, steps, records, onAnswer, onFinish, onQuit }: Props) {
  const rng = useMemo(randomRng, []);
  const recent = useRef<string[]>([]);
  const make = (i: number, from: Records): Question => {
    const q = nextQuestion(steps[i], from, rng, recent.current);
    recent.current.push(q.key);
    preload(picturesIn(q));
    return q;
  };
  const [at, setAt] = useState(0);
  const [q, setQ] = useState(() => make(0, records));
  const [solved, setSolved] = useState(false);
  const [mood, setMood] = useState<Mood>('idle');
  const [leaving, setLeaving] = useState(false);
  /** Pip is telling a story: the question waits until it is over. */
  const [telling, setTelling] = useState(false);
  const again = () => {
    if (!telling) void speak(q.say);
  };
  const alive = useRef(true);
  const latest = useRef(records);
  latest.current = records;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      hush();
    };
  }, []);

  useEffect(() => {
    // Let the new question land before Pip talks about it.
    // A story tells itself.
    if (q.type === 'choose' && q.pages) return;
    const timer = setTimeout(() => void speak(q.type === 'choose' && q.peek ? (q.peekSay ?? 'Look! Can you remember these?') : q.say), at === 0 ? 350 : 250);
    return () => clearTimeout(timer);
  }, [q]);

  // Asks again when nothing happens, twice at most.
  useEffect(() => {
    if (solved || leaving || telling) return;
    let left = 2;
    let timer = 0;
    const arm = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (left-- <= 0) return;
        void speak(q.say);
        setMood('think');
        setTimeout(() => alive.current && setMood((m) => (m === 'think' ? 'idle' : m)), 1500);
        arm();
      }, NUDGE_MS);
    };
    arm();
    addEventListener('pointerdown', arm);
    return () => {
      clearTimeout(timer);
      removeEventListener('pointerdown', arm);
    };
  }, [q, solved, leaving, telling]);

  const brief = (next: Mood, ms: number) => {
    setMood(next);
    setTimeout(() => alive.current && setMood((m) => (m === next ? 'idle' : m)), ms);
  };

  const done = async (firstTry: boolean) => {
    if (solved) return;
    setSolved(true);
    setMood('happy');
    sfx.good();
    onAnswer(steps[at], firstTry);
    await Promise.all([speak(`${rng.pick(PRAISE)} ${q.cheer}`), wait(1500)]);
    if (!alive.current) return;
    if (at + 1 === steps.length) return onFinish();
    setQ(make(at + 1, latest.current));
    setAt(at + 1);
    setSolved(false);
    setMood('idle');
  };

  const { subject, name } = steps[at];
  return (
    <main class={`screen play ${subject}`} aria-label={name}>
      <div class="field">
        <div class="bar">
          <button class="round" onClick={() => { hush(); setLeaving(true); }} aria-label="Stop"><CloseIcon /></button>
          <div class="beads" role="img" aria-label={`Question ${at + 1} of ${steps.length}`}>
            {steps.map((_, i) => (
              <span key={i} class={i < at || (i === at && solved) ? 'won' : i === at ? 'now' : ''}>
                <Star on={i < at || (i === at && solved)} />
              </span>
            ))}
          </div>
          <button class="round" onClick={again} aria-label="Say it again"><SpeakerIcon /></button>
        </div>
        <div class="ask">
          <Pip stage={stage} mood={mood} />
          <button class="bubble" key={at} onClick={again}>{telling ? 'Story time!' : voice || !q.text?.startsWith('Listen') ? (q.text ?? q.say) : q.say}</button>
        </div>
        <Hill />
      </div>
      <div class="stage" key={at}>
        <Game q={q} stage={stage} paused={leaving} onTell={setTelling} onDone={(first) => void done(first)} onMiss={() => brief('think', 1400)} onMunch={() => brief('munch', 700)} />
      </div>

      {leaving && (
        <div class="overlay" role="dialog" aria-label="Stop playing?">
          <Pip stage={stage} mood="think" />
          <h2>Keep playing?</h2>
          <button class="primary" onClick={() => { setLeaving(false); again(); }}><PlayIcon /> Keep playing</button>
          <button class="secondary" onClick={onQuit}><HomeIcon /> All done</button>
        </div>
      )}
    </main>
  );
}
