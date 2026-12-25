import type { Stage } from './types.ts';

export type Kind = 'animal' | 'food' | 'vehicle' | 'wear' | 'home' | 'toy' | 'nature' | 'body' | 'feeling' | 'other';

export interface Word {
  /** The word, and the name of its picture in src/art. */
  id: string;
  word: string;
  kind: Kind;
  /** The youngest stage that should know it. */
  stage: Stage;
  /** Claps in the word. 0 when people don't agree. */
  beats: number;
  /** 'p' is always plural (socks), 'm' can't be counted (milk). */
  form?: 'p' | 'm';
}

// word | picture in Fluent Emoji, "=" when it has the same name | stage | beats | form
const TABLE: Record<Kind, string> = {
  animal: `
    dog|dog-face|1|1
    cat|cat-face|1|1
    cow|cow-face|1|1
    pig|pig-face|1|1
    horse|horse-face|1|1
    duck|=|1|1
    frog|=|1|1
    lion|=|1|2
    bear|=|1|1
    monkey|monkey-face|1|2
    mouse|mouse-face|1|1
    bunny|rabbit-face|1|2
    bee|honeybee|1|1
    fish|=|1|1
    sheep|ewe|1|1
    chick|front-facing-baby-chick|1|1
    elephant|=|1|3
    butterfly|=|1|3
    tiger|tiger-face|2|2
    panda|=|2|2
    fox|=|2|1
    owl|=|2|1
    whale|spouting-whale|2|1
    turtle|=|2|2
    snake|=|2|1
    giraffe|=|2|2
    zebra|=|2|2
    penguin|=|2|2
    snail|=|2|1
    ladybug|lady-beetle|2|3
    crab|=|2|1
    ant|=|2|1
    goat|=|2|1
    rooster|=|2|2
    unicorn|=|2|3
    dinosaur|sauropod|2|3
    spider|=|2|2
    shark|=|2|1
    koala|=|3|3
    dolphin|=|3|2
    octopus|=|3|3
    hen|chicken|3|1
    crocodile|=|3|3
    hippo|hippopotamus|3|2
    kangaroo|=|3|3
    bat|=|3|1
    hedgehog|=|3|2
    deer|=|3|1
    worm|=|3|1
    seal|=|3|1
    swan|=|3|1
    parrot|=|3|2
    camel|=|3|2
    wolf|=|3|1
    caterpillar|bug|3|4
    squirrel|chipmunk|3|2
    flamingo|=|3|3
    peacock|=|3|2
    rat|=|4|1
    bug|beetle|4|1`,
  food: `
    apple|red-apple|1|2
    banana|=|1|3
    orange|tangerine|1|0
    strawberry|=|1|3
    carrot|=|1|2
    egg|=|1|1
    cheese|cheese-wedge|1|1|m
    pizza|=|1|2
    cookie|=|1|2
    ice cream|soft-ice-cream|1|2
    milk|glass-of-milk|1|1|m
    cake|birthday-cake|1|1
    grapes|=|2|1|p
    watermelon|=|2|4
    lemon|=|2|2
    cherries|=|2|2|p
    corn|ear-of-corn|2|1|m
    broccoli|=|2|3|m
    tomato|=|2|3
    bread|=|2|1|m
    cupcake|=|2|2
    donut|doughnut|2|2
    honey|honey-pot|2|2|m
    pear|=|3|1
    peach|=|3|1
    pineapple|=|3|3
    mushroom|=|3|2
    potato|=|3|3
    pie|=|3|1
    pancakes|=|3|2|p
    sandwich|=|3|2
    nut|chestnut|4|1`,
  vehicle: `
    car|automobile|1|1
    bus|=|1|1
    train|locomotive|1|1
    airplane|=|1|2
    boat|sailboat|1|1
    bike|bicycle|1|1
    truck|delivery-truck|1|1
    rocket|=|2|2
    helicopter|=|2|4
    tractor|=|2|2
    fire truck|fire-engine|2|0
    ship|=|3|1
    scooter|kick-scooter|3|2
    van|minibus|4|1`,
  wear: `
    hat|top-hat|1|1
    shoe|running-shoe|1|1
    socks|=|1|1|p
    shirt|t-shirt|1|1
    dress|=|2|1
    glasses|=|2|2|p
    gloves|=|2|1|p
    coat|=|3|1
    scarf|=|3|1
    boot|hiking-boot|3|1
    cap|billed-cap|3|1
    crown|=|3|1
    ring|=|3|1`,
  toy: `
    ball|soccer-ball|1|1
    balloon|=|1|2
    teddy bear|=|1|3
    kite|=|2|1
    drum|=|2|1
    robot|=|2|2
    yo-yo|=|3|2
    guitar|=|3|2
    violin|=|3|3
    trumpet|=|3|2`,
  home: `
    book|green-book|1|1
    bed|=|1|1
    house|=|1|1
    chair|=|2|1
    door|=|2|1
    key|=|2|1
    clock|alarm-clock|2|1
    umbrella|=|2|3
    spoon|=|2|1
    bell|=|2|1
    present|wrapped-gift|2|2
    crayon|=|2|2
    pencil|=|2|2
    toothbrush|=|2|2
    bathtub|=|2|2
    soap|=|2|1|m
    box|package|2|1
    scissors|=|3|2|p
    phone|telephone|3|1
    bucket|=|3|2
    broom|=|3|1
    tent|=|3|1
    backpack|=|3|2
    light bulb|=|3|2
    magnet|=|3|2
    lock|locked|3|1
    hammer|=|3|2
    camera|=|3|0
    basket|=|3|2
    ladder|=|3|2
    window|=|3|2
    yarn|=|3|1|m
    bag|handbag|3|1
    cup|teacup-without-handle|3|1
    pen|=|4|1
    map|world-map|4|1
    pot|pot-of-food|4|1
    pin|pushpin|4|1
    jar|=|4|1
    gem|gem-stone|4|1
    log|wood|4|1`,
  nature: `
    sun|=|1|1
    moon|crescent-moon|1|1
    star|=|1|1
    tree|deciduous-tree|1|1
    flower|blossom|1|2
    snowman|=|1|2
    cloud|=|2|1
    rainbow|=|2|2
    snowflake|=|2|2
    bone|=|2|1
    rain|cloud-with-rain|3|1|m
    fire|=|3|0|m
    ice|=|3|1|m
    rose|=|3|1
    leaf|maple-leaf|3|1
    cactus|=|3|2
    mountain|snow-capped-mountain|3|2
    volcano|=|3|3
    nest|nest-with-eggs|3|1
    web|spider-web|3|1
    shell|spiral-shell|3|1
    rock|=|3|1
    feather|=|3|2`,
  body: `
    nose|=|3|1
    ear|=|3|1
    eye|=|3|1
    hand|raised-hand|3|1
    foot|=|3|1
    tooth|=|3|1
    leg|=|4|1`,
  feeling: `
    happy|grinning-face|1|2
    sad|crying-face|1|1
    sleepy|sleeping-face|1|2
    mad|pouting-face|1|1
    surprised|astonished-face|1|2
    silly|zany-face|1|2`,
  // Pictures for stories, opposites and stickers. Never asked for by name.
  other: `
    hatching|hatching-chick|4|0
    sprout|seedling|4|0
    plant|potted-plant|4|0
    baby|=|4|0
    child|=|4|0
    grandparent|older-person|4|0
    sunrise|sunrise-over-mountains|4|0
    sunset|=|4|0
    night|night-with-stars|4|0
    new moon|=|4|0
    half moon|first-quarter-moon|4|0
    full moon|=|4|0
    wheat|sheaf-of-rice|4|0
    empty nest|=|4|0
    open book|=|4|0
    closed book|=|4|0
    unlocked|=|4|0
    shushing|shushing-face|4|0
    megaphone|=|4|0
    trophy|=|4|0
    t-rex|=|4|0
    planet|ringed-planet|4|0
    sparkles|=|4|0
    dragon|=|4|0
    castle|=|4|0
    ferris wheel|=|4|0
    puzzle|puzzle-piece|4|0`,
};

