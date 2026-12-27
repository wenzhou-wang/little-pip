import * as L from './letters.ts';
import * as N from './numbers.ts';
import * as G from './play.ts';
import * as R from './reason.ts';
import { tellTale } from './tales.ts';
import * as T from './thinking.ts';
import { pic, text, type Maker } from './make.ts';
import type { Look, Stage, Subject } from './types.ts';

export interface Skill {
  /** Progress is saved under this name, so it never changes. */
  id: string;
  stage: Stage;
  subject: Subject;
  name: string;
  /** For grown-ups: what is being learned. */
  goal: string;
  icon: Look;
  make: Maker;
}

export const SUBJECTS: { id: Subject; name: string }[] = [
  { id: 'letters', name: 'Letters' },
  { id: 'numbers', name: 'Numbers' },
  { id: 'thinking', name: 'Thinking' },
];

export const STAGES: { id: Stage; name: string; ages: string; school: string; learns: string }[] = [
  { id: 1, name: 'Egg', ages: '2–3', school: 'Toddler', learns: 'First words, colors, counting to 3' },
  { id: 2, name: 'Hatchling', ages: '3–4', school: '3-K', learns: 'Letters, counting to 5, patterns, stories' },
  { id: 3, name: 'Chick', ages: '4–5', school: 'Pre-K', learns: 'Letter sounds, counting to 10, sorting' },
  { id: 4, name: 'Flyer', ages: '5–6', school: 'Kindergarten', learns: 'Reading, adding, logic and scale puzzles' },
];

type Row = [id: string, name: string, goal: string, icon: Look, make: Maker];

