import type { Rng } from './rng.ts';
import type { ChooseQuestion, Level, Look, Option, Question } from './types.ts';
import { thatIs } from './words.ts';

/** Makes one question. Everything random comes from rng. */
export type Maker = (rng: Rng, level: Level) => Question;

export const pic = (id: string, size?: number): Look => (size ? { k: 'pic', id, size } : { k: 'pic', id });
export const text = (value: string | number, mark?: number): Look => (mark === undefined ? { k: 'text', text: String(value) } : { k: 'text', text: String(value), mark });
export const sign = (value: string): Look => ({ k: 'sign', sign: value });
export const BLANK: Look = { k: 'blank' };

export const picOption = (id: string): Option => ({ look: pic(id), say: thatIs(id) });
export const textOption = (value: string | number, say = `That's ${String(value).toUpperCase()}.`): Option => ({ look: text(value), say });

/** One value per level. */
export const at = <T>(level: Level, ...values: [T, T, T]): T => values[level - 1];

type Parts = Omit<ChooseQuestion, 'type' | 'options' | 'answer'> & { right: Option; wrong: Option[]; n: number };

/** A tap-one question: the right option among up to n - 1 wrong ones, in random order. */
export function choose(rng: Rng, { right, wrong, n, ...rest }: Parts): ChooseQuestion {
  const options = rng.shuffle([right, ...rng.sample(wrong, n - 1)]);
  return { type: 'choose', ...rest, options, answer: options.indexOf(right) };
}
