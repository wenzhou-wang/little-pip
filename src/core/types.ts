export type Stage = 1 | 2 | 3 | 4;
export type Subject = 'letters' | 'numbers' | 'thinking';
/** How hard the questions of one skill are right now. Follows from mastery. */
export type Level = 1 | 2 | 3;

export type ShapeName = 'circle' | 'square' | 'triangle' | 'rectangle' | 'star' | 'heart' | 'oval' | 'diamond' | 'pentagon' | 'hexagon';
export type ColorName = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'pink' | 'brown';
export type Where = 'in' | 'on' | 'under' | 'beside';

/** Anything that can be drawn on a tile or in a scene. */
export type Look =
  | { k: 'pic'; id: string; size?: number; dark?: boolean }
  /** `mark` is the letter to pick out in color. */
  | { k: 'text'; text: string; mark?: number }
  | { k: 'shape'; shape: ShapeName; color: ColorName; size?: number }
  | { k: 'balloon'; color: ColorName }
  | { k: 'group'; id: string; n: number; gone?: number }
  | { k: 'frame'; n: number }
  | { k: 'claps'; n: number }
  | { k: 'clock'; hour: number }
  | { k: 'pencil'; length: number; color: ColorName }
  | { k: 'place'; id: string; base: 'box' | 'table'; where: Where }
  | { k: 'sign'; sign: string }
  | { k: 'blank' };

export interface Option {
  look: Look;
  /** Said when this is picked by mistake: "That's a cow." */
  say: string;
}

interface Base {
  /** Two questions with the same key are the same to a child. */
  key: string;
  /** What Pip says. */
  say: string;
  /** What is written, when it differs from what is said. */
  text?: string;
  /** Said after the right answer. */
  cheer: string;
}

export interface ChooseQuestion extends Base {
  type: 'choose';
  scene?: Look[][];
  options: Option[];
  answer: number;
  /** Said after a miss, on top of what was picked. */
  help?: string;
  /** After a miss, count the scene's things out loud. */
  countAlong?: boolean;
  /** Shown first, then hidden: one of these goes away. */
  peek?: Look[];
}

/** Tap things one by one while Pip counts. */
export interface CountQuestion extends Base {
  type: 'count';
  id: string;
  /** How many to tap. */
  need: number;
  /** How many there are. */
  total: number;
  /** Things go to Pip instead of getting a number. */
  feed: boolean;
}

export interface HuntQuestion extends Base {
  type: 'hunt';
  target: Look;
  cells: { look: Look; hit: boolean; say: string }[];
}

export interface TraceQuestion extends Base {
  type: 'trace';
  strokes: string[];
  /** Pre-writing lines: this travels along the line to that. */
  from?: string;
  to?: string;
}

export interface MemoryQuestion extends Base {
  type: 'memory';
  cards: { id: string; word: string }[];
}

/** Tap the tray in the right order to fill the slots. */
export interface FillQuestion extends Base {
  type: 'fill';
  hint?: Look;
  slots: { look: Look; key: string; say: string; given?: boolean }[];
  tray: { look: Look; key: string; say: string }[];
}

export interface SortQuestion extends Base {
  type: 'sort';
  bins: { look: Look; name: string }[];
  items: { look: Look; say: string; bin: number }[];
}

export type Question = ChooseQuestion | CountQuestion | HuntQuestion | TraceQuestion | MemoryQuestion | FillQuestion | SortQuestion;
