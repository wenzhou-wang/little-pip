// Games where a child works something out: a number path, a scale, a quick look and a mirror.
import { at, choose, pic, textOption, type Maker } from './make.ts';
import type { ColorName, Load, Look, Option } from './types.ts';
import { aWord, capital, COUNTABLE, counted, plural, SNACKS, word } from './words.ts';

const upTo = (max: number, min = 1) => Array.from({ length: max - min + 1 }, (_, i) => min + i);
const num = (n: number): Option => textOption(n, `That's ${n}.`);
const cards = (id: string) => (n: number): Option => ({ look: { k: 'group', id, n }, say: `That's ${counted(n, id)}.` });

/** Roll, and hop along one square at a time while Pip says each number. */
export const hopAlong = (sizes: [number, number, number], die: [number, number, number]): Maker => (rng, level) => {
  const size = at(level, ...sizes);
  const prize = rng.pick(SNACKS);
  const rolls: number[] = [];
  for (let left = size; left > 0; left -= rolls.at(-1)!) rolls.push(Math.min(left, rng.int(1, at(level, ...die))));
  return {
    type: 'path',
    key: `path:${size}:${rolls}`,
    say: `I see ${aWord(prize)}! Roll the dice, and help me hop.`,
    text: `Help Pip hop to the ${word(prize).word}`,
    cheer: `Yum! We hopped all the way to ${size}!`,
    size,
    start: 0,
    rolls,
    leap: false,
    prize,
  };
};

/** Where will Pip land? Adding and taking away, before there are any signs for it. */
export const leapTo = (die: [number, number, number], back: boolean): Maker => (rng, level) => {
  const size = 10;
  const n = rng.int(level === 1 ? 1 : 2, at(level, ...die));
  const down = back && level > 1 && rng.chance(0.5);
  const start = down ? rng.int(n + 1, size) : rng.int(1, size - n);
  const end = down ? start - n : start + n;
  const hops = n === 1 ? '1 hop' : `${n} hops`;
  return {
    type: 'path',
    key: `leap:${start}:${end}`,
    say: `I'm on ${start}. I go ${hops} ${down ? 'back' : 'forward'}. Where do I land?`,
    text: `${capital(hops)} ${down ? 'back' : 'forward'}. Where does Pip land?`,
    cheer: down ? `${start} take away ${n} is ${end}!` : `${start} and ${n} more is ${end}!`,
    size,
    start,
    rolls: [end - start],
    leap: true,
  };
};

/** Things that weigh about the same stand together, light ones first. */
const WEIGHTS = ['bee butterfly ladybug snail', 'apple banana orange lemon', 'cat bunny duck hen', 'pig sheep goat lion', 'elephant cow horse car'].map((row) => row.split(' '));

/** The heavy side goes down. */
export const weigh: Maker = (rng, level) => {
  const low = rng.int(0, at(level, 1, 3, 4));
  const high = at(level, rng.int(low + 3, 4), rng.int(low + 1, Math.min(4, low + 2)), low);
  // On the last level both could be the heavy one, so only the scale can tell.
  const light = rng.pick(WEIGHTS[low]);
  const heavy = rng.pick(WEIGHTS[high].filter((id) => id !== light));
  const want = level === 3 && rng.chance(0.5) ? 'lighter' : 'heavier';
  const [right, wrong] = want === 'heavier' ? [heavy, light] : [light, heavy];
  const flip = rng.chance(0.5);
  const load = (id: string): Load => ({ id, n: 1 });
  return choose(rng, {
    key: `weigh:${want}:${heavy}:${light}`,
    say: `Which one is ${want}?`,
    cheer: `Yes! The ${word(right).word} is ${want} than the ${word(wrong).word}.`,
    help: want === 'heavier' ? 'The heavy one goes down.' : 'The light one goes up.',
    scene: [[{ k: 'scale', left: load(flip ? light : heavy), right: load(flip ? heavy : light), tilt: flip ? 1 : -1 }]],
    right: { look: pic(right), say: '' },
    wrong: [{ look: pic(wrong), say: '' }],
    n: 2,
  });
};

