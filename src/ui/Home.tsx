import { useState } from 'preact/hooks';
import { STAGES, SUBJECTS } from '../core/skills';
import type { Stage, Subject } from '../core/types';
import { artUrl } from './art';
import { GrownupIcon, PlayIcon } from './Icons';
import { Hill } from './Hill';
import { HoldButton } from './HoldButton';
import { Pip, type Mood } from './Pip';
import { sfx } from './sound';
import { speak } from './speech';
import type { Saved } from './storage';
import { Shape } from './View';

export const SubjectArt = ({ subject }: { subject: Subject }) =>
  subject === 'thinking' ? (
    <span class="art shapes">
      <Shape shape="star" color="red" />
      <Shape shape="circle" color="blue" />
      <Shape shape="heart" color="green" />
    </span>
  ) : (
    <span class="art blocks">
      {(subject === 'letters' ? ['A', 'b', 'c'] : ['1', '2', '3']).map((x) => <i key={x}>{x}</i>)}
    </span>
  );

/** Clouds drift behind Pip. */
export const Sky = () => (
  <div class="sky" aria-hidden="true">
    <i class="sunny" />
    {[1, 2, 3].map((i) => (
      <svg key={i} class={`cloud c${i}`} viewBox="0 0 120 60">
        <path d="M28 54 A20 20 0 0 1 26 15 A28 28 0 0 1 78 14 A21 21 0 0 1 96 54 Z" />
      </svg>
    ))}
  </div>
);

const HELLOS = ['Hee hee!', "Let's play!", 'Peep peep!', 'I like you!', 'That tickles!'];

interface Props {
  saved: Saved;
  onPlay: () => void;
  onSubject: (subject: Subject) => void;
  onStickers: () => void;
  onStages: () => void;
  onGrownups: () => void;
}

export function Home({ saved, onPlay, onSubject, onStickers, onStages, onGrownups }: Props) {
  const stage = saved.stage as Stage;
  const info = STAGES[stage - 1];
  const [mood, setMood] = useState<Mood>('idle');
  const [says, setSays] = useState(saved.name ? `Hi, ${saved.name}!` : 'Hi there!');

  const tickle = () => {
    const next = HELLOS.filter((h) => h !== says)[Math.floor(Math.random() * (HELLOS.length - 1))];
    setSays(next);
    setMood('happy');
    sfx.good();
    void speak(next);
    setTimeout(() => setMood('idle'), 1100);
  };

  return (
    <main class="screen home">
      <div class="field">
        <Sky />
        <div class="bar">
          <button class="pill" onClick={onStages} aria-label={`Stage: ${info.name}, ages ${info.ages}. Change`}>
            <Pip stage={stage} /> <span>{info.name}<small>Ages {info.ages}</small></span>
          </button>
          <span class="bar-right">
            <button class="round" onClick={onStickers} aria-label={`Sticker book, ${saved.stickers.length} stickers`}>
              <img src={artUrl('unicorn')} alt="" />
              {saved.stickers.length > 0 && <b class="count">{saved.stickers.length}</b>}
            </button>
            <HoldButton onHold={onGrownups} label="For grown-ups. Hold to open"><GrownupIcon /></HoldButton>
          </span>
        </div>
        <button class="hero" onClick={tickle} aria-label="Tickle Pip">
          <span class="bubble" key={says}>{says}</span>
          <Pip stage={stage} mood={mood} />
        </button>
        <Hill />
      </div>
      <div class="page">
        <button class="primary go" onClick={onPlay}><PlayIcon /> Play</button>
        <div class="doors">
          {SUBJECTS.map(({ id, name }, i) => (
            <button key={id} class={`door ${id}`} style={{ '--i': i }} onClick={() => { void speak(name); onSubject(id); }}>
              <SubjectArt subject={id} />
              <span>{name}</span>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
