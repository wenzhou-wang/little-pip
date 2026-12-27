// Short stories with pictures, and a question about each. Names and things change every time.
import { at, choose, pic, type Maker } from './make.ts';
import type { Rng } from './rng.ts';
import type { Look } from './types.ts';
import { alike, aWord, capital, word } from './words.ts';

interface Page {
  say: string;
  looks: Look[];
}
interface Ask {
  say: string;
  right: string;
  wrong: string[];
  cheer: string;
  /** The page that has the answer. */
  clue: number;
  /** Not said in so many words: it has to be worked out. */
  think?: boolean;
}

const FRIENDS = 'dog cat cow pig horse duck frog lion bear monkey mouse bunny sheep elephant'.split(' ');
const THINGS = 'hat ball book shoe kite drum key teddy-bear'.split(' ');
const GIFTS = 'ball book hat kite drum teddy-bear cookie'.split(' ');
const PLACES = 'tree bed box car house boat'.split(' ');
const SNACKS = 'apple banana cookie carrot strawberry pizza'.split(' ');
const RIDES = 'train bus boat airplane bike car'.split(' ');
const SIGHTS = 'rainbow castle mountain snowman lion elephant giraffe'.split(' ');

const Name = (id: string) => capital(word(id).word);
/** Different enough that nobody mixes them up. */
function some(rng: Rng, list: string[], n: number, not: string[] = []): string[] {
  const out: string[] = [];
  for (const id of rng.shuffle(list)) if (out.length < n && ![...out, ...not].some((x) => alike(x, id))) out.push(id);
  return out;
}
const page = (say: string, ...ids: string[]): Page => ({ say, looks: ids.map((id) => pic(id)) });

type Tale = (rng: Rng) => { pages: Page[]; asks: Ask[] };

const lost: Tale = (rng) => {
  const [a, b, c] = some(rng, FRIENDS, 3);
  const [thing, ...things] = some(rng, THINGS, 3);
  const [place, ...places] = some(rng, PLACES, 3);
  return {
    pages: [page(`${Name(a)} lost ${aWord(thing)}.`, a, thing), page(`${Name(b)} found it by the ${word(place).word}.`, b, place), page(`${Name(a)} gave ${Name(b)} a big hug!`, a, b)],
    asks: [
      { say: `Who found the ${word(thing).word}?`, right: b, wrong: [a, c], cheer: `Yes, ${Name(b)} found it!`, clue: 1 },
      { say: `What did ${Name(a)} lose?`, right: thing, wrong: things, cheer: `Yes, ${aWord(thing)}!`, clue: 0 },
      { say: `Where was the ${word(thing).word}?`, right: place, wrong: places, cheer: `Yes, by the ${word(place).word}!`, clue: 1 },
      { say: `How did ${Name(a)} feel when the ${word(thing).word} was gone?`, right: 'sad', wrong: ['happy', 'sleepy'], cheer: 'Yes, sad. It is no fun to lose something.', clue: 0, think: true },
    ],
  };
};

const birthday: Tale = (rng) => {
  const [a, b, c] = some(rng, FRIENDS, 3);
  const [x, y, z] = some(rng, GIFTS, 3);
  return {
    pages: [page(`Today is ${Name(a)}'s birthday.`, a, 'cake'), page(`${Name(b)} brought ${aWord(x)}.`, b, x), page(`${Name(c)} brought ${aWord(y)}.`, c, y)],
    asks: [
      { say: 'Whose birthday is it?', right: a, wrong: [b, c], cheer: `Happy birthday, ${Name(a)}!`, clue: 0 },
      { say: `What did ${Name(b)} bring?`, right: x, wrong: [y, z], cheer: `Yes, ${aWord(x)}!`, clue: 1 },
      { say: `Who brought the ${word(y).word}?`, right: c, wrong: [b, a], cheer: `Yes, ${Name(c)}!`, clue: 2 },
      { say: `How does ${Name(a)} feel today?`, right: 'happy', wrong: ['sad', 'mad'], cheer: 'Yes, happy! Birthdays are fun.', clue: 0, think: true },
    ],
  };
};

const race: Tale = (rng) => {
  const [a, b, c] = some(rng, FRIENDS, 3);
  const [snack, ...snacks] = some(rng, SNACKS, 3);
  return {
    pages: [page(`${Name(a)} and ${Name(b)} had a race.`, a, b), page(`${Name(a)} stopped to eat ${aWord(snack)}.`, a, snack), page(`${Name(b)} went on and on, all the way to the end!`, b, 'star')],
    asks: [
      { say: 'Who stopped to eat?', right: a, wrong: [b, c], cheer: `Yes, ${Name(a)} was hungry!`, clue: 1 },
      { say: `What did ${Name(a)} eat?`, right: snack, wrong: snacks, cheer: `Yes, ${aWord(snack)}!`, clue: 1 },
      { say: 'Who won the race?', right: b, wrong: [a, c], cheer: `Yes, ${Name(b)} never stopped!`, clue: 2, think: true },
    ],
  };
};