/** 5 is the same as 3 and something: an equation without the signs. */
export const makeBalance = (max: [number, number, number]): Maker => (rng, level) => {
  const id = rng.pick(SNACKS);
  const total = rng.int(3, at(level, ...max));
  const more = rng.int(1, Math.min(total - 1, at(level, 2, 3, 4)));
  const have = total - more;
  const flip = rng.chance(0.5);
  const scale = (load: Load, tilt: -1 | 0 | 1): Look[][] => {
    const full = { id, n: total };
    return [[flip ? { k: 'scale', left: load, right: full, tilt: -tilt as -1 | 0 | 1 } : { k: 'scale', left: full, right: load, tilt }]];
  };
  const option = level === 1 ? cards(id) : num;
  return choose(rng, {
    key: `balance:${id}:${total}:${more}`,
    say: 'Make both sides the same. How many more do we need?',
    text: 'How many more to make it balance?',
    cheer: `${have} and ${more} is the same as ${total}!`,
    help: `This side has ${total}. That side has only ${have}.`,
    scene: scale({ id, n: have, more: true }, -1),
    after: scale({ id, n: total }, 0),
    right: option(more),
    wrong: upTo(5).filter((n) => n !== more).sort((a, b) => Math.abs(a - more) - Math.abs(b - more)).slice(0, 3).map(option),
    n: at(level, 2, 3, 4),
  });
};

/** One bear weighs as much as two ducks, so two bears weigh as much as… */
const trade: Maker = (rng, level) => {
  const big = rng.pick(WEIGHTS[3]);
  const small = rng.pick(WEIGHTS[rng.int(1, 2)]);
  const each = rng.int(2, at(level, 2, 3, 3));
  const bigs = level === 3 && each === 2 ? rng.int(2, 3) : 2;
  const total = each * bigs;
  const scale = (n: number, right: Load): Look[] => [{ k: 'scale', left: { id: big, n }, right, tilt: 0 }];
  return choose(rng, {
    key: `trade:${big}:${small}:${each}:${bigs}`,
    say: `1 ${word(big).word} is as heavy as ${counted(each, small)}. How many ${plural(small)} for ${counted(bigs, big)}?`,
    text: `How many ${plural(small)} for ${counted(bigs, big)}?`,
    cheer: `${counted(bigs, big)}, ${counted(total, small)}!`,
    help: `Each ${word(big).word} needs ${each}.`,
    scene: [scale(1, { id: small, n: each }), scale(bigs, { id: small, n: 0, more: true })],
    after: [scale(1, { id: small, n: each }), scale(bigs, { id: small, n: total })],
    right: num(total),
    wrong: [...new Set([each, total - 1, total + 1, bigs])].filter((n) => n !== total).map(num),
    n: at(level, 2, 3, 4),
  });
};

/** A is heavier than B, and B than C. Nobody weighs A against C. */
const heaviest: Maker = (rng, level) => {
  const [a, b, c] = rng.sample(WEIGHTS[rng.int(2, 3)], 3);
  const want = level === 3 && rng.chance(0.5) ? 'lightest' : 'heaviest';
  const right = want === 'heaviest' ? a : c;
  const pair = (heavy: string, light: string): Look[] => {
    const flip = rng.chance(0.5);
    const load = (id: string): Load => ({ id, n: 1 });
    return [{ k: 'scale', left: load(flip ? light : heavy), right: load(flip ? heavy : light), tilt: flip ? 1 : -1 }];
  };
  return choose(rng, {
    key: `heaviest:${want}:${a}:${b}:${c}`,
    say: `Look at both scales. Who is the ${want}?`,
    text: `Who is the ${want}?`,
    cheer: `Yes, the ${word(right).word}! ${capital(word(a).word)}, then ${word(b).word}, then ${word(c).word}.`,
    help: want === 'heaviest' ? 'The heavy one goes down.' : 'The light one goes up.',
    scene: rng.shuffle([pair(a, b), pair(b, c)]),
    right: { look: pic(right), say: '' },
    wrong: [a, b, c].filter((id) => id !== right).map((id) => ({ look: pic(id), say: `Not the ${word(id).word}.` })),
    n: 3,
  });
};