/** Picture name in Fluent Emoji for each word. Only the art script needs it. */
export const ART: Record<string, string> = {};

export const WORDS: Word[] = [];
for (const [kind, rows] of Object.entries(TABLE)) {
  for (const row of rows.trim().split('\n')) {
    const [word, art, stage, beats, form] = row.trim().split('|');
    const id = word.replaceAll(' ', '-');
    ART[id] = art === '=' ? id : art;
    WORDS.push({ id, word, kind: kind as Kind, stage: Number(stage) as Stage, beats: Number(beats), form: form as Word['form'] });
  }
}

const byId = new Map(WORDS.map((w) => [w.id, w]));

export function word(id: string): Word {
  const found = byId.get(id);
  if (!found) throw new Error(`No picture for "${id}"`);
  return found;
}

/** Words a child at this stage should know. */
export const known = (stage: Stage, ...kinds: Kind[]): Word[] =>
  WORDS.filter((w) => w.stage <= stage && w.kind !== 'other' && (kinds.length ? kinds.includes(w.kind) : w.kind !== 'feeling' && w.kind !== 'body'));

const vowel = (text: string) => /^[aeiou]/.test(text) && !text.startsWith('uni');

/** "a dog", "an apple", "milk", "socks" */
export const aWord = (id: string): string => {
  const w = word(id);
  return w.form ? w.word : `${vowel(w.word) ? 'an' : 'a'} ${w.word}`;
};

