import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { makeRng } from '../src/core/rng';
import { SKILLS } from '../src/core/skills';
import type { Level, Look, Question } from '../src/core/types';
import { alike, firstSound, PAIRS, RHYMES, RIDDLES, STICKERS, WORDS, word } from '../src/core/words';

const id = (look: Look) => JSON.stringify(look);

function looksIn(q: Question): Look[] {
  switch (q.type) {
    case 'choose':
      return [...q.options.map((o) => o.look), ...(q.scene ?? []).flat(), ...(q.peek ?? [])];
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
