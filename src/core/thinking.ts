import { at, BLANK, choose, pic, picOption, type Maker } from './make.ts';
import type { ColorName, Look, Option, ShapeName, Stage, Where } from './types.ts';
import { alike, aWord, known, PAIRS, STORIES, thatIs, word } from './words.ts';

const COLORS: ColorName[] = ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink', 'brown'];
const COLOR_CLASH: Partial<Record<ColorName, ColorName[]>> = { red: ['orange', 'pink'], orange: ['red', 'yellow', 'brown'], yellow: ['orange'], pink: ['red', 'purple'], purple: ['blue', 'pink'], blue: ['purple'], brown: ['orange'] };
const SHAPES: ShapeName[] = ['circle', 'square', 'triangle', 'star', 'heart'];

export const colors: Maker = (rng, level) => {
  const pool = COLORS.slice(0, at(level, 4, 6, 8));
  const right = rng.pick(pool);
  const kind = rng.pick(['balloon', ...SHAPES]);
  const look = (color: ColorName): Look => (kind === 'balloon' ? { k: 'balloon', color } : { k: 'shape', shape: kind as ShapeName, color });
  return choose(rng, {
    key: `color:${right}`,
    say: `Where is the ${right} ${kind}?`,
    cheer: `Yes, ${right}!`,
    right: { look: look(right), say: '' },
    wrong: pool.filter((c) => c !== right && (level === 3 || !COLOR_CLASH[right]?.includes(c))).map((c) => ({ look: look(c), say: `That one is ${c}.` })),
    n: at(level, 2, 3, 4),
  });
};

export const findSame = (stage: Stage): Maker => (rng, level) => {
  const pool = known(stage);
  const right = rng.pick(pool);
  const wrong = pool.filter((w) => !alike(w.id, right.id) && (level < 3 || w.kind === right.kind));
  return choose(rng, {
    key: `match:${right.id}`,
    say: 'Can you find the same one?',
    cheer: `Yes! Two the same.`,
    scene: [[pic(right.id)]],
    right: picOption(right.id),
    wrong: wrong.map((w) => picOption(w.id)),
    n: at(level, 2, 3, 4),
  });
};

/** Pictures whose outlines tell them apart. */
const OUTLINES =
  'elephant giraffe duck butterfly dinosaur airplane banana star house umbrella key bike car tree fish snail penguin rocket guitar flower bunny apple crab turtle ice-cream train kite octopus scissors cactus'.split(' ');

export const shadows = (counts: [number, number, number]): Maker => (rng, level) => {
  const right = rng.pick(OUTLINES);
  return choose(rng, {
    key: `shadow:${right}`,
    say: 'Who made this shadow?',
    cheer: `It's ${aWord(right)}!`,
    scene: [[{ k: 'pic', id: right, dark: true }]],
    right: picOption(right),
    wrong: OUTLINES.filter((id) => id !== right).map(picOption),
    n: at(level, ...counts),
  });
};

export const memory = (pairs: [number, number, number]): Maker => (rng, level) => {
  const pool = known(2, 'animal', 'food', 'vehicle');
  const picks: string[] = [];
  for (const w of rng.shuffle(pool)) if (picks.length < at(level, ...pairs) && !picks.some((id) => alike(id, w.id))) picks.push(w.id);
  return {
    type: 'memory',
    key: `memory:${picks[0]}`,
    say: 'Find the pairs! Tap two cards.',
    cheer: 'You found every pair!',
    cards: rng.shuffle([...picks, ...picks]).map((id) => ({ id, word: word(id).word })),
  };
};

interface Bin {
  look: Look;
  name: string;
  ids: string[];
}

const kindBin = (icon: string, name: string, ids: string): Bin => ({ look: pic(icon), name, ids: ids.split(' ') });