/** "That's a dog." */
export const thatIs = (id: string): string => word(id).kind === 'feeling' ? `That face is ${word(id).word}.` : (word(id).form === 'p' ? `Those are ${word(id).word}.` : `That's ${aWord(id)}.`);

const PLURALS: Record<string, string> = { mouse: 'mice', sheep: 'sheep', fish: 'fish', bus: 'buses', fox: 'foxes', leaf: 'leaves', bunny: 'bunnies' };

/** "1 duck", "3 ducks" */
export function counted(n: number, id: string): string {
  const { word: one } = word(id);
  if (n === 1) return `1 ${one}`;
  return `${n} ${PLURALS[one] ?? (/[^aeiou]y$/.test(one) ? one.replace(/y$/, 'ies') : `${one}s`)}`;
}

export const plural = (id: string): string => counted(2, id).slice(2);
export const capital = (text: string): string => text[0].toUpperCase() + text.slice(1);

/** Pictures a small child could fairly mix up, or that both fit the same question. */
const LOOKALIKES = [
  'van bus', 'rat mouse', 'hen rooster chick', 'ship boat', 'bug ladybug ant', 'cap hat', 'crocodile dinosaur t-rex', 'worm snake caterpillar',
  'bag backpack basket', 'cupcake cake', 'boot shoe', 'coat shirt', 'whale dolphin shark fish seal', 'orange peach tomato', 'pie cookie pancakes',
  'dog wolf', 'nest egg', 'tree leaf log', 'rain cloud', 'sheep goat', 'truck fire-truck car van', 'cherries strawberry', 'rock shell', 'sun star',
  'bike scooter', 'guitar violin', 'pen pencil crayon', 'flower rose', 'volcano mountain', 'ice snowflake', 'pot cup', 'bread sandwich', 'lemon pear',
  'koala bear teddy-bear panda', 'cat tiger lion', 'swan duck chick', 'horse unicorn zebra', 'fire sun', 'flamingo parrot peacock swan',
].map((group) => group.split(' '));

export const alike = (a: string, b: string): boolean => a === b || LOOKALIKES.some((group) => group.includes(a) && group.includes(b));

/** Words that end with the same sound. */
export const RHYMES: string[][] = [
  ['cat', 'hat', 'bat', 'rat'],
  ['bee', 'tree', 'key'],
  ['star', 'car', 'jar', 'guitar'],
  ['dog', 'frog', 'log'],
  ['fox', 'box'],
  ['moon', 'spoon', 'balloon'],
  ['cake', 'snake'],
  ['goat', 'boat', 'coat'],
  ['bear', 'pear', 'chair'],
  ['house', 'mouse'],
  ['clock', 'lock', 'rock'],
  ['bell', 'shell'],
  ['hen', 'pen'],
  ['duck', 'truck'],
  ['snail', 'whale'],
  ['train', 'rain', 'airplane'],
  ['nose', 'rose'],
  ['ear', 'deer'],
  ['eye', 'pie'],
  ['bone', 'phone'],
  ['cap', 'map'],
];

/** Words whose first sound isn't the plain sound of their first letter. */
const TRICKY = new Set(
  'airplane eye ear owl orange ice-cream ice unicorn gem giraffe cheese cherries chair chick sheep shark ship shirt shoe shell phone truck tree train tractor dress drum tooth trumpet'.split(' '),
);

