export type Stage = 1 | 2 | 3 | 4;
export type Subject = 'letters' | 'numbers' | 'thinking';
/** How hard the questions of one skill are right now. Follows from mastery. */
export type Level = 1 | 2 | 3;

export type ShapeName = 'circle' | 'square' | 'triangle' | 'rectangle' | 'star' | 'heart' | 'oval' | 'diamond' | 'pentagon' | 'hexagon';
export type ColorName = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'pink' | 'brown';
export type Where = 'in' | 'on' | 'under' | 'beside';

/** What stands on one side of a scale. */
export interface Load {
  id: string;
  n: number;
  /** A "?" stands there too. */
  more?: boolean;
}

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
  | { k: 'dice'; n: number }
  | { k: 'light'; on: 'go' | 'stop' }
  | { k: 'beads'; row: ColorName[] }
  /** tilt: the side that is down, -1 for the left one. */
  | { k: 'scale'; left: Load; right: Load; tilt: -1 | 0 | 1 }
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
  /** What the scene turns into once it is solved. */
  after?: Look[][];
  options: Option[];
  answer: number;
  /** Said after a miss, on top of what was picked. */
  help?: string;
  /** After a miss, count the scene's things out loud. */
  countAlong?: boolean;
  /** Shown first, then hidden: one of these goes away. */
  peek?: Look[];
  /** A quick look: this long, and once more after a miss. */
  peekMs?: number;
  peekSay?: string;
  /** A story to hear first, and the page to hear again after a miss. */
  pages?: { say: string; looks: Look[] }[];
  clue?: number;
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

/** A straight line of numbers, from 1 up to size. */
export interface PathQuestion extends Base {
  type: 'path';
  size: number;
  /** Where Pip stands at first. 0 is in front of the 1. */
  start: number;
  /** What the dice will show, one after the other. Below zero is back. */
  rolls: number[];
  /** Tap the square where Pip lands, not every square on the way. */
  leap: boolean;
  prize?: string;
}

export interface MirrorQuestion extends Base {
  type: 'mirror';
  /** The left half. The right one is the same, turned around. */
  half: (ColorName | null)[][];
  /** "row,column" of the left squares that the right side still lacks. */
  missing: string[];
}

/** Tap these cells in this order. */
export interface ListenQuestion extends Base {
  type: 'listen';
  cells: { look: Look; say: string }[];
  order: number[];
}

/** Red light, green light. */
export interface LightQuestion extends Base {
  type: 'light';
  /** Steps in each green light, and how long each red one in between lasts. */
  go: number[];
  stop: number[];
  /** Red means go. */
  opposite: boolean;
  /** Pip says "Go!" and "Stop!" as well. */
  aloud: boolean;
  prize: string;
}

/** Find every caterpillar with `some` parts of another color. */
export interface BeadsQuestion extends Base {
  type: 'beads';
  size: number;
  some: number;
  total: number;
  color: ColorName;
  other: ColorName;
}

export type Question = ChooseQuestion | CountQuestion | HuntQuestion | TraceQuestion | MemoryQuestion | FillQuestion | SortQuestion | PathQuestion | MirrorQuestion | ListenQuestion | LightQuestion | BeadsQuestion;
