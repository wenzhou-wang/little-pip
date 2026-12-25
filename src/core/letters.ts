import { at, BLANK, choose, pic, picOption, text, textOption, type Maker } from './make.ts';
import type { Rng } from './rng.ts';
import { DIGITS, LINES, LOWER, UPPER } from './strokes.ts';
import type { Stage } from './types.ts';
import { alike, aWord, capital, firstSound, known, LONGER_WORDS, OPPOSITES, RHYMES, RIDDLES, SAYS, SHORT_WORDS, SIGHT_WORDS, thatIs, word, type Kind } from './words.ts';

export const ABC = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

/** Letters that look alike, so they only meet once a child is doing well. */
const NEAR = ['BDPR', 'EFLT', 'OQCGD', 'MNWVH', 'VYXKW', 'IJTL', 'SZ', 'UVJ', 'AVH', 'KRX'];
const NEAR_LOWER = ['bdpq', 'nmhur', 'ceoag', 'vwyxk', 'ijtf', 'szx', 'lk'];
/** Letters that can make the same sound. */
const SAME_SOUND = ['CKQS', 'SZ', 'GJ', 'FV', 'IY', 'UW'];

const together = (groups: string[], a: string, b: string) => a !== b && groups.some((g) => g.includes(a) && g.includes(b));

/** Wrong letters for a right one: clearly different when easy, lookalikes when hard. */
function others(rng: Rng, letter: string, pool: string[], hard: boolean): string[] {
  const groups = letter === letter.toUpperCase() ? NEAR : NEAR_LOWER;
  // In this font a big I and a little l are the same bar.
  const rest = pool.filter((x) => x !== letter && !(letter + x).match(/^(Il|lI)$/));
  const near = rest.filter((x) => together(groups, letter, x));
  const far = rest.filter((x) => !together(groups, letter, x));
  return hard ? [...rng.shuffle(near), ...rng.shuffle(far)] : rng.shuffle(far);
}

const take = (rng: Rng, letter: string, pool: string[], hard: boolean, n: number) =>
  others(rng, letter, pool, hard).slice(0, n).map((x) => textOption(x));

/** "Where is the dog?" */
export const nameIt = (stage: Stage, kinds: Kind[], counts: [number, number, number] = [2, 3, 4]): Maker => (rng, level) => {
  // Newer words come up more once the first ones are easy.
  const all = known(stage, ...kinds);
  const fresh = all.filter((w) => w.stage === stage);
  const right = rng.pick(level > 1 && fresh.length > 6 ? fresh : all);
  const pool = all.filter((w) => !alike(w.id, right.id) && (level < 3 || w.kind === right.kind));
  const verb = right.form === 'p' ? 'Where are' : 'Where is';
  return choose(rng, {
    key: `name:${right.id}`,
    say: `${verb} the ${right.word}?`,
    cheer: thatIs(right.id),
    right: picOption(right.id),
    wrong: pool.map((w) => picOption(w.id)),
    n: at(level, ...counts),
  });
};

export const whoSays: Maker = (rng, level) => {
  const [id, noise] = rng.pick(SAYS);
  return choose(rng, {
    key: `says:${id}`,
    say: `Who says, ${noise}?`,
    text: `Who says “${noise}”?`,
    cheer: `The ${word(id).word} says ${noise}!`,
    right: picOption(id),
    wrong: SAYS.filter(([x]) => !alike(x, id)).map(([x, y]) => ({ look: pic(x), say: `The ${word(x).word} says ${y}.` })),
    n: at(level, 2, 3, 4),
  });
};

const NOT_WITH: Record<string, string[]> = { happy: ['silly'], silly: ['happy'] };

export const feelings: Maker = (rng, level) => {
  const faces = known(1, 'feeling').slice(0, at(level, 3, 4, 6));
  const right = rng.pick(faces);
  return choose(rng, {
    key: `feel:${right.id}`,
    say: `Who feels ${right.word}?`,
    cheer: `Yes, a ${right.word} face!`,
    right: { look: pic(right.id), say: '' },
    wrong: faces.filter((f) => f !== right && !NOT_WITH[right.id]?.includes(f.id)).map((f) => ({ look: pic(f.id), say: `That face is ${f.word}.` })),
    n: at(level, 2, 3, 4),
  });
};