/** The sound a word starts with, or null when it would only confuse. */
export function firstSound(id: string): string | null {
  if (TRICKY.has(id)) return null;
  const letter = word(id).word[0];
  return letter === 'c' ? 'k' : letter;
}

export const SAYS: [string, string][] = [
  ['cow', 'moo'],
  ['dog', 'woof woof'],
  ['cat', 'meow'],
  ['pig', 'oink oink'],
  ['duck', 'quack quack'],
  ['sheep', 'baa'],
  ['lion', 'roar'],
  ['bee', 'buzz'],
  ['frog', 'ribbit'],
  ['horse', 'neigh'],
  ['mouse', 'squeak'],
  ['chick', 'cheep cheep'],
  ['train', 'choo choo'],
  ['car', 'beep beep'],
];

export interface Opposite {
  a: [picture: string, word: string];
  b: [picture: string, word: string];
  /** Pictures that nobody would call either word. */
  other: string[];
}

export const OPPOSITES: Opposite[] = [
  { a: ['fire', 'hot'], b: ['ice', 'cold'], other: ['book', 'cat'] },
  { a: ['sun', 'day'], b: ['night', 'night'], other: ['apple', 'shoe'] },
  { a: ['happy', 'happy'], b: ['sad', 'sad'], other: ['sleepy', 'surprised'] },
  { a: ['rocket', 'fast'], b: ['snail', 'slow'], other: ['tree', 'spoon'] },
  { a: ['nest', 'full'], b: ['empty-nest', 'empty'], other: ['key', 'star'] },
  { a: ['open-book', 'open'], b: ['closed-book', 'closed'], other: ['ball', 'banana'] },
  { a: ['megaphone', 'loud'], b: ['shushing', 'quiet'], other: ['chair', 'apple'] },
  { a: ['rock', 'hard'], b: ['feather', 'soft'], other: ['sun', 'rainbow'] },
  { a: ['elephant', 'big'], b: ['ant', 'small'], other: ['sleepy', 'mad'] },
  { a: ['giraffe', 'tall'], b: ['mouse', 'short'], other: ['cloud', 'moon'] },
  { a: ['grandparent', 'old'], b: ['baby', 'young'], other: ['key', 'hat'] },
];

/** [this, goes with that, and clearly not with these] */
export const PAIRS: [string, string, string[]][] = [
  ['bee', 'honey', ['shoe', 'key', 'bed']],
  ['dog', 'bone', ['spoon', 'umbrella', 'flower']],
  ['bunny', 'carrot', ['key', 'socks', 'drum']],
  ['monkey', 'banana', ['clock', 'boot', 'pencil']],
  ['lock', 'key', ['carrot', 'cloud', 'cat']],
  ['socks', 'shoe', ['apple', 'bus', 'star']],
  ['spider', 'web', ['cup', 'crayon', 'boat']],
  ['rain', 'umbrella', ['cake', 'chair', 'drum']],
  ['mouse', 'cheese', ['hat', 'car', 'bell']],
  ['tooth', 'toothbrush', ['ball', 'leaf', 'kite']],
  ['cow', 'milk', ['glasses', 'rocket', 'broom']],
  ['caterpillar', 'butterfly', ['truck', 'spoon', 'bed']],
  ['bathtub', 'soap', ['pizza', 'tree', 'guitar']],
  ['squirrel', 'nut', ['phone', 'bike', 'coat']],
  ['hen', 'egg', ['scissors', 'crown', 'train']],
  ['eye', 'glasses', ['donut', 'fish', 'tent']],
  ['hand', 'gloves', ['corn', 'boat', 'clock']],
  ['foot', 'socks', ['pear', 'airplane', 'book']],
  ['snowman', 'scarf', ['banana', 'bee', 'ladder']],
  ['tree', 'leaf', ['cupcake', 'robot', 'shirt']],
];

