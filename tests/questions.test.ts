import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { makeRng } from '../src/core/rng';
import { SKILLS } from '../src/core/skills';
import type { Level, Look, Question } from '../src/core/types';
import { asksFor } from '../src/core/ask';
import { alike, firstSound, PAIRS, RHYMES, RIDDLES, STICKERS, WORDS, word } from '../src/core/words';

const id = (look: Look) => JSON.stringify(look);

function looksIn(q: Question): Look[] {
  switch (q.type) {
    case 'choose':
      return [...q.options.map((o) => o.look), ...(q.scene ?? []).flat(), ...(q.peek ?? []), ...(q.after ?? []).flat(), ...(q.pages ?? []).flatMap((p) => p.looks)].flatMap((l) => (l.k === 'scale' ? [l, { k: 'pic', id: l.left.id } as Look, { k: 'pic', id: l.right.id } as Look] : [l]));
    case 'hunt':
      return [q.target, ...q.cells.map((c) => c.look)];
    case 'fill':
      return [...q.slots, ...q.tray].map((s) => s.look);
    case 'sort':
      return [...q.bins, ...q.items].map((s) => s.look);
    case 'memory':
      return q.cards.map((c) => ({ k: 'pic', id: c.id }));
    case 'count':
      return [{ k: 'pic', id: q.id }];
    case 'path':
      return q.prize ? [{ k: 'pic', id: q.prize }] : [];
    case 'light':
      return [{ k: 'pic', id: q.prize }];
    case 'listen':
      return q.cells.map((c) => c.look);
    case 'beads':
    case 'mirror':
    case 'trace':
      return [];
  }
}

function check(q: Question) {
  expect(q.say.trim()).not.toBe('');
  expect(q.cheer.trim()).not.toBe('');
  expect(`${q.say} ${q.text ?? ''} ${q.cheer}`).not.toMatch(/undefined|NaN|null|\ba (?!one)[aeio]\w+/);
  for (const look of looksIn(q)) if ('id' in look) expect(() => word(look.id)).not.toThrow();

  if (q.type === 'choose') {
    expect(q.options.length).toBeGreaterThanOrEqual(2);
    expect(q.options.length).toBeLessThanOrEqual(4);
    expect(q.options[q.answer]).toBeDefined();
    const right = id(q.options[q.answer].look);
    // Only one option is right, and it looks like no other.
    expect(q.options.filter((o) => id(o.look) === right)).toHaveLength(1);
    if (q.key.startsWith('odd:') && q.say.includes('different')) return;
    expect(new Set(q.options.map((o) => id(o.look))).size).toBe(q.options.length);
  }
  if (q.type === 'hunt') {
    const hits = new Set(q.cells.filter((c) => c.hit).map((c) => id(c.look)));
    expect(hits.size).toBeGreaterThan(0);
    expect(q.cells.filter((c) => !c.hit).some((c) => hits.has(id(c.look)))).toBe(false);
  }
  if (q.type === 'fill') {
    const wanted = q.slots.filter((s) => !s.given).map((s) => s.key);
    const tray = q.tray.map((t) => t.key);
    for (const key of wanted) {
      expect(tray).toContain(key);
      tray.splice(tray.indexOf(key), 1);
    }
  }
  if (q.type === 'sort') for (const bin of [0, 1]) expect(q.items.some((i) => i.bin === bin)).toBe(true);
  if (q.type === 'count') expect(q.total).toBeGreaterThanOrEqual(q.need);
  if (q.type === 'path') {
    const end = q.start + q.rolls.reduce((a, b) => a + b, 0);
    expect(q.rolls.every((r) => r !== 0 && Math.abs(r) <= 6)).toBe(true);
    if (q.leap) {
      expect(q.rolls).toHaveLength(1);
      expect(q.start).toBeGreaterThanOrEqual(1);
      expect(end).toBeGreaterThanOrEqual(1);
      expect(end).toBeLessThanOrEqual(q.size);
    } else expect(end).toBe(q.size);
  }
  if (q.type === 'listen') {
    expect(new Set(q.order).size).toBe(q.order.length);
    expect(new Set(q.cells.map((c) => id(c.look))).size).toBe(q.cells.length);
    // Each thing to tap is named, and nothing else is.
    for (const [i, c] of q.cells.entries()) expect(new RegExp(`the ${c.say}[,.]`).test(q.say), q.say).toBe(q.order.includes(i));
    const said = q.order.map((i) => q.say.search(new RegExp(`the ${q.cells[i].say}[,.]`)));
    if (q.say.startsWith('Before')) said.reverse();
    expect([...said].sort((a, b) => a - b)).toEqual(said);
  }
  if (q.type === 'light') {
    expect(q.stop).toHaveLength(q.go.length - 1);
    expect(Math.min(...q.stop)).toBeGreaterThan(1200);
  }
  if (q.type === 'beads') {
    let count = 0;
    for (let bits = 0; bits < 2 ** q.size; bits++) if (bits.toString(2).replaceAll('0', '').length === q.some) count++;
    expect(q.total).toBe(count);
    expect(q.color).not.toBe(q.other);
  }
  if (q.type === 'choose' && q.pages) {
    expect(q.pages[q.clue!]).toBeDefined();
    for (const p of q.pages) expect(p.say).not.toMatch(/undefined|\ba (?!one)[aeio]\w+/);
  }
  if (q.type === 'mirror') {
    expect(new Set(q.half.map((row) => row.length)).size).toBe(1);
    expect(q.missing.length).toBeGreaterThan(0);
    for (const spot of q.missing) {
      const [y, x] = spot.split(',').map(Number);
      expect(q.half[y][x]).not.toBeNull();
    }
  }
  if (q.type === 'trace') expect(q.strokes.length).toBeGreaterThan(0);
}