export const sameLetter: Maker = (rng, level) => {
  const letter = rng.pick(level === 1 ? [...'ABOXSM'] : ABC);
  return choose(rng, {
    key: `same:${letter}`,
    say: `This is ${letter}. Can you find ${letter}?`,
    text: `Find the same letter.`,
    cheer: `${letter}! You found it.`,
    scene: [[text(letter)]],
    right: textOption(letter),
    wrong: take(rng, letter, ABC, false, 3),
    n: at(level, 2, 3, 3),
  });
};

export const findLetter = (lower = false): Maker => (rng, level) => {
  const pool = lower ? ABC.map((x) => x.toLowerCase()) : ABC;
  const letter = rng.pick(pool);
  const name = letter.toUpperCase();
  return choose(rng, {
    key: `find:${letter}`,
    say: `Find the letter ${name}.`,
    text: 'Listen, and find the letter.',
    cheer: `Yes, ${name}!`,
    right: textOption(letter),
    wrong: take(rng, letter, pool, level === 3, 3),
    n: at(level, 2, 3, 4),
  });
};

/** Tap every B. */
export const letterHunt = (mixed = false): Maker => (rng, level) => {
  const letter = rng.pick(ABC);
  const hits = at(level, 2, 3, 4);
  const size = at(level, 6, 9, 12);
  const forms = mixed ? [letter, letter.toLowerCase()] : [letter];
  const wrong = others(rng, letter, ABC, level === 3).slice(0, 5);
  const cells = Array.from({ length: size }, (_, i) => {
    const base = i < hits ? letter : wrong[i % wrong.length];
    const shown = i < hits ? forms[i % forms.length] : mixed && i % 2 ? base.toLowerCase() : base;
    // A little l next to a big I can't be told apart.
    const safe = shown === 'l' && letter === 'I' ? 'L' : shown === 'I' && letter === 'L' ? 'i' : shown;
    return { look: text(safe === 'l' && letter === 'L' ? 'L' : safe), hit: i < hits, say: `That's ${base}.` };
  });
  return {
    type: 'hunt',
    key: `hunt:${letter}`,
    say: `Find every ${letter}!`,
    cheer: `You found every ${letter}!`,
    target: text(mixed ? `${letter}${letter.toLowerCase()}` : letter),
    cells: rng.shuffle(cells),
  };
};

/** "Bear starts with B. Find B." At the last level the letter isn't said. */
export const letterFor = (stage: Stage, tell: boolean): Maker => (rng, level) => {
  const w = rng.pick(known(stage).filter((x) => firstSound(x.id) && !x.word.includes(' ')));
  const letter = w.word[0].toUpperCase();
  const name = capital(w.word);
  const pool = ABC.filter((x) => !together(SAME_SOUND, letter, x));
  return choose(rng, {
    key: `for:${w.id}`,
    say: tell && level < 3 ? `${name} starts with ${letter}. Find ${letter}!` : `What letter does ${w.word} start with?`,
    text: tell && level < 3 ? `${name} starts with…` : `What does “${w.word}” start with?`,
    cheer: `${letter} is for ${w.word}!`,
    scene: [[pic(w.id)]],
    right: textOption(letter),
    wrong: take(rng, letter, pool, level === 3, 3),
    n: at(level, 2, 3, 4),
  });
};

/** "Which one starts like bear?" */
export const firstSounds = (stage: Stage): Maker => (rng, level) => {
  const pool = known(stage).filter((w) => firstSound(w.id));
  const model = rng.pick(pool.filter((w) => pool.some((x) => x !== w && firstSound(x.id) === firstSound(w.id) && !alike(x.id, w.id))));
  const sound = firstSound(model.id)!;
  const right = rng.pick(pool.filter((w) => w !== model && firstSound(w.id) === sound && !alike(w.id, model.id)));
  // "Ant" and "umbrella" start close enough to argue about.
  const soft = (s: string) => 'aeiou'.includes(s);
  const wrong = pool.filter((w) => firstSound(w.id) !== sound && !(soft(sound) && soft(firstSound(w.id)!)));
  return choose(rng, {
    key: `sound:${model.id}:${right.id}`,
    say: `Which one starts like ${model.word}?`,
    cheer: `${capital(model.word)}, ${right.word}. They start the same!`,
    help: `Listen: ${model.word}.`,
    scene: [[pic(model.id)]],
    right: picOption(right.id),
    wrong: wrong.map((w) => picOption(w.id)),
    n: at(level, 2, 3, 4),
  });
};

