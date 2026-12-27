import { describe, expect, it } from 'vitest';
import { answered, dueFor, isDue, levelFor, mixFor, needsPractice, nextQuestion, readyForNext, recordOf, roundLength, roundOf, starsFor, type Records } from '../src/core/progress';
import { makeRng } from '../src/core/rng';
import { skillsFor } from '../src/core/skills';
import type { Stage } from '../src/core/types';

const after = (n: number, firstTry = true, from = recordOf({}, 'x')) => Array.from({ length: n }).reduce<typeof from>((r) => answered(r, firstTry), from);

describe('mastery', () => {
  it('gets harder with right answers and easier with misses', () => {
    expect(levelFor(after(3).mastery)).toBe(1);
    expect(levelFor(after(6).mastery)).toBe(2);
    expect(levelFor(after(12).mastery)).toBe(3);
    expect(levelFor(after(6, false, after(12)).mastery)).toBe(2);
  });

  it('never drops below zero and never passes 100', () => {
    expect(after(5, false).mastery).toBe(0);
    expect(after(200).mastery).toBeLessThanOrEqual(100);
  });

  it('gives a star for finishing, and three for doing well', () => {
    expect(starsFor(recordOf({}, 'x'))).toBe(0);
    expect(starsFor({ ...after(4, false), rounds: 1 })).toBe(1);
    expect(starsFor({ ...after(20), rounds: 4 })).toBe(3);
  });
});

describe('the Play mix', () => {
  it('has the right length, no repeats, and every subject', () => {
    for (const stage of [1, 2, 3, 4] as Stage[]) {
      for (let seed = 0; seed < 50; seed++) {
        const mix = mixFor(stage, {}, makeRng(seed));
        expect(mix).toHaveLength(roundLength(stage));
        expect(new Set(mix.map((s) => s.id)).size).toBe(mix.length);
        expect(new Set(mix.map((s) => s.subject)).size).toBe(3);
        expect(mix.every((s) => s.stage === stage)).toBe(true);
      }
    }
  });
});

describe('old friends come back', () => {
  const known = (seen: number, gap = 1) => ({ mastery: 90, asked: 20, right: 18, rounds: 3, seen, gap });

  it('rests twice as long each time it is remembered', () => {
    let record = known(100);
    expect(isDue(record, 100)).toBe(false);
    const gaps = [];
    for (let day = 101; day < 200; day++) {
      if (!isDue(record, day)) continue;
      record = { ...record, ...answered(record, true, day) } as typeof record;
      gaps.push(record.gap);
    }
    expect(gaps.slice(0, 6)).toEqual([2, 4, 8, 16, 30, 30]);
    // The same day again changes nothing.
    expect(answered(record, true, record.seen).gap).toBe(record.gap);
    expect(answered(record, false, record.seen + 40).gap).toBe(1);
  });

  it('puts one in the mix, also from the stage before', () => {
    const old = skillsFor(1, 'numbers')[1];
    const records: Records = { [old.id]: known(10) };
    expect(dueFor(2, records, 50)).toEqual([old]);
    expect(dueFor(3, records, 50)).toEqual([]);
    for (let seed = 0; seed < 40; seed++) {
      const mix = mixFor(2, records, makeRng(seed), 5, 50);
      expect(mix[0]).toBe(old);
      expect(mix).toHaveLength(5);
      expect(new Set(mix.map((s) => s.subject)).size).toBe(3);
      expect(mix.slice(1).every((s) => s.stage === 2)).toBe(true);
    }
  });

  it('has at most one long game in a mix', () => {
    for (const stage of [1, 2, 3, 4] as Stage[]) {
      const records: Records = Object.fromEntries(skillsFor(stage).map((s) => [s.id, { ...known(1), mastery: 30 }]));
      for (let seed = 0; seed < 200; seed++) expect(mixFor(stage, records, makeRng(seed)).filter((s) => /\.(path|memory|mirror|light|beads)$/.test(s.id)).length).toBeLessThanOrEqual(1);
    }
  });

  it('works with progress saved before there were rests', () => {
    expect(isDue({ mastery: 80, asked: 9, right: 9, rounds: 2 }, 5)).toBe(true);
  });
});

it('keeps rounds of slow games short', () => {
  const of = (id: string) => skillsFor(4).find((s) => s.id === `4.${id}`)!;
  expect(roundOf(of('thinking.memory'))).toHaveLength(2);
  expect(roundOf(of('numbers.add'))).toHaveLength(6);
});

describe('for grown-ups', () => {
  it('knows when a child is ready for the next stage', () => {
    const records: Records = Object.fromEntries(skillsFor(1).map((s) => [s.id, { mastery: 80, asked: 10, right: 9, rounds: 2 }]));
    expect(readyForNext(records, 1)).toBe(true);
    expect(readyForNext(records, 2)).toBe(false);
    expect(readyForNext({}, 1)).toBe(false);
  });

  it('lists the shakiest skills first', () => {
    const [a, b, c] = skillsFor(2);
    const records: Records = { [a.id]: { mastery: 20, asked: 10, right: 6, rounds: 2 }, [b.id]: { mastery: 10, asked: 10, right: 2, rounds: 2 }, [c.id]: { mastery: 90, asked: 10, right: 10, rounds: 2 } };
    expect(needsPractice(records, 2)).toEqual([b, a]);
  });
});

it('avoids the questions just asked', () => {
  const find = skillsFor(2, 'letters').find((s) => s.id.endsWith('find'))!;
  const rng = makeRng(1);
  const recent: string[] = [];
  for (let i = 0; i < 6; i++) {
    const q = nextQuestion(find, {}, rng, recent);
    expect(recent).not.toContain(q.key);
    recent.push(q.key);
  }
});
