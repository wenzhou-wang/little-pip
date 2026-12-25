import { STAGES } from '../core/skills';
import type { Stage } from '../core/types';
import { BackIcon } from './Icons';
import { Logo } from './Logo';
import { Pip } from './Pip';

/** Picks the age. Also the very first screen. */
export function Stages({ current, onPick, onBack }: { current: Stage | 0; onPick: (stage: Stage) => void; onBack?: () => void }) {
  return (
    <main class={`screen stages ${current ? '' : 'first'}`}>
      {onBack && <div class="bar"><button class="round" onClick={onBack} aria-label="Back"><BackIcon /></button></div>}
      {!current && <Logo />}
      <h2>{current ? 'Pick a stage' : 'How old is your child?'}</h2>
      <div class="stage-list">
        {STAGES.map((s) => (
          <button key={s.id} class={`stage-card s${s.id} ${s.id === current ? 'on' : ''}`} style={{ '--i': s.id }} aria-pressed={s.id === current} onClick={() => onPick(s.id)}>
            <span class="peek-pip"><Pip stage={s.id} /></span>
            <span class="stage-text">
              <strong>{s.ages} <small>years</small></strong>
              <b>{s.name} · {s.school}</b>
              <small>{s.learns}</small>
            </span>
          </button>
        ))}
      </div>
      {!current && <p class="note">You can change this any time. Progress stays on this device.</p>}
    </main>
  );
}