export const rhymes = (stage: Stage, counts: [number, number, number]): Maker => (rng, level) => {
  const fits = (id: string) => word(id).stage <= Math.max(stage, 3);
  const group = rng.pick(RHYMES.filter((g) => g.filter(fits).length > 1));
  const [model, right] = rng.sample(group.filter(fits), 2);
  const wrong = RHYMES.filter((g) => g !== group).flat().filter((id) => fits(id) && !alike(id, right) && !alike(id, model));
  return choose(rng, {
    key: `rhyme:${model}:${right}`,
    say: `What rhymes with ${word(model).word}?`,
    cheer: `${capital(word(model).word)}, ${word(right).word}. They rhyme!`,
    help: `Listen: ${word(model).word}, ${word(right).word}.`,
    scene: [[pic(model)]],
    right: picOption(right),
    wrong: wrong.map(picOption),
    n: at(level, ...counts),
  });
};

export const opposites: Maker = (rng, level) => {
  const pair = rng.pick(OPPOSITES);
  const [[id, name], [otherId, otherName]] = rng.shuffle([pair.a, pair.b]);
  const right = { look: pic(id), say: '' };
  const key = `opp:${name}`;
  const cheer = `${capital(name)} and ${otherName} are opposites!`;
  if (level === 1) {
    return choose(rng, { key, say: `Which one is ${name}?`, cheer, help: `We want ${name}.`, right, wrong: [{ look: pic(otherId), say: `That one is ${otherName}.` }], n: 2 });
  }
  return choose(rng, {
    key,
    say: `This is ${otherName}. What is the opposite of ${otherName}?`,
    text: `The opposite of ${otherName} is…`,
    cheer,
    help: `We want ${name}.`,
    scene: [[pic(otherId)]],
    right,
    wrong: pair.other.map(picOption),
    n: level,
  });
};

export const bigLittle: Maker = (rng, level) => {
  const letter = rng.pick(level === 1 ? [...'CKOPSUVWXZ'] : ABC);
  const back = level === 3 && rng.chance(0.5) && !'IL'.includes(letter);
  const shown = back ? letter.toLowerCase() : letter;
  const right = back ? letter : letter.toLowerCase();
  const pool = (back ? ABC : ABC.map((x) => x.toLowerCase())).filter((x) => x.toUpperCase() !== letter && !(shown === 'I' && x === 'l'));
  return choose(rng, {
    key: `case:${shown}`,
    say: `This is ${back ? 'little' : 'big'} ${letter}. Find ${back ? 'big' : 'little'} ${letter}.`,
    text: back ? 'Find the big letter.' : 'Find the little letter.',
    cheer: `Big ${letter} and little ${letter}!`,
    scene: [[text(shown)]],
    right: textOption(right),
    wrong: take(rng, right, pool, level > 1, 3),
    n: at(level, 2, 3, 4),
  });
};

/** A B C ? */
export const nextLetter: Maker = (rng, level) => {
  const start = rng.int(0, at(level, 4, 12, 22));
  const run = ABC.slice(start, start + 4);
  const hole = level === 3 ? rng.int(1, 3) : 3;
  const right = run[hole];
  const pool = ABC.filter((x) => !run.includes(x) && Math.abs(ABC.indexOf(x) - ABC.indexOf(right)) < 8);
  return choose(rng, {
    key: `abc:${start}:${hole}`,
    say: hole === 3 ? `${run.slice(0, 3).join(', ')}. What comes next?` : 'Which letter is missing?',
    text: hole === 3 ? 'What comes next?' : 'Which letter is missing?',
    cheer: `${run.join(', ')}!`,
    scene: [run.map((x, i) => (i === hole ? BLANK : text(x)))],
    right: textOption(right),
    wrong: rng.shuffle(pool).map((x) => textOption(x)),
    n: at(level, 2, 3, 4),
  });
};

