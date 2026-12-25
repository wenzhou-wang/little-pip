import { at, BLANK, choose, pic, sign, text, textOption, type Maker } from './make.ts';
import type { Rng } from './rng.ts';
import type { ColorName, Look, Option, ShapeName } from './types.ts';
import { capital, COUNTABLE, counted, known, plural, SNACKS, word } from './words.ts';

const upTo = (max: number, min = 1) => Array.from({ length: max - min + 1 }, (_, i) => min + i);
const num = (n: number): Option => textOption(n, `That's ${n}.`);

/** Wrong numbers close to n, so guessing doesn't pay. */
function near(rng: Rng, n: number, max: number, min = 1): number[] {
  return rng.shuffle(upTo(max, min).filter((x) => x !== n)).sort((a, b) => Math.abs(a - n) - Math.abs(b - n));
}
const nearOptions = (rng: Rng, n: number, max: number, min = 1) => near(rng, n, max, min).slice(0, 3).map(num);

/** Tap each one while Pip counts. */
export const countTap = (max: [number, number, number]): Maker => (rng, level) => {
  const id = rng.pick(COUNTABLE);
  const n = rng.int(Math.max(2, at(level, ...max) - 2), at(level, ...max));
  return { type: 'count', key: `count:${id}:${n}`, say: `Let's count the ${plural(id)}. Tap each one!`, text: `Tap to count the ${plural(id)}`, cheer: `${counted(n, id)}!`, id, need: n, total: n, feed: false };
};

/** "Give Pip 3 apples": there are more than Pip wants. */
export const feedPip = (max: [number, number, number]): Maker => (rng, level) => {
  const id = rng.pick(SNACKS);
  const n = rng.int(1, at(level, ...max));
  return { type: 'count', key: `feed:${id}:${n}`, say: `I'm hungry! Can I have ${counted(n, id)}?`, text: `Give Pip ${counted(n, id)}`, cheer: `Yum! ${counted(n, id)}!`, id, need: n, total: n + rng.int(1, 3), feed: true };
};

export const howMany = (max: [number, number, number]): Maker => (rng, level) => {
  const id = rng.pick(COUNTABLE);
  const top = at(level, ...max);
  const n = rng.int(level === 1 ? 1 : Math.ceil(top / 3), top);
  return choose(rng, {
    key: `many:${id}:${n}`,
    say: `How many ${plural(id)}?`,
    cheer: `${counted(n, id)}!`,
    help: "Let's count.",
    countAlong: true,
    scene: [[{ k: 'group', id, n }]],
    right: num(n),
    wrong: nearOptions(rng, n, Math.max(top, 3)),
    n: at(level, 2, 3, 4),
  });
};

/** "Which one has 2?" */
export const findGroup = (max: [number, number, number], counts: [number, number, number] = [2, 3, 3]): Maker => (rng, level) => {
  const id = rng.pick(COUNTABLE);
  const top = at(level, ...max);
  const n = rng.int(1, top);
  const card = (x: number): Option => ({ look: { k: 'group', id, n: x }, say: `That's ${counted(x, id)}.` });
  return choose(rng, {
    key: `group:${id}:${n}`,
    say: `Which one has ${counted(n, id)}?`,
    cheer: `Yes, ${counted(n, id)}!`,
    right: card(n),
    wrong: near(rng, n, top).slice(0, 3).map(card),
    n: at(level, ...counts),
  });
};

export const findNumber = (max: [number, number, number], min = 1): Maker => (rng, level) => {
  const top = at(level, ...max);
  const n = rng.int(min, top);
  return choose(rng, {
    key: `num:${n}`,
    say: `Find the number ${n}.`,
    text: 'Listen, and find the number.',
    cheer: `Yes, ${n}!`,
    right: num(n),
    wrong: rng.shuffle(near(rng, n, top, min).slice(0, 6)).map(num),
    n: at(level, 2, 3, 4),
  });
};