const PLAN: Record<Stage, Record<Subject, Row[]>> = {
  1: {
    letters: [
      ['animals', 'Animals', 'Knows common animals by name', pic('dog'), L.nameIt(1, ['animal'])],
      ['food', 'Yummy food', 'Knows common foods by name', pic('banana'), L.nameIt(1, ['food'])],
      ['things', 'My things', 'Knows everyday things by name', pic('ball'), L.nameIt(1, ['toy', 'home', 'wear', 'vehicle'])],
      ['says', 'Who says moo?', 'Matches animals and things to their sounds', pic('cow'), L.whoSays],
      ['feelings', 'Feelings', 'Names feelings from faces', pic('happy'), L.feelings],
      ['lines', 'Draw a line', 'Follows a line with a finger, ready for writing', pic('bee'), L.traceLine],
      ['same-letter', 'Same letter', 'Sees when two letters are the same', text('A'), L.sameLetter],
    ],
    numbers: [
      ['feed', 'Feed Pip', 'Gives 1, 2 or 3 things', pic('strawberry'), N.feedPip([2, 3, 4])],
      ['count', 'Count to 3', 'Counts one by one', { k: 'group', id: 'duck', n: 3 }, N.countTap([3, 3, 4])],
      ['group', 'One, two, three', 'Spots how many without counting', { k: 'group', id: 'apple', n: 2 }, N.findGroup([2, 3, 3])],
      ['size', 'Big and small', 'Compares sizes', pic('elephant'), N.bigSmall],
      ['more', 'More', 'Sees which group has more', { k: 'group', id: 'cookie', n: 4 }, N.compare([4, 5, 5], ['more'])],
      ['shapes', 'Shapes', 'Knows circle, square, triangle, star and heart', { k: 'shape', shape: 'star', color: 'yellow' }, N.findShape([3, 4, 5], [2, 3, 3])],
    ],
    thinking: [
      ['colors', 'Colors', 'Knows colors by name', { k: 'balloon', color: 'red' }, T.colors],
      ['same', 'Find the same', 'Matches things that are the same', pic('teddy-bear'), T.findSame(1)],
      ['shadows', 'Shadows', 'Knows things by their outline', { k: 'pic', id: 'duck', dark: true }, T.shadows([2, 2, 3])],
      ['odd', 'Different', 'Finds the one that is different', pic('frog'), T.oddOne('same')],
      ['sort', 'Sort colors', 'Sorts things by color', { k: 'shape', shape: 'circle', color: 'blue' }, T.sortColors],
      ['memory', 'Pairs', 'Remembers where things are', pic('butterfly'), T.memory([2, 2, 3])],
    ],
  },
  2: {
    letters: [
      ['words', 'More words', 'Knows many words by name', pic('giraffe'), L.nameIt(2, [])],
      ['tale', 'Story time', 'Listens to a short story and remembers it', pic('book'), tellTale([2, 3, 3], [0, 0.2, 0.6])],
      ['find', 'Find the letter', 'Knows big letters by name', text('B'), L.findLetter()],
      ['for', 'B is for bear', 'Connects letters and words', pic('bear'), L.letterFor(2, true)],
      ['hunt', 'Letter hunt', 'Spots one letter among many', text('S'), L.letterHunt()],
      ['trace', 'Write letters', 'Writes big letters, straight ones first', pic('crayon'), L.traceUpper(false)],
      ['rhyme', 'Rhymes', 'Hears words that end the same', pic('cat'), L.rhymes(2, [2, 2, 3])],
      ['opposites', 'Opposites', 'Knows words like hot and cold', pic('fire'), L.opposites],
    ],
    numbers: [
      ['count', 'Count to 5', 'Counts one by one', { k: 'group', id: 'ladybug', n: 5 }, N.countTap([4, 5, 6])],
      ['feed', 'Feed Pip', 'Gives up to 5 things', pic('cookie'), N.feedPip([3, 4, 5])],
      ['path', 'Hop along', 'Counts on along a number path', { k: 'dice', n: 2 }, R.hopAlong([5, 7, 10], [2, 2, 2])],
      ['many', 'How many?', 'Counts and finds the number', { k: 'group', id: 'fish', n: 4 }, N.howMany([3, 4, 5])],
      ['quick', 'Quick look', 'Knows how many without counting', { k: 'group', id: 'bee', n: 3 }, R.quickLook([3, 3, 4])],
      ['find', 'Find the number', 'Knows the numbers 1 to 5', text(3), N.findNumber([3, 5, 6])],
      ['trace', 'Write numbers', 'Writes the numbers 1 to 5', pic('pencil'), L.traceNumber(5)],
      ['compare', 'More or fewer', 'Compares groups up to 5', { k: 'group', id: 'star', n: 3 }, N.compare([4, 5, 6], ['more', 'fewer'])],
      ['weigh', 'Heavy and light', 'Reads a scale', { k: 'scale', left: { id: 'elephant', n: 1 }, right: { id: 'bee', n: 1 }, tilt: -1 }, R.weigh],
      ['shapes', 'More shapes', 'Knows ovals, rectangles and diamonds too', { k: 'shape', shape: 'diamond', color: 'green' }, N.findShape([5, 7, 8])],
      ['length', 'Long and short', 'Compares lengths', { k: 'pencil', length: 1, color: 'orange' }, N.longShort],
    ],
    thinking: [
      ['pattern', 'Patterns', 'Continues a two-part pattern', { k: 'shape', shape: 'heart', color: 'red' }, T.pattern([['AB'], ['AB'], ['AB', 'AAB']])],
      ['mirror', 'Mirror', 'Sees when two sides match', pic('butterfly'), R.mirror('small', [2, 4, 6])],
      ['light', 'Stop and go', 'Waits, even when it is hard', { k: 'light', on: 'go' }, G.stopAndGo([0, 0, 0])],
      ['listen', 'Listen and do', 'Does two things in order', pic('ear'), G.listenTo({ steps: 2, tiles: 3, of: 'pictures' }, { steps: 2, tiles: 4, of: 'pictures' }, { steps: 2, tiles: 4, of: 'shapes' })],
      ['sort', 'Sorting', 'Sorts things into groups', pic('basket'), T.sortKinds(false)],
      ['odd', "Doesn't belong", 'Finds the one from another group', pic('shoe'), T.oddOne('kinds')],
      ['together', 'Go together', 'Connects things that belong together', pic('honey'), T.goTogether([2, 3, 4])],
      ['where', 'Where is it?', 'Knows in, on, under and next to', { k: 'place', id: 'cat', base: 'box', where: 'in' }, T.whereIsIt],
      ['shadows', 'Shadows', 'Knows things by their outline', { k: 'pic', id: 'dinosaur', dark: true }, T.shadows([2, 3, 4])],
      ['missing', 'Who left?', 'Remembers what was there', pic('sparkles'), T.whoIsMissing([2, 3, 4])],
      ['memory', 'Pairs', 'Remembers where things are', pic('panda'), T.memory([2, 3, 4])],
    ],
  },
  3: {
    letters: [
      ['case', 'Big and little', 'Matches big and little letters', text('Aa'), L.bigLittle],
      ['sounds', 'First sounds', 'Hears words that start the same', pic('monkey'), L.firstSounds(3)],
      ['tale', 'Story time', 'Remembers a story, and how friends in it feel', pic('book'), tellTale([3, 3, 3], [0.2, 0.5, 0.8])],
      ['for', 'Starts with', 'Finds the first letter of a word', pic('dog'), L.letterFor(3, false)],
      ['hunt', 'Letter hunt', 'Spots big and little letters', text('Gg'), L.letterHunt(true)],
      ['trace', 'Write letters', 'Writes every big letter', pic('crayon'), L.traceUpper(true)],
      ['rhyme', 'Rhymes', 'Hears words that end the same', pic('frog'), L.rhymes(3, [2, 3, 4])],
      ['claps', 'Clap the word', 'Hears the parts in a word', { k: 'claps', n: 2 }, L.clapIt(3)],
      ['order', 'A, B, C…', 'Knows the order of the alphabet', text('ABC'), L.nextLetter],
      ['riddles', 'Riddles', 'Listens and works it out', pic('elephant'), L.riddle([2, 3, 4])],
    ],
    numbers: [
      ['many', 'How many?', 'Counts up to 10', { k: 'group', id: 'bee', n: 6 }, N.howMany([5, 8, 10])],
      ['path', 'Hop along', 'Counts on, and sees where a number lands', { k: 'dice', n: 3 }, (rng, level) => (level === 3 ? R.leapTo([2, 2, 3], false) : R.hopAlong([10, 10, 10], [2, 3, 3]))(rng, level)],
      ['quick', 'Quick look', 'Knows how many without counting, up to 6', { k: 'group', id: 'butterfly', n: 4 }, R.quickLook([4, 5, 6])],
      ['find', 'Find the number', 'Knows the numbers 1 to 10', text(8), N.findNumber([6, 10, 12])],
      ['trace', 'Write numbers', 'Writes the numbers 0 to 9', pic('pencil'), L.traceNumber(9)],
      ['line', 'Line them up', 'Puts numbers in order', text('123'), N.lineUp],
      ['missing', "What's missing?", 'Fills the gap in a number line', text('1_3'), N.missingNumber([6, 8, 10])],
      ['compare', 'More or fewer', 'Compares groups up to 10', { k: 'group', id: 'strawberry', n: 5 }, N.compare([6, 8, 10], ['more', 'fewer'])],
      ['frame', 'Ten card', 'Sees numbers as 5 and some more', { k: 'frame', n: 7 }, N.tenFrame([1, 3, 5], [5, 8, 10])],
      ['add', 'Put together', 'Adds with pictures, up to 5', text('2+1'), N.add([3, 4, 5])],
      ['balance', 'Balance', 'Finds what makes two sides equal', { k: 'scale', left: { id: 'apple', n: 3 }, right: { id: 'apple', n: 3 }, tilt: 0 }, R.makeBalance([4, 5, 6])],
    ],
    thinking: [
      ['pattern', 'Patterns', 'Continues longer patterns', { k: 'shape', shape: 'triangle', color: 'blue' }, T.pattern([['AB', 'AAB'], ['ABC', 'ABB'], ['ABC', 'AABB']])],
      ['mirror', 'Mirror', 'Finishes the other half of a picture', pic('butterfly'), R.mirror('small', [5, 7, 9])],
      ['light', 'Stop and go', 'Waits, and follows a rule that changes', { k: 'light', on: 'stop' }, G.stopAndGo([0, 0.3, 0.6])],
      ['listen', 'Listen and do', 'Does up to 3 things in order', pic('ear'), G.listenTo({ steps: 2, tiles: 4, of: 'shapes' }, { steps: 3, tiles: 4, of: 'pictures' }, { steps: 3, tiles: 6, of: 'shapes' })],
      ['beads', 'Caterpillars', 'Finds every different way', { k: 'beads', row: ['red', 'yellow', 'yellow'] }, G.caterpillars([3, 1], [3, 2], [4, 1])],
      ['sort', 'Sort by idea', 'Sorts by what things do', pic('fish'), T.sortKinds(true)],
      ['odd', "Doesn't belong", 'Finds the one that breaks the rule', pic('owl'), T.oddOne('hard')],
      ['story', 'Tell the story', 'Puts events in order', pic('hatching'), T.story([3, 3, 4])],
      ['size', 'Small to big', 'Puts things in order of size', pic('tree'), T.bySize([3, 4, 5])],
      ['together', 'Go together', 'Connects things that belong together', pic('key'), T.goTogether([3, 4, 4])],
      ['missing', 'Who left?', 'Remembers what was there', pic('sparkles'), T.whoIsMissing([3, 4, 5])],
      ['memory', 'Pairs', 'Remembers where things are', pic('fox'), T.memory([3, 4, 6])],
    ],
  },
  4: {
    letters: [
      ['build', 'Build a word', 'Spells short words by sound', text('cat'), L.buildWord],
      ['read', 'Read it', 'Reads short words alone', pic('open-book'), L.readWord],
      ['sight', 'Quick words', 'Knows common words at a glance', text('the'), L.sightWord],
      ['tale', 'Story time', 'Works out what a story does not say', pic('book'), tellTale([3, 3, 3], [0.4, 0.7, 1])],
      ['gap', 'Missing letter', 'Hears every sound in a word', text('c_t'), L.missingLetter('any')],
      ['last', 'Last letter', 'Hears how a word ends', pic('bus'), L.missingLetter('last')],
      ['trace', 'Write little letters', 'Writes little letters', text('a'), L.traceLower],
      ['rhyme', 'Rhymes', 'Hears words that end the same', pic('moon'), L.rhymes(4, [3, 4, 4])],
      ['claps', 'Clap the word', 'Hears up to 4 parts in a word', { k: 'claps', n: 3 }, L.clapIt(4)],
      ['riddles', 'Riddles', 'Listens and works it out', pic('spider'), L.riddle([3, 4, 4])],
    ],
    numbers: [
      ['add', 'Adding', 'Adds up to 10', text('4+3'), N.add([5, 8, 10])],
      ['take', 'Taking away', 'Takes away, up to 10', text('5−2'), N.takeAway],
      ['path', 'Big hops', 'Adds and takes away on a number path', { k: 'dice', n: 4 }, R.leapTo([3, 4, 5], true)],
      ['ten', 'Make 10', 'Knows the pairs that make 10', { k: 'frame', n: 9 }, N.makeTen],
      ['teens', 'Ten and more', 'Sees 11 to 20 as ten and some more', { k: 'frame', n: 13 }, N.tenFrame([6, 11, 11], [12, 15, 20])],
      ['missing', "What's missing?", 'Fills gaps up to 20', text('9_11'), N.missingNumber([10, 15, 20])],
      ['bigger', 'Bigger number', 'Compares written numbers', text('12'), N.biggerNumber],
      ['skip', 'Big jumps', 'Counts by 2s, 5s and 10s', text('10'), N.skipCount],
      ['clock', 'Tell the time', 'Reads a clock on the hour', { k: 'clock', hour: 3 }, N.tellTime],
      ['sides', 'Sides', 'Counts the sides of shapes', { k: 'shape', shape: 'hexagon', color: 'purple' }, N.shapeSides],
    ],
    thinking: [
      ['matrix', 'Puzzle squares', 'Follows two rules at once', pic('puzzle'), T.matrix],
      ['scale', 'Scale puzzles', 'Works out one thing from two others', { k: 'scale', left: { id: 'lion', n: 1 }, right: { id: 'duck', n: 2 }, tilt: 0 }, R.scalePuzzle],
      ['mirror', 'Mirror', 'Builds the other half of a picture', pic('butterfly'), R.mirror('large', [7, 10, 13])],
      ['light', 'Stop and go', 'Follows a rule and its opposite', { k: 'light', on: 'stop' }, G.stopAndGo([0.3, 0.6, 0.8])],
      ['listen', 'Listen and do', 'Keeps 3 things in mind, and knows "before"', pic('ear'), G.listenTo({ steps: 3, tiles: 6, of: 'pictures' }, { steps: 3, tiles: 6, of: 'shapes' }, { steps: 2, tiles: 6, of: 'shapes', before: true })],
      ['beads', 'Caterpillars', 'Finds every different way, up to 10', { k: 'beads', row: ['blue', 'pink', 'blue', 'pink'] }, G.caterpillars([4, 1], [4, 2], [5, 2])],
      ['pattern', 'Tricky patterns', 'Continues patterns with four parts', { k: 'shape', shape: 'square', color: 'green' }, T.pattern([['ABC', 'AABB'], ['AABB', 'ABBC'], ['ABCD', 'ABAC']])],
      ['odd', "Doesn't belong", 'Finds the one that breaks the rule', pic('guitar'), T.oddOne('hard')],
      ['sort', 'Sort by idea', 'Sorts by what things do', pic('snowflake'), T.sortKinds(true)],
      ['story', 'Tell the story', 'Puts up to 4 events in order', pic('sprout'), T.story([3, 4, 4])],
      ['size', 'In order', 'Puts 4 or 5 sizes in order', pic('house'), T.bySize([4, 5, 5])],
      ['missing', 'Who left?', 'Remembers up to 6 things', pic('sparkles'), T.whoIsMissing([4, 5, 6])],
      ['memory', 'Pairs', 'Remembers where things are', pic('tiger'), T.memory([4, 6, 6])],
    ],
  },
};


export const SKILLS: Skill[] = ([1, 2, 3, 4] as Stage[]).flatMap((stage) =>
  SUBJECTS.flatMap(({ id: subject }) => PLAN[stage][subject].map(([id, name, goal, icon, make]) => ({ id: `${stage}.${subject}.${id}`, stage, subject, name, goal, icon, make }))),
);

export const skillsFor = (stage: Stage, subject?: Subject): Skill[] => SKILLS.filter((s) => s.stage === stage && (!subject || s.subject === subject));

export function skill(id: string): Skill {
  const found = SKILLS.find((s) => s.id === id);
  if (!found) throw new Error(`No skill "${id}"`);
  return found;
}