/** Two baskets that share nothing. */
const KIND_SORTS: [Bin, Bin][] = [
  [kindBin('bear', 'animals', 'dog cat pig lion frog monkey sheep'), kindBin('apple', 'food', 'pizza cheese carrot cake bread strawberry cookie')],
  [kindBin('car', 'things that go', 'bus train boat bike truck airplane rocket'), kindBin('dog', 'animals', 'cow duck horse bunny elephant tiger mouse')],
  [kindBin('hat', 'things we wear', 'shirt socks shoe dress gloves glasses'), kindBin('banana', 'food', 'corn donut grapes tomato lemon cupcake')],
];
const IDEA_SORTS: [Bin, Bin][] = [
  [kindBin('fish', 'animals that live in the sea', 'whale octopus shark dolphin crab'), kindBin('horse', 'animals that live on land', 'lion elephant giraffe monkey kangaroo')],
  [kindBin('fire', 'hot things', 'sun volcano pancakes pie'), kindBin('snowflake', 'cold things', 'snowman ice ice-cream')],
  [kindBin('airplane', 'things that fly', 'bee butterfly helicopter rocket parrot owl'), kindBin('car', 'things that stay on the ground', 'bus cow bike elephant tractor sheep')],
  [kindBin('carrot', 'things we eat', 'apple bread corn cheese pizza banana'), kindBin('drum', 'things that make music', 'guitar violin trumpet bell')],
];

export const sortKinds = (ideas: boolean): Maker => (rng, level) => {
  const bins = rng.shuffle(rng.pick(ideas ? IDEA_SORTS : KIND_SORTS));
  const each = at(level, 2, 3, 3);
  return {
    type: 'sort',
    key: `sort:${bins[0].name}`,
    say: `Let's sort! ${bins[0].name}, and ${bins[1].name}.`,
    text: 'Where does it go?',
    cheer: 'All sorted!',
    bins: bins.map(({ look, name }) => ({ look, name })),
    items: rng.shuffle(bins.flatMap((b, bin) => rng.sample(b.ids, each).map((id) => ({ look: pic(id), say: word(id).word, bin })))),
  };
};

export const sortColors: Maker = (rng, level) => {
  const pool = COLORS.slice(0, 4);
  const [a, b] = rng.sample(pool, 2);
  const make = (color: ColorName, shape: ShapeName | 'balloon'): Look => (shape === 'balloon' ? { k: 'balloon', color } : { k: 'shape', shape, color });
  const items = [a, b].flatMap((color, bin) => rng.sample([...SHAPES, 'balloon'] as const, at(level, 2, 2, 3)).map((shape) => ({ look: make(color, shape), say: color, bin })));
  return {
    type: 'sort',
    key: `colors:${a}:${b}`,
    say: `Let's sort! ${a} here, and ${b} there.`,
    text: 'Where does it go?',
    cheer: 'All sorted!',
    bins: [a, b].map((color) => ({ look: { k: 'shape', shape: 'circle', color }, name: color })),
    items: rng.shuffle(items),
  };
};

/** Three that belong and one that doesn't. */
const GROUPS: { name: string; ids: string; hard: boolean; not: string }[] = [
  { name: 'animals', ids: 'dog cat cow lion bear frog bunny', not: 'pizza car hat ball house', hard: false },
  { name: 'food', ids: 'apple banana pizza cookie cheese carrot', not: 'dog bus shoe drum star', hard: false },
  { name: 'things that go', ids: 'car bus train truck bike airplane', not: 'cat apple bed shirt tree', hard: false },
  { name: 'things we wear', ids: 'hat shirt socks shoe dress gloves', not: 'fish cake boat spoon moon', hard: false },
  { name: 'fruit', ids: 'apple banana strawberry pear pineapple grapes', not: 'bread pizza cookie cheese egg', hard: true },
  { name: 'sea animals', ids: 'fish whale octopus shark dolphin crab', not: 'horse monkey lion sheep bunny', hard: true },
  { name: 'birds', ids: 'duck owl penguin parrot swan flamingo rooster', not: 'cat turtle bear pig frog', hard: true },
  { name: 'bugs', ids: 'bee ant butterfly ladybug caterpillar bug', not: 'cow elephant hen fox seal', hard: true },
  { name: 'things that make music', ids: 'drum guitar violin trumpet', not: 'ladder ball chair bucket lemon', hard: true },
  { name: 'things in the sky', ids: 'sun moon cloud rainbow star', not: 'bed worm carrot shoe crab', hard: true },
];