export const compare = (max: [number, number, number], words: ('more' | 'fewer')[]): Maker => (rng, level) => {
  const id = rng.pick(COUNTABLE);
  const top = at(level, ...max);
  const gap = at(level, Math.max(2, Math.ceil(top / 2)), 2, 1);
  const small = rng.int(1, top - gap);
  const big = Math.min(top, small + gap + (level === 1 ? rng.int(0, 1) : 0));
  const want = rng.pick(words);
  const [n, other] = want === 'more' ? [big, small] : [small, big];
  const card = (x: number): Option => ({ look: { k: 'group', id, n: x }, say: `That's ${counted(x, id)}.` });
  return choose(rng, {
    key: `${want}:${id}:${n}:${other}`,
    say: `Which one has ${want} ${plural(id)}?`,
    cheer: `Yes! ${n} is ${want} than ${other}.`,
    help: `We want ${want}.`,
    right: card(n),
    wrong: [card(other)],
    n: 2,
  });
};

export const biggerNumber: Maker = (rng, level) => {
  const top = at(level, 10, 20, 50);
  const a = rng.int(1, top);
  const b = near(rng, a, top).filter((x) => Math.abs(x - a) >= at(level, 4, 2, 1))[0];
  const want = level > 1 && rng.chance(0.4) ? 'smaller' : 'bigger';
  const [n, other] = (want === 'bigger') === a > b ? [a, b] : [b, a];
  return choose(rng, { key: `big:${want}:${n}:${other}`, say: `Which number is ${want}?`, cheer: `${n} is ${want} than ${other}!`, right: num(n), wrong: [num(other)], n: 2 });
};

export const bigSmall: Maker = (rng, level) => {
  const id = rng.pick(known(1, 'animal', 'toy', 'food')).id;
  const sizes = level === 3 ? [0.45, 0.7, 1] : [at(level, 0.42, 0.52, 0.5), 1];
  const want = rng.pick(['big', 'small']);
  const right = want === 'big' ? 1 : sizes[0];
  const name = level === 3 ? `${want === 'big' ? 'biggest' : 'smallest'}` : want;
  return choose(rng, {
    key: `size:${id}:${want}`,
    say: `Which ${word(id).word} is ${level === 3 ? 'the ' : ''}${name}?`,
    cheer: `Yes, the ${name} ${word(id).word}!`,
    help: `Look for the ${name} one.`,
    right: { look: pic(id, right), say: '' },
    wrong: sizes.filter((s) => s !== right).map((s) => ({ look: pic(id, s), say: '' })),
    n: sizes.length,
  });
};

const COLORS: ColorName[] = ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink'];

export const longShort: Maker = (rng, level) => {
  const lengths = at(level, [0.35, 1], [0.6, 1], [0.4, 0.7, 1]);
  const want = rng.pick(['long', 'short']);
  const right = want === 'long' ? 1 : lengths[0];
  const colors = rng.sample(COLORS, 3);
  const name = level === 3 ? `${want}est` : want;
  return choose(rng, {
    key: `length:${want}:${colors[0]}`,
    say: `Which pencil is ${level === 3 ? 'the ' : ''}${name}?`,
    cheer: `Yes, the ${name} pencil!`,
    help: `Look for the ${name} one.`,
    right: { look: { k: 'pencil', length: right, color: colors[0] }, say: '' },
    wrong: lengths.filter((l) => l !== right).map((length, i) => ({ look: { k: 'pencil', length, color: colors[i + 1] }, say: '' })),
    n: lengths.length,
  });
};

const SHAPES: ShapeName[] = ['circle', 'square', 'triangle', 'star', 'heart', 'rectangle', 'oval', 'diamond', 'pentagon', 'hexagon'];
const SHAPE_CLASH: Partial<Record<ShapeName, ShapeName[]>> = {
  circle: ['oval'], oval: ['circle'], square: ['rectangle', 'diamond'], rectangle: ['square'], diamond: ['square'], pentagon: ['hexagon'], hexagon: ['pentagon'],
};
const aShape = (s: ShapeName) => `${s === 'oval' ? 'an' : 'a'} ${s}`;

