# Little Pip

**Play: https://wenzhou-wang.github.io/little-pip/**

Picture-first learning games for ages 2 to 6 (TypeScript, Preact, Vite). A chick called Pip reads every question out loud, so a child who can't read yet can play alone. Works on phones and tablets, and offline after the first visit. Everything stays on the device: no account, no server.

    npm install
    npm run dev -- --host   # open the "Network" URL on a phone on the same Wi-Fi
    npm test
    npm run build           # static site in dist/

- `src/core/skills.ts` - every skill, by stage and subject. Start here to add or change one
- `src/core/letters.ts`, `numbers.ts`, `thinking.ts` - the question makers behind the skills
- `src/core/reason.ts` - number path, scales, quick look and mirror
- `src/core/tales.ts` - short stories, and a question about each
- `src/core/play.ts` - listen and do, stop and go, caterpillars
- `src/core/ask.ts` - questions for a grown-up to ask after a round, and ideas away from the screen
- `src/core/words.ts` - words, pictures, rhymes, riddles, opposites
- `src/core/strokes.ts` - finger paths for tracing
- `src/core/progress.ts` - mastery, stars, difficulty, and what the big Play button picks
- `src/ui/games.tsx` - the twelve kinds of game: choose, count, hunt, fill, sort, memory, trace, path, mirror, listen, light, beads
- `src/theme.css` - colors and font, for both looks (crisp and candy)

## Stages

| Stage | Ages | School |
| --- | --- | --- |
| Egg | 2–3 | Toddler |
| Hatchling | 3–4 | 3-K |
| Chick | 4–5 | Pre-K |
| Flyer | 5–6 | Kindergarten |

Each skill has three levels. Right answers on the first try raise its mastery (0 to 100), misses lower it a little, and mastery picks the level: under 40 easy, under 70 medium, then hard. Two stars at 65, three at 88.

A skill with two stars rests, then comes back in the big Play button's mix: after 1 day, then 2, 4, 8, 16 and 30 as long as it is remembered. That includes skills from the stage before.

## Pictures

From Microsoft's [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT). To add one, name it in `src/core/words.ts`, then:

    npm i --no-save @iconify-json/fluent-emoji && npm run art
