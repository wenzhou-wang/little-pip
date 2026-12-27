import { useEffect, useState } from 'preact/hooks';
import { IDEAS } from '../core/ask';
import { average, dayNumber, levelFor, needsPractice, readyForNext, recordOf, starsFor } from '../core/progress';
import { skillsFor, STAGES, SUBJECTS, type Skill } from '../core/skills';
import type { Stage } from '../core/types';
import { BackIcon, Stars } from './Icons';
import { speak, voices } from './speech';
import { DEFAULTS, thisWeek, type Saved } from './storage';

function Segments<T extends string | number | boolean>({ label, value, options, onPick }: { label: string; value: T; options: [T, string][]; onPick: (value: T) => void }) {
  return (
    <div class="choice">
      <span>{label}</span>
      <div class="segments" role="group" aria-label={label}>
        {options.map(([v, text]) => (
          <button key={String(v)} class={v === value ? 'on' : ''} aria-pressed={v === value} onClick={() => onPick(v)}>{text}</button>
        ))}
      </div>
    </div>
  );
}

interface Props {
  saved: Saved;
  onChange: (patch: Partial<Saved>) => void;
  onSkill: (skill: Skill) => void;
  onBack: () => void;
}

export function Grownups({ saved, onChange, onSkill, onBack }: Props) {
  const stage = saved.stage as Stage;
  const info = STAGES[stage - 1];
  const week = thisWeek(saved);
  const practice = needsPractice(saved.skills, stage);
  const [list, setList] = useState(voices);
  const [resetting, setResetting] = useState(false);

  // Browsers load their voices late.
  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') return;
    const refresh = () => setList(voices());
    speechSynthesis.addEventListener?.('voiceschanged', refresh);
    refresh();
    return () => speechSynthesis.removeEventListener?.('voiceschanged', refresh);
  }, []);
  const hear = () => setTimeout(() => void speak("Hi! I'm Pip. Let's play!"), 50);

  return (
    <main class="screen grownups">
      <div class="bar">
        <button class="round" onClick={onBack} aria-label="Back"><BackIcon /></button>
        <h2>For grown-ups</h2>
      </div>

      <section class="panel">
        <label class="choice">
          <span>Child's name</span>
          <input id="child-name" value={saved.name} maxLength={14} placeholder="Pip will say hi" autocomplete="off" onInput={(e) => onChange({ name: e.currentTarget.value })} />
        </label>
        <Segments label="Stage" value={stage} options={STAGES.map((s) => [s.id, s.ages] as [Stage, string])} onPick={(s) => onChange({ stage: s })} />
        <p class="note">{info.name}, {info.school}. {info.learns}.</p>
      </section>

      <section class="panel">
        <h3>Last 7 days</h3>
        {week.asked ? (
          <div class="stats">
            <p><b>{week.days}</b> {week.days === 1 ? 'day' : 'days'} played</p>
            <p><b>{week.asked}</b> questions</p>
            <p><b>{Math.round((week.right / week.asked) * 100)}%</b> right first time</p>
          </div>
        ) : (
          <p class="note">Nothing yet. Play a round together to see how it's going.</p>
        )}
        {readyForNext(saved.skills, stage) && (
          <button class="secondary" onClick={() => onChange({ stage: (stage + 1) as Stage })}>
            Ready for the next stage: {STAGES[stage].name}, ages {STAGES[stage].ages}
          </button>
        )}
      </section>

      <section class="panel">
        <h3>Try this away from the screen</h3>
        <p class="idea">{IDEAS[stage][dayNumber() % IDEAS[stage].length]}</p>
        <p class="note">A new idea every day. Ask "How do you know?" and let the answer be wrong sometimes.</p>
      </section>

      {practice.length > 0 && (
        <section class="panel">
          <h3>Good to practice together</h3>
          {practice.map((s) => <SkillRow key={s.id} skill={s} saved={saved} onSkill={onSkill} />)}
        </section>
      )}

      {SUBJECTS.map(({ id, name }) => (
        <details key={id} class={`panel ${id}`}>
          <summary><h3>{name}</h3><span class="meter"><i style={{ width: `${average(saved.skills, stage, id)}%` }} /></span></summary>
          {skillsFor(stage, id).map((s) => <SkillRow key={s.id} skill={s} saved={saved} onSkill={onSkill} />)}
        </details>
      ))}

      <section class="panel">
        <h3>Settings</h3>
        <Segments label="Look" value={saved.look} options={[['crisp', 'Crisp'], ['candy', 'Candy']]} onPick={(look) => onChange({ look })} />
        <Segments label="Pip's voice" value={saved.voice} options={[[true, 'On'], [false, 'Off']]} onPick={(voice) => { onChange({ voice }); if (voice) hear(); }} />
        {saved.voice && (
          <>
            <Segments label="Speed" value={saved.rate} options={[[0.75, 'Slow'], [0.9, 'Normal'], [1.05, 'Quick']]} onPick={(rate) => { onChange({ rate }); hear(); }} />
            {list.length > 1 && (
              <label class="choice">
                <span>Voice</span>
                <select id="voice" value={saved.voiceName || list[0].name} onChange={(e) => { onChange({ voiceName: e.currentTarget.value }); hear(); }}>
                  {list.map((v) => <option key={v.voiceURI} value={v.name}>{v.name}</option>)}
                </select>
              </label>
            )}
          </>
        )}
        <Segments label="Sounds" value={saved.sounds} options={[[true, 'On'], [false, 'Off']]} onPick={(sounds) => onChange({ sounds })} />
        <p class="note">No voice on an iPhone or iPad? Turn up the volume. For a warmer voice, download an enhanced one in the device's Accessibility settings, then pick it here.</p>
      </section>

      <section class="panel">
        <h3>Start over</h3>
        {resetting ? (
          <>
            <p class="note">This clears all stars, stickers and progress on this device. It can't be undone.</p>
            <div class="actions">
              <button class="secondary" onClick={() => setResetting(false)}>Keep it</button>
              <button class="danger" onClick={() => { onChange({ skills: DEFAULTS.skills, stickers: DEFAULTS.stickers, days: DEFAULTS.days }); setResetting(false); }}>Clear progress</button>
            </div>
          </>
        ) : (
          <button class="secondary" onClick={() => setResetting(true)}>Clear progress…</button>
        )}
      </section>
      <p class="note">Little Pip keeps everything on this device. No account, no ads, nothing sent anywhere.</p>
    </main>
  );
}

function SkillRow({ skill, saved, onSkill }: { skill: Skill; saved: Saved; onSkill: (skill: Skill) => void }) {
  const record = recordOf(saved.skills, skill.id);
  return (
    <button class={`skill-row ${skill.subject}`} onClick={() => onSkill(skill)}>
      <span class="skill-name">
        <strong>{skill.name}</strong>
        <small>{skill.goal}</small>
      </span>
      <Stars n={starsFor(record)} />
      <span class="meter"><i style={{ width: `${record.mastery}%` }} /></span>
      <small class="detail">{record.asked ? `${record.right} of ${record.asked} right first time · ${['Easy', 'Medium', 'Hard'][levelFor(record.mastery) - 1]} questions now` : 'Not played yet'}</small>
    </button>
  );
}