/** How many claps are in "butterfly"? */
export const clapIt = (stage: Stage): Maker => (rng, level) => {
  const max = at(level, 2, 3, 4);
  const beats = rng.int(1, max);
  const w = rng.pick(known(stage).filter((x) => x.beats === beats));
  const claps = (n: number) => (n === 1 ? '1 clap' : `${n} claps`);
  return choose(rng, {
    key: `clap:${w.id}`,
    say: `Clap and say ${w.word}. How many claps?`,
    text: `Clap “${w.word}”. How many claps?`,
    cheer: `${capital(w.word)}. ${claps(beats)}!`,
    help: `Say it slowly: ${w.word}.`,
    scene: [[pic(w.id)]],
    right: { look: { k: 'claps', n: beats }, say: '' },
    wrong: [1, 2, 3, 4].filter((n) => n !== beats && n <= Math.max(max, 2)).map((n) => ({ look: { k: 'claps', n }, say: `That's ${claps(n)}.` })),
    n: at(level, 2, 3, 3),
  });
};

export const riddle = (counts: [number, number, number]): Maker => (rng, level) => {
  const [say, right, wrong] = rng.pick(RIDDLES);
  return choose(rng, {
    key: `riddle:${right}`,
    say,
    cheer: `It's ${aWord(right)}!`,
    right: picOption(right),
    wrong: wrong.map(picOption),
    n: at(level, ...counts),
  });
};

/** Hear and see a word, then tap its letters in order. */
export const buildWord: Maker = (rng, level) => {
  const id = rng.pick(level === 3 ? LONGER_WORDS : SHORT_WORDS);
  const letters = [...id];
  // Easy: the first letter is already there.
  const given = level === 1 ? 1 : 0;
  const extras = rng.sample([...'abcdefghmnoprstu'].filter((x) => !letters.includes(x)), at(level, 1, 2, 2));
  const tile = (x: string) => ({ look: text(x), key: x, say: x.toUpperCase() });
  return {
    type: 'fill',
    key: `build:${id}`,
    say: `Let's spell ${id}.`,
    cheer: `${letters.join(', ').toUpperCase()}. ${capital(id)}!`,
    hint: pic(id),
    slots: letters.map((x, i) => ({ ...tile(x), given: i < given })),
    tray: rng.shuffle([...letters.slice(given), ...extras]).map(tile),
  };
};

const shared = (a: string, b: string) => [...a].filter((x, i) => b[i] === x).length;

/** The word is shown, never said, until it has been read. */
export const readWord: Maker = (rng, level) => {
  const pool = level === 3 ? [...SHORT_WORDS, ...LONGER_WORDS] : SHORT_WORDS;
  const id = rng.pick(pool);
  const rest = rng.shuffle(pool.filter((x) => !alike(x, id)));
  // Words that share letters make a child look past the first one.
  const wrong = level === 1 ? rest.filter((x) => x[0] !== id[0]) : rest.sort((a, b) => shared(b, id) - shared(a, id));
  return choose(rng, {
    key: `read:${id}`,
    say: 'Read the word. Which picture is it?',
    cheer: `You read ${id}!`,
    help: 'Look at the first letter.',
    scene: [[text(id)]],
    right: picOption(id),
    wrong: wrong.slice(0, 3).map(picOption),
    n: at(level, 2, 3, 4),
  });
};

export const sightWord: Maker = (rng, level) => {
  const pool = SIGHT_WORDS.slice(0, at(level, 12, 20, SIGHT_WORDS.length));
  const right = rng.pick(pool);
  const rest = rng.shuffle(pool.filter((x) => x !== right));
  const wrong = level === 3 ? rest.sort((a, b) => Number(b[0] === right[0]) - Number(a[0] === right[0])) : rest.filter((x) => x[0] !== right[0]);
  return choose(rng, {
    key: `sight:${right}`,
    say: `Find the word: ${right}.`,
    text: 'Listen, and find the word.',
    cheer: `Yes! ${capital(right)}.`,
    right: textOption(right, ''),
    wrong: wrong.slice(0, 3).map((x) => textOption(x, `That one says ${x}.`)),
    n: at(level, 2, 3, 4),
  });
};

