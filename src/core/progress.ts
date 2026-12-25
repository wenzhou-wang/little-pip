import type { Rng } from './rng.ts';
import { skillsFor, SUBJECTS, type Skill } from './skills.ts';
import type { Level, Question, Stage, Subject } from './types.ts';

export interface SkillRecord {
  /** 0 to 100. */
  mastery: number;
  /** Questions answered, and how many right on the first try. */
  asked: number;
  right: number;
  rounds: number;
}

export type Records = Record<string, SkillRecord>;

const FRESH: SkillRecord = { mastery: 0, asked: 0, right: 0, rounds: 0 };
export const recordOf = (records: Records, id: string): SkillRecord => records[id] ?? FRESH;

/** Questions get harder as mastery grows, and easier again after a few misses. */
export const levelFor = (mastery: number): Level => (mastery < 40 ? 1 : mastery < 70 ? 2 : 3);

/** Easy questions alone can't fill the bar: each level has a ceiling. */
const CEILING: Record<Level, number> = { 1: 50, 2: 80, 3: 100 };

export function answered(record: SkillRecord, firstTry: boolean): SkillRecord {
  const { mastery } = record;
  const ceiling = CEILING[levelFor(mastery)];
  const next = firstTry ? Math.max(mastery, mastery + (ceiling - mastery) * 0.3) : Math.max(0, mastery - 6);
  return { ...record, mastery: Math.round(next * 10) / 10, asked: record.asked + 1, right: record.right + (firstTry ? 1 : 0) };
}

/** Finishing a round is always worth a star. The other two take skill. */
export const starsFor = ({ mastery, rounds }: SkillRecord): 0 | 1 | 2 | 3 => (rounds === 0 && mastery === 0 ? 0 : mastery >= 88 ? 3 : mastery >= 65 ? 2 : 1);

/** Little ones get shorter rounds. */
export const roundLength = (stage: Stage): number => [4, 5, 6, 6][stage - 1];

/** Games where one question takes a while. */
const SLOW: Record<string, number> = { memory: 2, sort: 3, story: 4, hunt: 4 };

/** A round of one skill. */
export const roundOf = (skill: Skill): Skill[] => Array.from({ length: SLOW[skill.id.split('.')[2]] ?? roundLength(skill.stage) }, () => skill);

/** The next question, avoiding the ones just asked. */
export function nextQuestion(skill: Skill, records: Records, rng: Rng, recent: string[] = []): Question {
  const level = levelFor(recordOf(records, skill.id).mastery);
  let question = skill.make(rng, level);
  for (let i = 0; i < 12 && recent.includes(question.key); i++) question = skill.make(rng, level);
  return question;
}

/** Skills for the big Play button: a bit of each subject, new and shaky ones first. */
export function mixFor(stage: Stage, records: Records, rng: Rng, length = roundLength(stage)): Skill[] {
  const order = rng.shuffle(SUBJECTS.map((s) => s.id));
  const left = new Map<Subject, Skill[]>(order.map((s) => [s, skillsFor(stage, s)]));
  const mix: Skill[] = [];
  for (let i = 0; mix.length < length; i++) {
    const subject = order[i % order.length];
    const pool = left.get(subject)!;
    // New skills open up in order, so a first day starts with the gentlest ones.
    const fresh = pool.filter((s) => !records[s.id]).slice(0, 2);
    const open = pool.filter((s) => records[s.id] || fresh.includes(s));
    const weights = open.map((s) => 110 - recordOf(records, s.id).mastery);
    let at = rng.next() * weights.reduce((a, b) => a + b, 0);
    const chosen = open.find((_, j) => (at -= weights[j]) < 0) ?? open[0];
    mix.push(chosen);
    left.set(subject, pool.filter((s) => s !== chosen));
  }
  return mix;
}

/** 0 to 100 over every skill of a stage, or one subject of it. */
export function average(records: Records, stage: Stage, subject?: Subject): number {
  const list = skillsFor(stage, subject);
  return Math.round(list.reduce((sum, s) => sum + recordOf(records, s.id).mastery, 0) / list.length);
}

/** Two stars or more on four fifths of the stage. */
export function readyForNext(records: Records, stage: Stage): boolean {
  const list = skillsFor(stage);
  return stage < 4 && list.filter((s) => starsFor(recordOf(records, s.id)) >= 2).length >= list.length * 0.8;
}

/** What a grown-up could do together with the child: played, but not going well yet. */
export function needsPractice(records: Records, stage: Stage, count = 3): Skill[] {
  return skillsFor(stage)
    .filter((s) => recordOf(records, s.id).asked >= 3 && recordOf(records, s.id).mastery < 65)
    .sort((a, b) => recordOf(records, a.id).right / recordOf(records, a.id).asked - recordOf(records, b.id).right / recordOf(records, b.id).asked)
    .slice(0, count);
}
