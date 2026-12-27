// Games about listening, waiting, and finding every answer.
import { at, pic, type Maker } from './make.ts';
import type { ColorName, Look, ShapeName } from './types.ts';
import { alike, known, SNACKS } from './words.ts';

const COLORS: ColorName[] = ['red', 'blue', 'yellow', 'green'];
const SHAPES: ShapeName[] = ['circle', 'square', 'triangle', 'star', 'heart'];

type Plan = { steps: number; tiles: number; of: 'pictures' | 'shapes'; before?: boolean };

/** "Tap the dog, then the ball." Several things to do, in order. */
export const listenTo = (...plans: [Plan, Plan, Plan]): Maker => (rng, level) => {
  const { steps, tiles, of, before } = at(level, ...plans);
  const cells: { look: Look; name: string }[] = [];
  if (of === 'shapes') {
    const all = COLORS.flatMap((color) => SHAPES.map((shape) => ({ look: { k: 'shape', shape, color } as Look, name: `${color} ${shape}` })));
    cells.push(...rng.sample(all, tiles));
  } else {
    for (const w of rng.shuffle(known(1))) if (cells.length < tiles && !w.form && !cells.some((c) => alike(w.id, (c.look as { id: string }).id))) cells.push({ look: pic(w.id), name: w.word });
  }
  const order = rng.sample(cells.map((_, i) => i), steps);
  const names = order.map((i) => `the ${cells[i].name}`);
  const say = before ? `Before you tap ${names[1]}, tap ${names[0]}.` : `Tap ${names.join(', then ')}.`;
  return { type: 'listen', key: `listen:${before ? 'b' : ''}${names}`, say, text: 'Listen, then tap in order', cheer: 'You listened so well!', cells: cells.map(({ look, name }) => ({ look, say: name })), order };
};

/** Red light, green light: walking is easy, stopping takes practice. */
export const stopAndGo = (opposite: [number, number, number]): Maker => (rng, level) => {
  const turned = rng.chance(at(level, ...opposite));
  const go = Array.from({ length: at(level, 3, 4, 5) }, () => rng.int(2, 4));
  const stop = go.slice(1).map(() => rng.int(...at<[number, number]>(level, [1600, 2400], [2000, 3200], [1500, 4500])));
  return {
    type: 'light',
    key: `light:${turned}:${go}`,
    say: turned ? 'Opposite day! Red means go. Green means stop!' : 'Green means go. Red means stop! Tap the shoe to walk.',
    text: turned ? 'Opposite day! Red is go, green is stop' : 'Green is go, red is stop',
    cheer: 'You know how to wait!',
    go,
    stop,
    opposite: turned,
    aloud: level === 1,
    prize: rng.pick(SNACKS),
  };
};

const ways = (n: number, k: number): number => (k === 0 ? 1 : (n * ways(n - 1, k - 1)) / k);

/** All the different caterpillars: how do you know there are no more? The head tells front from back, so a turned one is not new. */
export const caterpillars = (...plans: [[number, number], [number, number], [number, number]]): Maker => (rng, level) => {
  const [size, some] = at(level, ...plans);
  const [color, other] = rng.sample<ColorName>(['red', 'blue', 'yellow', 'green', 'purple', 'pink'], 2);
  const total = ways(size, some);
  const spots = `${some} ${color} ${some === 1 ? 'circle' : 'circles'}`;
  return {
    type: 'beads',
    key: `beads:${size}:${some}:${color}:${other}`,
    say: `Each caterpillar gets ${spots}. Can you make ${total} different ones?`,
    text: `Make ${total} different caterpillars with ${spots}`,
    cheer: `You found all ${total}!`,
    size,
    some,
    total,
    color,
    other,
  };
};