export const oddOne = (range: 'same' | 'kinds' | 'hard'): Maker => (rng, level) => {
  const n = at(level, 3, 4, 4);
  if (range === 'same' || (range === 'kinds' && level === 1)) {
    const pool = known(1);
    const many = rng.pick(pool);
    const odd = rng.pick(pool.filter((w) => !alike(w.id, many.id)));
    const right: Option = picOption(odd.id);
    const options = rng.shuffle([right, ...Array.from({ length: n - 1 }, () => picOption(many.id))]);
    return { type: 'choose', key: `odd:${odd.id}:${many.id}`, say: 'Which one is different?', cheer: `Yes, the ${odd.word} is different!`, options, answer: options.indexOf(right) };
  }
  const group = rng.pick(GROUPS.filter((g) => (range === 'hard' ? g.hard || level === 1 : !g.hard)));
  const odd = rng.pick(group.not.split(' '));
  return choose(rng, {
    key: `odd:${group.name}:${odd}`,
    say: "Which one doesn't belong?",
    cheer: `Yes! The others are all ${group.name}.`,
    help: `Look for ${group.name}. Which one is not?`,
    right: picOption(odd),
    wrong: rng.sample(group.ids.split(' '), n - 1).map((id) => ({ look: pic(id), say: thatIs(id) })),
    n,
  });
};

/** Units as letters: AB repeats red, blue, red, blue. */
export const pattern = (units: [string[], string[], string[]]): Maker => (rng, level) => {
  const unit = rng.pick(at(level, ...units));
  const kinds = new Set(unit).size;
  const usePics = rng.chance(0.5);
  const ids: string[] = [];
  for (const w of rng.shuffle(known(1, 'animal', 'food', 'vehicle'))) if (ids.length < 4 && !ids.some((id) => alike(id, w.id))) ids.push(w.id);
  const shapes = rng.sample(SHAPES, 4);
  const paint = rng.sample(COLORS.slice(0, 4), 4);
  const looks: Look[] = ids.map((id, i) => (usePics ? pic(id) : { k: 'shape', shape: shapes[i], color: paint[i] }));
  const names = ids.map((id, i) => (usePics ? word(id).word : `${paint[i]} ${shapes[i]}`));
  const part = (i: number) => unit.charCodeAt(i % unit.length) - 65;
  // Few enough to stay big on a phone, and always enough to see the pattern start over.
  const shown = { 2: rng.int(4, 5), 3: rng.int(5, 6), 4: rng.int(6, 7) }[unit.length]!;
  const answer = part(shown);
  const option = (i: number): Option => ({ look: looks[i], say: `That's ${usePics ? aWord(ids[i]) : `a ${names[i]}`}.` });
  const read = Array.from({ length: shown }, (_, i) => names[part(i)]);
  return choose(rng, {
    key: `pattern:${unit}:${names[0]}:${shown}`,
    say: 'What comes next?',
    cheer: `Yes, ${names[answer]}!`,
    help: `Listen: ${read.slice(-Math.min(shown, unit.length + 2)).join(', ')}…`,
    scene: [[...Array.from({ length: shown }, (_, i) => looks[part(i)]), BLANK]],
    right: option(answer),
    wrong: Array.from({ length: kinds }, (_, i) => i).filter((i) => i !== answer).map(option),
    n: kinds,
  });
};

export const goTogether = (counts: [number, number, number]): Maker => (rng, level) => {
  const [a, b, not] = rng.pick(PAIRS);
  return choose(rng, {
    key: `pair:${a}`,
    say: `What goes with the ${word(a).word}?`,
    cheer: `The ${word(a).word} and the ${word(b).word} go together!`,
    scene: [[pic(a)]],
    right: picOption(b),
    wrong: not.map(picOption),
    n: at(level, ...counts),
  });
};

const PLACES: Record<Where, string> = { in: 'in the box', on: 'on the', under: 'under the table', beside: 'next to the' };

export const whereIsIt: Maker = (rng, level) => {
  const id = rng.pick(['cat', 'dog', 'bunny', 'bear', 'mouse', 'duck', 'monkey', 'frog']);
  const base = rng.pick(['box', 'table'] as const);
  const all: Where[] = base === 'box' ? ['in', 'on', 'beside'] : ['under', 'on', 'beside'];
  const where = rng.pick(level === 1 ? all.slice(0, 2) : all);
  const phrase = (w: Where) => (w === 'on' || w === 'beside' ? `${PLACES[w]} ${base}` : PLACES[w]);
  const option = (w: Where): Option => ({ look: { k: 'place', id, base, where: w }, say: `That one is ${phrase(w)}.` });
  return choose(rng, {
    key: `place:${base}:${where}`,
    say: `Which ${word(id).word} is ${phrase(where)}?`,
    cheer: `Yes, ${phrase(where)}!`,
    right: option(where),
    wrong: (level === 1 ? all.slice(0, 2) : all).filter((w) => w !== where).map(option),
    n: at(level, 2, 3, 3),
  });
};