/** [what Pip says, the answer, others to choose from] */
export const RIDDLES: [string, string, string[]][] = [
  ['I have a long trunk. I am big and gray. Who am I?', 'elephant', ['mouse', 'lion', 'duck']],
  ['I hop. I have long ears. Who am I?', 'bunny', ['fish', 'cow', 'snake']],
  ['I have a very long neck. Who am I?', 'giraffe', ['pig', 'penguin', 'crab']],
  ['I am yellow. Monkeys love me. What am I?', 'banana', ['apple', 'carrot', 'grapes']],
  ['I am black and white, and I waddle on the ice. Who am I?', 'penguin', ['lion', 'chick', 'monkey']],
  ['I carry my house on my back, and I am very slow. Who am I?', 'snail', ['horse', 'owl', 'bee']],
  ['I have eight legs, and I make a web. Who am I?', 'spider', ['dog', 'butterfly', 'fish']],
  ['You put me on your head. What am I?', 'hat', ['shoe', 'spoon', 'gloves']],
  ['I keep you dry in the rain. What am I?', 'umbrella', ['cake', 'pencil', 'ball']],
  ['I fly to the moon. What am I?', 'rocket', ['bus', 'boat', 'bike']],
  ['I am cold and sweet. You lick me. What am I?', 'ice-cream', ['carrot', 'bread', 'egg']],
  ['I come out at night, and I say hoo, hoo. Who am I?', 'owl', ['cow', 'fish', 'monkey']],
  ['You sleep in me. What am I?', 'bed', ['cup', 'car', 'hat']],
  ['I make honey. Who am I?', 'bee', ['frog', 'cat', 'turtle']],
  ['I have a hard shell. I walk slowly, and I can swim. Who am I?', 'turtle', ['bunny', 'lion', 'butterfly']],
  ['I am round and orange, and I grow on a tree. What am I?', 'orange', ['banana', 'grapes', 'corn']],
  ['I wake you up in the morning. Ring, ring! What am I?', 'clock', ['spoon', 'cloud', 'crayon']],
  ['I have a mane, and I roar. Who am I?', 'lion', ['sheep', 'penguin', 'mouse']],
];

/** Pictures in the order they happen. */
export const STORIES: { say: string; steps: [string, string][] }[] = [
  { say: 'How does a chick grow?', steps: [['egg', 'First, an egg.'], ['hatching', 'Then it hatches!'], ['chick', 'Now it is a chick.'], ['hen', 'And then a hen!']] },
  { say: 'How does a tree grow?', steps: [['sprout', 'First, a tiny sprout.'], ['plant', 'Then a little plant.'], ['tree', 'And then a big tree!']] },
  { say: 'How do people grow?', steps: [['baby', 'First, a baby.'], ['child', 'Then a child.'], ['grandparent', 'And then a grandparent!']] },
  { say: 'What happens in a day?', steps: [['sunrise', 'The sun comes up.'], ['sun', 'It is daytime.'], ['sunset', 'The sun goes down.'], ['night', 'Good night!']] },
  { say: 'How does the moon grow?', steps: [['new-moon', 'It is all dark.'], ['half-moon', 'Now half the moon.'], ['full-moon', 'A big full moon!']] },
  { say: 'How do we make a sandwich?', steps: [['wheat', 'First, wheat grows.'], ['bread', 'We bake it into bread.'], ['sandwich', 'And make a sandwich!']] },
  { say: 'How do we get a log house?', steps: [['tree', 'First, a tree.'], ['log', 'Then logs.'], ['house', 'And then a house!']] },
];

/** Short words to spell and read, easiest first. */
export const SHORT_WORDS = 'cat dog pig sun hat bed bus box cup fox hen bat map pen web van log nut pot bag cap bug rat leg pin'.split(' ');
export const LONGER_WORDS = 'frog drum nest crab tent milk ship fish duck ring lock bell star tree moon'.split(' ');

export const SIGHT_WORDS = 'the and is it you we me my to go see can like he she up look play said was for not this come here'.split(' ');

/** Little things that look good in a crowd. */
export const COUNTABLE = 'duck apple star fish ball bee frog strawberry car butterfly ladybug cookie flower balloon cupcake carrot chick'.split(' ');
export const SNACKS = 'strawberry apple cookie banana carrot cupcake donut lemon'.split(' ');

export const STICKERS =
  'unicorn rocket rainbow dinosaur butterfly robot crown ice-cream dragon castle t-rex planet trophy fire-truck teddy-bear panda octopus guitar balloon donut helicopter flamingo parrot whale fox penguin cupcake volcano peacock train koala shark sparkles ferris-wheel star'.split(' ');
