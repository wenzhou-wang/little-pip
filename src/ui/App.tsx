import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { askAbout } from '../core/ask';
import { mixFor, roundOf } from '../core/progress';
import { randomRng } from '../core/rng';
import type { Skill } from '../core/skills';
import type { Stage, Subject } from '../core/types';
import { Finish } from './Finish';
import { Grownups } from './Grownups';
import { Home } from './Home';
import { Play } from './Play';
import { setSounds } from './sound';
import { onTalking, setVoice, speak } from './speech';
import { Stages } from './Stages';
import { Stickers } from './Stickers';
import { loadSaved, persist, withAnswer, withRound, type Saved } from './storage';
import { SubjectScreen } from './SubjectScreen';
import { Defs } from './View';

/** What is being played: one skill, or the mix behind the big Play button. */
interface Round {
  id: number;
  skill?: Skill;
  steps: Skill[];
  /** Something to talk about when it is over. */
  ask: string;
}

type Screen =
  | { name: 'home' | 'stages' | 'stickers' | 'grownups' }
  | { name: 'subject'; subject: Subject }
  | { name: 'play' | 'finish'; round: Round };

export function App() {
  const [saved, setSaved] = useState<Saved>(loadSaved);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const rounds = useRef(0);

  // Layout effect: writes at once, so a quick reload or app switch can't lose a star.
  useLayoutEffect(() => {
    persist(saved);
    setSounds(saved.sounds);
    setVoice({ on: saved.voice, name: saved.voiceName, rate: saved.rate });
    document.documentElement.dataset.look = saved.look;
  }, [saved]);

  // Pip's beak moves while the voice is speaking, on whatever screen that is.
  useEffect(() => onTalking((talking) => document.documentElement.classList.toggle('talking', talking)), []);

  const change = (patch: Partial<Saved>) => setSaved((s) => ({ ...s, ...patch }));
  const go = (name: 'home' | 'stages' | 'stickers' | 'grownups') => () => setScreen({ name });

  const play = (skill?: Skill) => {
    const stage = saved.stage as Stage;
    const steps = skill ? roundOf(skill) : mixFor(stage, saved.skills, randomRng());
    setScreen({ name: 'play', round: { id: ++rounds.current, skill, steps, ask: askAbout(steps, randomRng()) } });
  };

  const show = () => {
    if (!saved.stage) {
      return (
        <Stages
          current={0}
          onPick={(stage) => {
            change({ stage });
            void speak("Hi! I'm Pip. Let's play!");
          }}
        />
      );
    }
    switch (screen.name) {
      case 'home':
        return <Home saved={saved} onPlay={() => play()} onSubject={(subject) => setScreen({ name: 'subject', subject })} onStickers={go('stickers')} onStages={go('stages')} onGrownups={go('grownups')} />;
      case 'stages':
        return <Stages current={saved.stage} onPick={(stage) => { change({ stage }); setScreen({ name: 'home' }); }} onBack={go('home')} />;
      case 'stickers':
        return <Stickers owned={saved.stickers} onBack={go('home')} />;
      case 'grownups':
        return <Grownups saved={saved} onChange={change} onSkill={play} onBack={go('home')} />;
      case 'subject':
        return <SubjectScreen subject={screen.subject} saved={saved} onPick={play} onBack={go('home')} />;
      case 'play': {
        const { round } = screen;
        const leave = () => setScreen(round.skill ? { name: 'subject', subject: round.skill.subject } : { name: 'home' });
        return (
          <Play
            key={round.id}
            stage={saved.stage}
            voice={saved.voice}
            steps={round.steps}
            records={saved.skills}
            onAnswer={(skill, firstTry) => setSaved((s) => withAnswer(s, skill.id, firstTry))}
            onFinish={() => {
              setSaved((s) => withRound(s, round.steps.map((x) => x.id)));
              setScreen({ name: 'finish', round });
            }}
            onQuit={leave}
          />
        );
      }
      case 'finish': {
        const { round } = screen;
        return (
          <Finish
            key={round.id}
            stage={saved.stage}
            subject={round.skill?.subject ?? 'home'}
            ask={round.ask}
            owned={saved.stickers}
            onSticker={(id) => setSaved((s) => (s.stickers.includes(id) ? s : { ...s, stickers: [...s.stickers, id] }))}
            onAgain={() => play(round.skill)}
            onHome={() => setScreen(round.skill ? { name: 'subject', subject: round.skill.subject } : { name: 'home' })}
          />
        );
      }
    }
  };

  return (
    <>
      <Defs />
      {show()}
    </>
  );
}