const trip: Tale = (rng) => {
  const [a, b, c] = some(rng, FRIENDS.filter((id) => !SIGHTS.includes(id)), 3);
  const [ride, ...rides] = some(rng, RIDES, 3);
  const [x, y, z] = some(rng, SIGHTS, 3, [a]);
  return {
    pages: [page(`${Name(a)} went on a trip by ${word(ride).word}.`, a, ride), page(`First, ${Name(a)} saw ${aWord(x)}.`, x), page(`Then, ${Name(a)} saw ${aWord(y)}.`, y)],
    asks: [
      { say: 'Who went on a trip?', right: a, wrong: [b, c], cheer: `Yes, ${Name(a)}!`, clue: 0 },
      { say: `How did ${Name(a)} travel?`, right: ride, wrong: rides, cheer: `Yes, by ${word(ride).word}!`, clue: 0 },
      { say: `What did ${Name(a)} see first?`, right: x, wrong: [y, z], cheer: `Yes, first ${aWord(x)}!`, clue: 1, think: true },
      { say: `What did ${Name(a)} see last?`, right: y, wrong: [x, z], cheer: `Yes, last ${aWord(y)}!`, clue: 2, think: true },
    ],
  };
};

const sharing: Tale = (rng) => {
  const [a, b, c] = some(rng, FRIENDS, 3);
  const [x, y, z] = some(rng, SNACKS, 3);
  return {
    pages: [page(`${Name(a)} had ${aWord(x)} and ${aWord(y)}.`, a, x, y), page(`${Name(b)} had nothing to eat.`, b), page(`So ${Name(a)} gave ${Name(b)} the ${word(y).word}.`, a, y, b)],
    asks: [
      { say: 'Who had nothing to eat?', right: b, wrong: [a, c], cheer: `Yes, ${Name(b)}!`, clue: 1 },
      { say: `What did ${Name(b)} get?`, right: y, wrong: [x, z], cheer: `Yes, the ${word(y).word}! Sharing is kind.`, clue: 2 },
      { say: `What did ${Name(a)} still have?`, right: x, wrong: [y, z], cheer: `Yes, the ${word(x).word}!`, clue: 0, think: true },
      { say: `How did ${Name(b)} feel at the end?`, right: 'happy', wrong: ['sad', 'mad'], cheer: 'Yes, happy! Sharing is kind.', clue: 2, think: true },
    ],
  };
};

const night: Tale = (rng) => {
  const [a, b, c] = some(rng, FRIENDS, 3);
  const [toy, ...toys] = some(rng, ['ball', 'kite', 'drum', 'bike'], 3);
  return {
    pages: [page(`${Name(a)} played with ${aWord(toy)} all day.`, a, toy), page('The sun went down, and the moon came up.', 'moon'), page(`${Name(a)} was so, so tired.`, a, 'sleepy')],
    asks: [
      { say: 'Who played all day?', right: a, wrong: [b, c], cheer: `Yes, ${Name(a)}!`, clue: 0 },
      { say: `What did ${Name(a)} play with?`, right: toy, wrong: toys, cheer: `Yes, ${aWord(toy)}!`, clue: 0 },
      { say: `Where will ${Name(a)} go now?`, right: 'bed', wrong: ['bus', 'boat'], cheer: `Yes, to bed! Good night, ${Name(a)}.`, clue: 2, think: true },
    ],
  };
};

const TALES = [lost, birthday, race, trip, sharing, night];

/** Listen to a story, then answer. The last level asks for what was not said. */
export const tellTale = (counts: [number, number, number], think: [number, number, number]): Maker => (rng, level) => {
  const { pages, asks } = rng.pick(TALES)(rng);
  const deep = rng.chance(at(level, ...think));
  const ask = rng.pick(asks.filter((a) => !!a.think === deep));
  const option = (id: string) => ({ look: pic(id), say: '' });
  return choose(rng, {
    key: `tale:${pages[0].say}:${ask.say}`,
    say: ask.say,
    cheer: ask.cheer,
    pages,
    clue: ask.clue,
    right: option(ask.right),
    wrong: ask.wrong.map(option),
    n: at(level, ...counts),
  });
};