describe('every skill makes fair questions', () => {
  for (const skill of SKILLS) {
    it(skill.id, () => {
      for (const level of [1, 2, 3] as Level[]) {
        const keys = new Set<string>();
        for (let seed = 0; seed < 300; seed++) {
          const q = skill.make(makeRng(seed * 7919 + level), level);
          check(q);
          keys.add(q.key);
        }
        // A round never has to repeat itself.
        expect(keys.size).toBeGreaterThanOrEqual(2);
      }
    });
  }
});

describe('words', () => {
  it('has a picture for every word and sticker', () => {
    for (const w of WORDS) expect(existsSync(`src/art/${w.id}.svg`), w.id).toBe(true);
    for (const s of STICKERS) expect(() => word(s)).not.toThrow();
  });

  it('uses each skill id once', () => {
    expect(new Set(SKILLS.map((s) => s.id)).size).toBe(SKILLS.length);
  });

  it('only pairs, rhymes and riddles that have pictures', () => {
    for (const w of [...PAIRS.flat(2), ...RHYMES.flat(), ...RIDDLES.flatMap(([, a, b]) => [a, ...b])]) expect(() => word(w), w).not.toThrow();
    expect(new Set(RHYMES.flat()).size).toBe(RHYMES.flat().length);
  });

  it('has something to talk about for every skill', () => {
    for (const s of SKILLS) expect(asksFor(s).length, s.id).toBeGreaterThan(0);
  });

  it('puts the scale the right way up', () => {
    const picture = (look: Look) => (look as { id: string }).id;
    const make = (name: string, seed: number) => SKILLS.find((s) => s.id === name)!.make(makeRng(seed), ((seed % 3) + 1) as Level) as Extract<Question, { type: 'choose' }>;
    const down = (look: Look) => {
      if (look.k !== 'scale' || !look.tilt) throw new Error('not tipped');
      return look.tilt < 0 ? [look.left, look.right] : [look.right, look.left];
    };
    for (let seed = 0; seed < 400; seed++) {
      const weigh = make('2.numbers.weigh', seed);
      const [heavy, light] = down(weigh.scene![0][0]);
      expect(picture(weigh.options[weigh.answer].look)).toBe(weigh.say.includes('heavier') ? heavy.id : light.id);

      const balance = make('3.numbers.balance', seed);
      const [full, less] = down(balance.scene![0][0]);
      const answer = balance.options[balance.answer].look;
      expect(less.n + (answer.k === 'group' ? answer.n : Number((answer as { text: string }).text))).toBe(full.n);

      const puzzle = make('4.thinking.scale', seed);
      const [first, second] = puzzle.scene!.map(([l]) => l) as Extract<Look, { k: 'scale' }>[];
      if (puzzle.key.startsWith('trade:')) {
        const text = (puzzle.options[puzzle.answer].look as { text: string }).text;
        expect(Number(text)).toBe(first.right.n * second.left.n);
      } else {
        const pairs = [first, second].map((l) => down(l).map((load) => load.id));
        const heaviest = pairs.map(([h]) => h).find((id) => !pairs.some(([, l]) => l === id));
        const lightest = pairs.map(([, l]) => l).find((id) => !pairs.some(([h]) => h === id));
        expect(picture(puzzle.options[puzzle.answer].look)).toBe(puzzle.say.includes('heaviest') ? heaviest : lightest);
      }
    }
  });

  it('never offers a second right answer', () => {
    const run = (name: string, test: (q: Extract<Question, { type: 'choose' }>) => void) => {
      for (const skill of SKILLS.filter((s) => s.id.endsWith(name)))
        for (let seed = 0; seed < 400; seed++) test(skill.make(makeRng(seed), ((seed % 3) + 1) as Level) as Extract<Question, { type: 'choose' }>);
    };
    const picture = (look: Look) => (look as { id: string }).id;
    run('letters.sounds', (q) => {
      const sound = firstSound(picture(q.scene![0][0]));
      expect(q.options.filter((o) => firstSound(picture(o.look)) === sound)).toHaveLength(1);
    });
    run('letters.rhyme', (q) => {
      const group = RHYMES.find((g) => g.includes(picture(q.scene![0][0])))!;
      expect(q.options.filter((o) => group.includes(picture(o.look)))).toHaveLength(1);
    });
    run('letters.words', (q) => {
      const right = picture(q.options[q.answer].look);
      expect(q.options.filter((o) => alike(picture(o.look), right))).toHaveLength(1);
    });
  });
});
