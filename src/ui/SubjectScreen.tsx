import { recordOf, starsFor } from '../core/progress';
import { skillsFor, SUBJECTS, type Skill } from '../core/skills';
import type { Stage, Subject } from '../core/types';
import { BackIcon, Stars } from './Icons';
import { Hill } from './Hill';
import { SubjectArt } from './Home';
import type { Saved } from './storage';
import { View } from './View';

export function SubjectScreen({ subject, saved, onPick, onBack }: { subject: Subject; saved: Saved; onPick: (skill: Skill) => void; onBack: () => void }) {
  return (
    <main class={`screen subject ${subject}`}>
      <div class="field">
        <div class="bar"><button class="round" onClick={onBack} aria-label="Back"><BackIcon /></button></div>
        <div class="title">
          <SubjectArt subject={subject} />
          <h2>{SUBJECTS.find((s) => s.id === subject)!.name}</h2>
        </div>
        <Hill />
      </div>
      <div class="page skills">
        {skillsFor(saved.stage as Stage, subject).map((s, i) => (
          <button key={s.id} class="skill" style={{ '--i': i }} onClick={() => onPick(s)}>
            <span class="skill-icon"><View look={s.icon} /></span>
            <strong>{s.name}</strong>
            <Stars n={starsFor(recordOf(saved.skills, s.id))} />
          </button>
        ))}
      </div>
    </main>
  );
}
