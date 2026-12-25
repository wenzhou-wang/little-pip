import { recordOf, answered, type Records } from '../core/progress';
import type { Stage } from '../core/types';

export interface Saved {
  /** 0 until a grown-up has picked one. */
  stage: Stage | 0;
  name: string;
  look: 'crisp' | 'candy';
  sounds: boolean;
  voice: boolean;
  /** Empty: the best one on this device. */
  voiceName: string;
  rate: number;
  skills: Records;
  stickers: string[];
  /** Questions per day. */
  days: Record<string, { asked: number; right: number }>;
}

const KEY = 'little-pip:v1';

export const DEFAULTS: Saved = { stage: 0, name: '', look: 'crisp', sounds: true, voice: true, voiceName: '', rate: 0.9, skills: {}, stickers: [], days: {} };

export function loadSaved(): Saved {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...DEFAULTS };
  }
}

export function persist(saved: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // Private browsing: progress just isn't kept.
  }
}

export function dayKey(date = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function withAnswer(saved: Saved, skillId: string, firstTry: boolean): Saved {
  const day = dayKey();
  const { asked, right } = saved.days[day] ?? { asked: 0, right: 0 };
  return {
    ...saved,
    skills: { ...saved.skills, [skillId]: answered(recordOf(saved.skills, skillId), firstTry) },
    days: { ...saved.days, [day]: { asked: asked + 1, right: right + (firstTry ? 1 : 0) } },
  };
}

export function withRound(saved: Saved, skillIds: string[]): Saved {
  const skills = { ...saved.skills };
  for (const id of new Set(skillIds)) skills[id] = { ...recordOf(skills, id), rounds: recordOf(skills, id).rounds + 1 };
  return { ...saved, skills };
}

/** The last seven days, today included. */
export function thisWeek(saved: Saved, now = new Date()): { days: number; asked: number; right: number } {
  const week = { days: 0, asked: 0, right: 0 };
  for (let i = 0; i < 7; i++) {
    const day = saved.days[dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i))];
    if (!day) continue;
    week.days++;
    week.asked += day.asked;
    week.right += day.right;
  }
  return week;
}
