import type { Rng } from './rng.ts';
import type { Skill } from './skills.ts';
import type { Stage } from './types.ts';

/** For a grown-up to ask after a round, by the end of a skill's id. No answer is needed, only talk. */
export const ASKS: Record<string, string[]> = {
  'letters.animals': ['Which animal would you like to be? Why?'],
  'letters.food': ['What did you eat today? What color was it?'],
  'letters.things': ['Can you find something round in this room?'],
  'letters.says': ['What sounds can you hear right now?'],
  'letters.feelings': ['When do you feel happy? When do you feel mad?'],
  'letters.lines': ['Can you draw a long line in the air?'],
  'letters.same-letter': ['How can you tell two letters are the same?'],
  'letters.words': ['What was new for you? What do you know about it?'],
  'letters.find': ['Which letter does your name start with?'],
  'letters.for': ['What else starts like your name?'],
  'letters.hunt': ['Can we find that letter on something in this room?'],
  'letters.trace': ['Can you draw that with your finger on my back?'],
  'letters.rhyme': ['What rhymes with cat? Silly words count too!'],
  'letters.opposites': ['What is the opposite of up? How do you know?'],
  'letters.case': ['Which big and little letters look the same?'],
  'letters.sounds': ['What else starts with the same sound?'],
  'letters.claps': ['How many claps are in your name?'],
  'letters.order': ['What comes after C? How did you work it out?'],
  'letters.riddles': ['Can you make a riddle for me?'],
  'letters.build': ['If we change the first letter, what word do we get?'],
  'letters.read': ['What did you do to read that word?'],
  'letters.sight': ['Can we find that word in a book?'],
  'letters.gap': ['How did you know which letter was missing?'],
  'letters.tale': ['What would you do next if you were in the story?', 'Can you tell me the story in your own words?', 'Why do you think they felt that way?'],
  'letters.last': ['What other word ends like that?'],

  'numbers.feed': ['How did you know when to stop giving?', 'If I eat one, how many are left?'],
  'numbers.count': ['Do we get the same number if we start at the other end?', 'How do you make sure you count each one just once?'],
  'numbers.group': ['Can you show me 2 with your fingers? Is there another way?'],
  'numbers.size': ['What is bigger than you? What is smaller?'],
  'numbers.more': ['How can you tell which has more without counting?'],
  'numbers.shapes': ['How is a square different from a triangle?', 'Can you find a circle in this room?'],
  'numbers.many': ['If I spread them out, are there still the same number?', 'How did you count them?'],
  'numbers.quick': ['How did you see it so fast? What did it look like?'],
  'numbers.find': ['Where have you seen that number before?'],
  'numbers.trace': ['Can you show me that many fingers?'],
  'numbers.compare': ['How could we make both sides the same?', 'How many more does this one have?'],
  'numbers.length': ['How can we find out which of our shoes is longer?'],
  'numbers.path': ['Which is closer to 10: 4 or 8? How do you know?', 'What number comes just before 5?'],
  'numbers.weigh': ['Is a big thing always heavier? Can you think of one that is not?'],
  'numbers.balance': ['What if we take one away from each side?', 'Why did it stop tipping?'],
  'numbers.line': ['What comes before 1?'],
  'numbers.missing': ['How did you know which number was missing?'],
  'numbers.frame': ['How many are empty? How did you see it?'],
  'numbers.add': ['Is 2 and 1 the same as 1 and 2? Show me!', 'Can you make 5 in another way?'],
  'numbers.take': ['What if we put them back? How many then?'],
  'numbers.ten': ['How many ways can you make 10 with your fingers?'],
  'numbers.teens': ['Why is it easier to count when one card is full?'],
  'numbers.bigger': ['What is the biggest number you know? What if you add 1?'],
  'numbers.skip': ['What can we count by twos? Shoes? Eyes?'],
  'numbers.clock': ["What do we do at 8 o'clock?"],
  'numbers.sides': ['Can a shape have just 2 straight sides? Try to draw it!'],

  'thinking.colors': ['What else is that color?'],
  'thinking.same': ['What is the same about us two? What is different?'],
  'thinking.shadows': ['How did you know who made the shadow?'],
  'thinking.odd': ['Why does that one not belong?', 'Could another one be the odd one? Why?'],
  'thinking.sort': ['How else could we sort them?'],
  'thinking.memory': ['How did you remember where it was?'],
  'thinking.pattern': ['What would come after that? And then?', 'Can you make a pattern with claps?'],
  'thinking.mirror': ['Is your face the same on both sides?', 'What else has two sides that match?'],
  'thinking.light': ['What helps you wait when it is hard?', 'When do we have to stop and wait?'],
  'thinking.listen': ['Now you tell me two things to do!'],
  'thinking.beads': ['How do you know there are no more?'],
  'thinking.together': ['Why do those two go together?'],
  'thinking.where': ['What is under the table right now?'],
  'thinking.missing': ['How did you remember who was there?'],
  'thinking.story': ['What do you think happens next?'],
  'thinking.size': ['Can you line up our shoes from small to big?'],
  'thinking.matrix': ['How did you know which one fits?'],
  'thinking.scale': ['How did you work that out?', 'What if there were 3 of them?'],
};

export const asksFor = (skill: Skill): string[] => ASKS[skill.id.slice(2)] ?? [];

/** One question about something that was just played. Math and thinking first. */
export function askAbout(steps: Skill[], rng: Rng): string {
  const math = steps.filter((s) => s.subject !== 'letters');
  return rng.pick(asksFor(rng.pick(math.length ? math : steps)));
}

/** Five minutes away from the screen. */
export const IDEAS: Record<Stage, string[]> = {
  1: [
    'Count the stairs out loud as you climb them.',
    'Ask for 2 spoons, then 3 spoons, and set the table together.',
    'Sort the laundry: big socks here, small socks there.',
    'Hide a toy under one of two cups. Swap them slowly. Where is it?',
    'Build a tower. Whose is taller?',
  ],
  2: [
    'Set the table: one plate for each person. Are there enough?',
    'Put 4 spoons in a row, then spread them out. Ask if there are still 4, and enjoy the answer.',
    'Draw a path from 1 to 10 with chalk. Roll a dice and hop.',
    'Fold paper, put a dab of paint inside, press and open. Both sides match!',
    'Hold a toy in each hand. Which is heavier? Close your eyes and try again.',
    'Put 3 toys under a towel, take one out. How many are still under it?',
    'Make a pattern with spoons and forks, and let your child go on.',
    'Play red light, green light on the way home. Then let your child be the one who calls.',
    'Ask for two things in one go: "Put the cup on the table, then bring me a sock."',
    'Stop in the middle of a bedtime story. What will happen next?',
    'Invite a friend over and play a game with turns.',
    'Let your child order their own snack from someone new.',
  ],
  3: [
    'Share 6 crackers between two people. What about three?',
    'Put 5 blocks in two boxes. How many different ways can you find?',
    'Play a board game with dice, and count on: "4… 5, 6".',
    'Make a coat-hanger scale with two bags. What balances?',
    'Guess how many steps to the door, then count them.',
    'Draw half a face. Your child draws the other half.',
  ],
  4: [
    'Build towers with 2 red blocks and 2 blue ones. How many different towers are there?',
    'Draw a small grid. How many ways lead from one corner to the other?',
    'Name four things. Your child says which is odd, and why. Then find another answer.',
    'One of you hides some of 10 coins. How many are hidden?',
    'Ask how many wheels there are on 3 bikes. Then on 3 cars.',
    'Say something wrong on purpose: "All birds are blue." Ask for proof that it is not true.',
  ],
};
