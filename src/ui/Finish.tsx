import { useEffect, useMemo, useState } from 'preact/hooks';
import type { Stage, Subject } from '../core/types';
import { aWord, STICKERS } from '../core/words';
import { artUrl, preload } from './art';
import { confetti, sparkle } from './fx';
import { AgainIcon, BackIcon, HomeIcon } from './Icons';
import { Pip } from './Pip';
import { sfx } from './sound';
import { hush, speak } from './speech';
import { Tap } from './Tap';

interface Props {
  stage: Stage;
  subject: Subject | 'home';
  /** For the grown-up next to the child. */
  ask: string;
  owned: string[];
  onSticker: (id: string) => void;
  onAgain: () => void;
  onHome: () => void;
}

/** A present for every finished round. */
export function Finish({ stage, subject, ask, owned, onSticker, onAgain, onHome }: Props) {
  const prize = useMemo(() => {
    const left = STICKERS.filter((s) => !owned.includes(s));
    const pool = left.length ? left : STICKERS;
    return pool[Math.floor(Math.random() * pool.length)];
  }, []);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    preload([prize]);
    sfx.win();
    confetti();
    const timer = setTimeout(() => void speak('You did it! Pick a present!'), 700);
    return () => {
      clearTimeout(timer);
      hush();
    };
  }, []);

  const unwrap = (el: HTMLElement) => {
    if (open) return;
    sparkle(el, 20);
    sfx.good();
    setOpen(true);
    onSticker(prize);
    confetti(30);
    void speak(`Wow! You got ${aWord(prize)}!`);
  };

  return (
    <main class={`screen finish ${subject}`}>
      <Pip stage={stage} mood="happy" />
      <h2>You did it!</h2>
      {open ? (
        <>
          <div class="prize">
            <i class="rays" />
            <img src={artUrl(prize)} alt={aWord(prize)} />
          </div>
          <div class="finish-actions">
            <button class="round big" onClick={onHome} aria-label={subject === 'home' ? 'Home' : 'More games'}>{subject === 'home' ? <HomeIcon /> : <BackIcon />}</button>
            <button class="primary" onClick={onAgain}><AgainIcon /> Play again</button>
          </div>
          <p class="ask-card"><small>Grown-ups, ask</small>{ask}</p>
        </>
      ) : (
        <>
          <div class="gifts">
            {[1, 2, 3].map((i) => (
              <Tap key={i} class={`gift g${i}`} style={{ '--i': i }} label={`Present ${i}`} onTap={unwrap}>
                <img src={artUrl('present')} alt="" />
              </Tap>
            ))}
          </div>
          <p class="cheer">Pick a present</p>
        </>
      )}
    </main>
  );
}