/** Look at a few things, then say which one went away. */
export const whoIsMissing = (sizes: [number, number, number]): Maker => (rng, level) => {
  const pool = known(2, 'animal', 'food', 'toy', 'vehicle');
  const things: string[] = [];
  for (const w of rng.shuffle(pool)) if (things.length < at(level, ...sizes) && !things.some((id) => alike(id, w.id))) things.push(w.id);
  const gone = rng.pick(things);
  return choose(rng, {
    key: `gone:${gone}`,
    say: 'Which one went away?',
    cheer: `Yes, the ${word(gone).word} was hiding!`,
    peek: things.map((id) => pic(id)),
    scene: [things.map((id) => (id === gone ? BLANK : pic(id)))],
    right: picOption(gone),
    // Things still in view are too easy, so the others were never there.
    wrong: pool.filter((w) => !things.some((id) => alike(id, w.id))).map((w) => picOption(w.id)),
    n: at(level, 2, 3, 3),
  });
};

/** Two things change at once: across and down. */
export const matrix: Maker = (rng, level) => {
  const [s1, s2, s3] = rng.sample(SHAPES, 3);
  const [c1, c2, c3] = rng.sample(COLORS.slice(0, 4), 3);
  const cell = (shape: ShapeName, color: ColorName): Look => ({ k: 'shape', shape, color });
  const rows = level === 3 ? [[cell(s1, c1), cell(s2, c1), cell(s3, c1)], [cell(s1, c2), cell(s2, c2), BLANK]] : [[cell(s1, c1), cell(s2, c1)], [cell(s1, c2), BLANK]];
  const last = level === 3 ? s3 : s2;
  const option = (shape: ShapeName, color: ColorName): Option => ({ look: cell(shape, color), say: `That's a ${color} ${shape}.` });
  return choose(rng, {
    key: `matrix:${last}:${c2}:${s1}`,
    say: 'Which one fits in the empty spot?',
    cheer: `Yes, the ${c2} ${last}!`,
    help: 'Look at the shape above, and the color beside it.',
    scene: rows,
    right: option(last, c2),
    wrong: [option(last, c1), option(s1, c2), option(last, c3)],
    n: at(level, 2, 3, 4),
  });
};

export const story = (steps: [number, number, number]): Maker => (rng, level) => {
  const max = at(level, ...steps);
  const { say, steps: all } = rng.pick(STORIES);
  const used = all.slice(0, max);
  const tile = ([id, line]: [string, string]) => ({ look: pic(id), key: id, say: line });
  return { type: 'fill', key: `story:${say}`, say: `${say} What comes first?`, text: say, cheer: 'What a good story!', slots: used.map(tile), tray: rng.shuffle(used).map(tile) };
};

export const bySize = (count: [number, number, number]): Maker => (rng, level) => {
  const n = at(level, ...count);
  const id = rng.pick(['bear', 'star', 'fish', 'elephant', 'tree', 'balloon', 'cupcake', 'dinosaur', 'house', 'snowman']);
  const up = level < 3 || rng.chance(0.5);
  const sizes = Array.from({ length: n }, (_, i) => Number((0.4 + (0.6 * i) / (n - 1)).toFixed(2)));
  const order = up ? sizes : [...sizes].reverse();
  const tile = (size: number) => ({ look: pic(id, size), key: String(size), say: '' });
  return {
    type: 'fill',
    key: `order:${id}:${up}`,
    say: up ? 'Line them up from small to big. Start with the smallest.' : 'Line them up from big to small. Start with the biggest.',
    text: up ? 'Small to big' : 'Big to small',
    cheer: up ? 'Small, bigger, biggest!' : 'Big, smaller, smallest!',
    slots: order.map(tile),
    tray: rng.shuffle(sizes).map(tile),
  };
};