export const findShape = (pools: [number, number, number], counts: [number, number, number] = [2, 3, 4]): Maker => (rng, level) => {
  const pool = SHAPES.slice(0, at(level, ...pools));
  const right = rng.pick(pool);
  const colors = rng.sample(COLORS, 4);
  const look = (shape: ShapeName, i: number): Look => ({ k: 'shape', shape, color: colors[i % colors.length] });
  const wrong = rng.shuffle(pool.filter((s) => s !== right && !SHAPE_CLASH[right]?.includes(s)));
  return choose(rng, {
    key: `shape:${right}`,
    say: `Where is the ${right}?`,
    cheer: `Yes, ${aShape(right)}!`,
    right: { look: look(right, 0), say: '' },
    wrong: wrong.slice(0, 3).map((s, i) => ({ look: look(s, i + 1), say: `That's ${aShape(s)}.` })),
    n: at(level, ...counts),
  });
};

const SIDES: [ShapeName, number][] = [['triangle', 3], ['square', 4], ['rectangle', 4], ['pentagon', 5], ['hexagon', 6], ['circle', 0], ['diamond', 4]];

export const shapeSides: Maker = (rng, level) => {
  const pool = SIDES.slice(0, at(level, 4, 6, 7));
  const [right, sides] = rng.pick(pool);
  const colors = rng.sample(COLORS, 4);
  const say = sides === 0 ? 'Which shape has no corners?' : `Which shape has ${sides} sides?`;
  return choose(rng, {
    key: `sides:${right}`,
    say,
    cheer: sides ? `${capital(aShape(right))} has ${sides} sides!` : 'A circle is round and round!',
    right: { look: { k: 'shape', shape: right, color: colors[0] }, say: '' },
    wrong: pool.filter(([, n]) => n !== sides).map(([shape, n], i) => ({ look: { k: 'shape', shape, color: colors[1 + (i % 3)] }, say: n ? `That has ${n} sides.` : 'That one is round.' })),
    n: at(level, 2, 3, 3),
  });
};

/** 1 2 _ 4, or by twos, fives and tens */
export const missingNumber = (max: [number, number, number], steps: number[] = [1]): Maker => (rng, level) => {
  const step = steps[Math.min(level, steps.length) - 1];
  const start = step === 1 ? rng.int(1, at(level, ...max) - 3) : step;
  const run = [0, 1, 2, 3].map((i) => start + i * step);
  const hole = level === 1 || step > 1 ? rng.int(2, 3) : rng.int(0, 3);
  const n = run[hole];
  const wrong = step === 1 ? near(rng, n, at(level, ...max) + 2).filter((x) => !run.includes(x)) : [n - 1, n + 1, n + step, n - step].filter((x) => x > 0 && !run.includes(x));
  return choose(rng, {
    key: `line:${run}:${hole}`,
    say: hole === 3 ? `${run.slice(0, 3).join(', ')}. What comes next?` : 'Which number is missing?',
    text: hole === 3 ? 'What comes next?' : 'Which number is missing?',
    cheer: `${run.join(', ')}!`,
    scene: [run.map((x, i) => (i === hole ? BLANK : text(x)))],
    right: num(n),
    wrong: wrong.slice(0, 3).map(num),
    n: at(level, 2, 3, 4),
  });
};

/** 2, 4, 6… starting further along as it gets easier. */
export const skipCount: Maker = (rng, level) => {
  const step = rng.pick(at(level, [10], [10, 5], [10, 5, 2]));
  const first = rng.int(1, at(level, 3, 4, 5));
  const run = [0, 1, 2, 3].map((i) => (first + i) * step);
  const n = run[3];
  return choose(rng, {
    key: `skip:${step}:${first}`,
    say: `Count by ${step}s. ${run.slice(0, 3).join(', ')}. What comes next?`,
    text: `Count by ${step}s`,
    cheer: `${run.join(', ')}!`,
    scene: [run.map((x, i) => (i === 3 ? BLANK : text(x)))],
    right: num(n),
    wrong: [n + 1, n + step, n - 1].map(num),
    n: at(level, 2, 3, 4),
  });
};