/** _at, c_t, ca_ */
export const missingLetter = (where: 'first' | 'last' | 'any'): Maker => (rng, level) => {
  const id = rng.pick(level === 3 && where === 'any' ? [...SHORT_WORDS, ...LONGER_WORDS] : SHORT_WORDS);
  const hole = where === 'first' ? 0 : where === 'last' ? id.length - 1 : rng.int(0, id.length - 1);
  const right = id[hole];
  const pool = [...'abcdefghkmnoprstuw'].filter((x) => !together(SAME_SOUND, right.toUpperCase(), x.toUpperCase()));
  const vowels = pool.filter((x) => 'aeiou'.includes(x));
  return choose(rng, {
    key: `gap:${id}:${hole}`,
    say: where === 'last' ? `What letter does ${id} end with?` : `${capital(id)}. Which letter is missing?`,
    text: where === 'last' ? `What does it end with?` : 'Which letter is missing?',
    cheer: `${[...id].join(', ').toUpperCase()}. ${capital(id)}!`,
    help: `Listen: ${id}.`,
    scene: [[pic(id)], [...id].map((x, i) => (i === hole ? BLANK : text(x)))],
    right: textOption(right),
    // A missing vowel is only a real question next to other vowels.
    wrong: 'aeiou'.includes(right) && level > 1 ? rng.shuffle(vowels.filter((x) => x !== right)).map((x) => textOption(x)) : take(rng, right, pool, level === 3, 3),
    n: at(level, 2, 3, 3),
  });
};

const TRAVELERS: [string, string, string][] = [
  ['bee', 'flower', 'Help the bee fly to the flower.'],
  ['bunny', 'carrot', 'Help the bunny get to the carrot.'],
  ['car', 'house', 'Help the car drive home.'],
  ['monkey', 'banana', 'Help the monkey get the banana.'],
  ['mouse', 'cheese', 'Help the mouse get to the cheese.'],
  ['rocket', 'moon', 'Help the rocket fly to the moon.'],
];

export const traceLine: Maker = (rng, level) => {
  const line = rng.pick(LINES.filter((l) => l.level <= level && l.level >= level - 1));
  const [from, to, say] = rng.pick(TRAVELERS);
  return { type: 'trace', key: `line:${line.name}`, say, cheer: 'You did it!', strokes: [line.path], from, to };
};

/** Straight letters come before curvy ones. */
const EASY_FIRST = ['LTIHEF', 'LTIHEFVXAOCNMZ', ABC.join('')];

export const traceUpper = (all: boolean): Maker => (rng, level) => {
  const letter = rng.pick([...(all ? ABC.join('') : EASY_FIRST[level - 1])]);
  return { type: 'trace', key: `trace:${letter}`, say: `Let's write ${letter}. Start at the dot.`, text: `Write ${letter}`, cheer: `${letter}! Beautiful.`, strokes: UPPER[letter] };
};

export const traceLower: Maker = (rng, level) => {
  const letter = rng.pick([...at(level, 'lticoxvz', 'lticoxvzadgqupnhmr', 'abcdefghijklmnopqrstuvwxyz')]);
  return { type: 'trace', key: `trace:${letter}`, say: `Let's write little ${letter.toUpperCase()}. Start at the dot.`, text: `Write ${letter}`, cheer: `Little ${letter.toUpperCase()}! Beautiful.`, strokes: LOWER[letter] };
};

export const traceNumber = (max: number): Maker => (rng) => {
  const n = String(rng.int(max > 5 ? 0 : 1, max));
  return { type: 'trace', key: `trace:${n}`, say: `Let's write the number ${n}. Start at the dot.`, text: `Write ${n}`, cheer: `Number ${n}! Beautiful.`, strokes: DIGITS[n] };
};