export const scalePuzzle: Maker = (rng, level) => (rng.chance(0.5) ? trade : heaviest)(rng, level);

/** Seen for a moment, then hidden: knowing how many without counting. */
export const quickLook = (max: [number, number, number]): Maker => (rng, level) => {
  const id = rng.pick(COUNTABLE);
  const top = at(level, ...max);
  const n = rng.int(1, top);
  const option = level === 1 ? cards(id) : num;
  return choose(rng, {
    key: `quick:${id}:${n}`,
    say: `How many ${plural(id)} did you see?`,
    cheer: `${counted(n, id)}!`,
    help: 'Look again!',
    peek: [{ k: 'group', id, n }],
    peekMs: at(level, 2400, 2000, 1700),
    peekSay: 'Quick look!',
    right: option(n),
    wrong: rng.shuffle(upTo(Math.max(top, 4)).filter((x) => x !== n)).sort((a, b) => Math.abs(a - n) - Math.abs(b - n)).slice(0, 3).map(option),
    n: at(level, 2, 3, 4),
  });
};

const PAINTS: Record<string, ColorName> = { r: 'red', o: 'orange', y: 'yellow', g: 'green', b: 'blue', p: 'purple', k: 'pink', n: 'brown' };

/** Left halves. The mirror stands at the right end of each row. */
const SMALL: [name: string, rows: string][] = [
  ['a heart', 'rr. rrr rrr .rr ..r'],
  ['a butterfly', 'pp. pkn .pn pkn pp.'],
  ['a tree', '..g .gg ggg ..n ..n'],
  ['a house', '..r .rr rrr .yb .yn'],
  ['a flower', '.kk kky .kk ..g .gg'],
  ['a smile', '.yy yby yyy yrr .yy'],
  ['a rocket', '..r .bb .by .bb r.o'],
  ['a crown', 'y.y yyy yry yyy'],
];
const LARGE: [name: string, rows: string][] = [
  ['a big heart', '.rr. rrrr rkrr .rrr ..rr ...r'],
  ['a butterfly', 'pp.. pkpn ppkn .ppn pkpn pp..'],
  ['a robot', '...r .bbb .byb .bbb b.rr ..b.'],
  ['a frog', '.gg. gbgg gggg grrr .ggg'],
  ['a castle', 'r..r b.bb bbbb bybb bbbn bbbn'],
  ['a rocket', '...r ..rr ..by ..bb .rbb r..o'],
  ['a flower', '..kk .kky .kky ..kk g..g .ggg'],
  ['a ladybug', '..bb .rrb rbrb rrrb .rrb'],
];

/** Finish the other half. `holes`: how many squares are missing. */
export const mirror = (size: 'small' | 'large', holes: [number, number, number]): Maker => (rng, level) => {
  const [name, art] = rng.pick(size === 'small' ? SMALL : LARGE);
  const half = art.split(' ').map((row) => [...row].map((c) => PAINTS[c] ?? null));
  const filled = half.flatMap((row, y) => row.flatMap((c, x) => (c ? [`${y},${x}`] : [])));
  const missing = rng.sample(filled, at(level, ...holes));
  return {
    type: 'mirror',
    key: `mirror:${name}:${size}`,
    say: 'Look in the mirror! Make both sides the same.',
    text: 'Make both sides the same',
    cheer: `It's ${name}!`,
    half,
    missing,
  };
};