/** Tap the numbers in order. */
export const lineUp: Maker = (rng, level) => {
  const start = rng.int(...at<[number, number]>(level, [1, 3], [1, 2], [2, 6]));
  const run = upTo(start + at(level, 3, 4, 5) - 1, start);
  const tile = (n: number) => ({ look: text(n), key: String(n), say: String(n) });
  return {
    type: 'fill',
    key: `lineup:${run}`,
    say: `Put the numbers in order. Start with ${start}.`,
    text: 'Put the numbers in order',
    cheer: `${run.join(', ')}!`,
    slots: run.map(tile),
    tray: rng.shuffle(run).map(tile),
  };
};

export const tenFrame = (min: [number, number, number], max: [number, number, number]): Maker => (rng, level) => {
  const top = at(level, ...max);
  const n = rng.int(at(level, ...min), top);
  return choose(rng, {
    key: `frame:${n}`,
    say: 'How many dots?',
    cheer: n > 10 ? `10 and ${n - 10} make ${n}!` : `${n} dots!`,
    help: n > 10 ? 'A full card is 10. Keep counting from 10.' : n > 5 ? 'The top row is 5. Keep counting.' : "Let's count.",
    scene: [[{ k: 'frame', n }]],
    right: num(n),
    wrong: nearOptions(rng, n, top + 1, 1),
    n: at(level, 2, 3, 4),
  });
};

export const add = (max: [number, number, number]): Maker => (rng, level) => {
  const total = rng.int(2, at(level, ...max));
  const a = rng.int(1, total - 1);
  const b = total - a;
  const id = rng.pick(COUNTABLE);
  return choose(rng, {
    key: `add:${a}:${b}`,
    say: `${counted(a, id)}, and ${b} more. How many altogether?`,
    text: `${a} + ${b} = ?`,
    cheer: `${a} and ${b} make ${total}!`,
    help: "Let's count them all.",
    countAlong: true,
    scene: [[{ k: 'group', id, n: a }, sign('+'), { k: 'group', id, n: b }]],
    right: num(total),
    wrong: nearOptions(rng, total, Math.max(at(level, ...max), 4)),
    n: at(level, 2, 3, 4),
  });
};

export const takeAway: Maker = (rng, level) => {
  const from = rng.int(2, at(level, 4, 6, 10));
  const gone = rng.int(1, from - 1);
  const left = from - gone;
  const id = rng.pick(SNACKS);
  return choose(rng, {
    key: `take:${from}:${gone}`,
    say: `${counted(from, id)}. Pip eats ${gone}. How many are left?`,
    text: `${from} − ${gone} = ?`,
    cheer: `${from} take away ${gone} is ${left}!`,
    help: "Let's count the ones that are left.",
    countAlong: true,
    scene: [[{ k: 'group', id, n: from, gone }]],
    right: num(left),
    wrong: nearOptions(rng, left, from),
    n: at(level, 2, 3, 4),
  });
};

/** How many more to fill the card? */
export const makeTen: Maker = (rng, level) => {
  const n = rng.int(at(level, 7, 5, 1), 9);
  return choose(rng, {
    key: `ten:${n}`,
    say: `Here are ${n}. How many more to make 10?`,
    text: `${n} + ? = 10`,
    cheer: `${n} and ${10 - n} make 10!`,
    help: 'Count the empty spots.',
    scene: [[{ k: 'frame', n }]],
    right: num(10 - n),
    wrong: nearOptions(rng, 10 - n, 9),
    n: at(level, 2, 3, 4),
  });
};

export const tellTime: Maker = (rng, level) => {
  const hour = rng.int(1, 12);
  const say = (h: number) => `${h} o'clock`;
  return choose(rng, {
    key: `clock:${hour}`,
    say: 'What time is it?',
    cheer: `It's ${say(hour)}!`,
    help: 'Look at the short hand.',
    scene: [[{ k: 'clock', hour }]],
    right: textOption(hour, ''),
    wrong: rng.shuffle(upTo(12)).filter((h) => h !== hour && (level === 3 || Math.abs(h - hour) > 1)).map((h) => textOption(h, `That's ${say(h)}.`)),
    n: at(level, 2, 3, 4),
  });
};
