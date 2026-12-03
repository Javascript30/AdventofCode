# Advent of Code 2026

My Advent of Code 2026 solutions, in JavaScript.

One folder per day: `01`, `02`, `03`, and so on. Each folder has one file,
`index.mjs`, with that day's solution. I solve a new puzzle each day in
December, and this README grows with it — it summarises what I did each day
and explains the tricky bits of code in plain words.

Puzzles: https://adventofcode.com/2026

## Progress

| Day | Solved | What I did |
| --- | --- | --- |
| 1 | Dec 1, 2026 | Counted how often each number appears, then multiplied the 3 most common numbers together, and the 3 least common numbers together. |
| 2 | Dec 2, 2026 | Moved a robot around a circle of 6 colours, following the colours in order (Part 1), then again taking the furthest colour first each time (Part 2). |
| 3 | In progress | Tackling it now — this README will be updated when it's done. |

## How to run

Each day needs its own puzzle input, in a file called `input.txt` next to
that day's `index.mjs` — for example `01/input.txt`.

That input is personal to my Advent of Code account, so it is **not** in
this repo. The `.gitignore` file ignores all `*.txt` files, so it never
gets committed by accident. To run a day, download your own input from
adventofcode.com and save it as `input.txt` in that day's folder, then run:

```bash
node 01/index.mjs
node 02/index.mjs
```

## Day 1 — counting numbers

### What the puzzle asked, in plain words

I was given a long list of numbers. I had to count how many times each
number shows up.

- **Part 1:** take the 3 numbers that show up the most, and multiply them
  together.
- **Part 2:** take the 3 numbers that show up the least, and multiply them
  together.

### How the code does it — `01/index.mjs`

**1. Read the list and turn it into numbers.**

```js
const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');
const mappedInput = input.trim().split(/\s+/).map(Number);
```

- `readFileSync` reads the `input.txt` file sitting next to this script,
  as text.
- `.trim()` cuts off blank space at the start and end.
- `.split(/\s+/)` chops the text into pieces wherever there is a space
  or a new line. `/\s+/` just means "one or more bits of blank space".
- `.map(Number)` turns each piece of text, like `"42"`, into a real
  number, like `42`, so I can do maths on it.

**2. Count how many times each number appears — like a tally chart.**

```js
const counts = {};
for (const n of mappedInput) {
  counts[n] = (counts[n] || 0) + 1;
}
```

`counts` is an empty tally chart to start with. I go through the numbers
one by one. For each number, I look up its tally so far. If it has never
appeared, the tally is missing, so `(counts[n] || 0)` treats it as `0`.
Then I add `1`. So the first time I see `7`, its tally becomes `1`. The
next time, it becomes `2`. And so on.

**3. Pick the 3 most common numbers.**

```js
const topThree = Object.entries(counts)
  .sort(([, a], [, b]) => b - a)
  .slice(0, 3)
  .map(([num]) => Number(num));
```

This is the trickiest chunk, so here it is piece by piece:

- `Object.entries(counts)` turns the tally chart into a list of pairs,
  like `[["7", 5], ["3", 2]]` — each pair is a number and how many times
  it appeared. The numbers come out as text here, which matters in the
  last step.
- `.sort(([, a], [, b]) => b - a)` sorts that list by the tally, biggest
  first. The `[, a]` bit is a shortcut: it ignores the first item in each
  pair (the number) and only keeps the second item (the tally), calling
  it `a` for one pair and `b` for the other. `b - a` means "put the bigger
  tally first". If I wrote `a - b` instead, it would be smallest first —
  which is exactly what Part 2 does.
- `.slice(0, 3)` keeps only the first 3 items in the sorted list — the
  top 3.
- `.map(([num]) => Number(num))` takes just the number out of each pair,
  and turns it back from text into a real number with `Number(...)`.

**4. Multiply those 3 numbers together.**

```js
const productt3 = topThree.reduce((acc, n) => acc * n, 1);
```

`.reduce` walks through the list carrying a running total, called `acc`
(short for "accumulator"). It starts at `1`, then multiplies the running
total by each number in turn: `1 × first × second × third`. Starting at
`1` matters — multiplying by `1` changes nothing, while starting at `0`
would make the whole answer `0`.

**5. Part 2 is the same idea, flipped.**

The bottom-three code repeats steps 3 and 4, but sorts smallest first
(`a - b` instead of `b - a`), so it picks the 3 numbers that show up the
least, then multiplies them together.

## Day 2 — the colour circle

### What the puzzle asked, in plain words

There are 6 colours in a circle, in this order:

```
r → o → y → g → b → v → back to r
```

My input is a long string of colour letters, like `roygbv...`. Think of a
robot that starts on red (`r`) and moves forward around the circle, one
colour at a time, to reach the next colour in the string.

- **Part 1:** follow the colours in the order they are given, and add up
  all the steps the robot takes.
- **Part 2:** use the same colours, but in a different order — every time,
  go to the colour that is still left and is furthest ahead of where the
  robot is now. Add up all the steps for that route.

### How the code does it — `02/index.mjs`

**1. The circle, written as positions.**

```js
const colors = ['r', 'o', 'y', 'g', 'b', 'v'];
const pos = { r: 0, o: 1, y: 2, g: 3, b: 4, v: 5 };
```

Each colour gets a seat number around the circle: red is seat `0`, orange
is seat `1`, and so on up to violet at seat `5`. After seat `5`, the circle
wraps back to seat `0`.

**2. How far forward is one colour from another?**

```js
function dist(current, target) {
  return (pos[target] - pos[current] + 6) % 6 || 6;
}
```

This is the cleverest line in the repo, so slowly:

- `pos[target] - pos[current]` is how many seats forward the target is.
  From red (`0`) to green (`3`) that is `3`. But from green (`3`) to red
  (`0`) it is `-3`, which is not a real step count — the robot only moves
  forward, so it has to go all the way around.
- `+ 6` fixes the negative: `-3 + 6 = 3`, which is the right answer —
  green to red going forward is 3 steps (`g → b → v → r`).
- `% 6` means "divide by 6 and keep the remainder". It keeps the answer
  between `0` and `5`, so going past violet wraps back to red instead of
  landing on a seat that does not exist.
- `|| 6` handles the one case left: when the target is the same colour as
  where the robot already is, the maths gives `0`. But the robot still has
  to make a full lap around the circle to come back to the same colour, so
  the distance is `6`, not `0`. `|| 6` means "if the answer is `0`, use
  `6` instead".

So `dist` always gives a number from `1` to `6`: how many steps forward,
around the circle, to the next colour.

**3. Part 1 — follow the string in order.**

```js
function part1(program) {
  let current = 'r';
  let total = 0;
  for (const ch of program) {
    total += dist(current, ch);
    current = ch;
  }
  return total;
}
```

The robot starts on red, and the total starts at `0`. I go through the
input string one letter at a time. For each letter, I add the distance
from where the robot is to that colour, then I move the robot there
(`current = ch`). When the string runs out, the total is the answer.

**4. Part 2 — always take the furthest colour left.**

```js
const count = { r: 0, o: 0, y: 0, g: 0, b: 0, v: 0 };
for (const ch of program) {
  count[ch]++;
}
```

First I count how many of each colour are in the string, using the same
tally-chart idea as Day 1. Then:

```js
while (remaining > 0) {
  let bestColor = null;
  let bestDist = -1;
  for (const c of colors) {
    if (count[c] === 0) continue;
    const d = dist(current, c);
    if (d > bestDist) {
      bestDist = d;
      bestColor = c;
    }
  }
  total += bestDist;
  count[bestColor]--;
  current = bestColor;
  remaining--;
}
```

In plain words, this is a loop that keeps going until every colour has
been used up (`remaining` counts down to `0`):

- Look at all 6 colours. Skip any colour that has run out (`count[c] === 0`).
- For each colour still left, work out how far ahead it is from where the
  robot is, using `dist`.
- Remember the furthest one so far (`bestColor` and `bestDist`). Starting
  `bestDist` at `-1` just means "nothing has beaten this yet", since a
  real distance is always at least `1`.
- Once I have the furthest colour, add its distance to the total, use one
  of that colour up (`count[bestColor]--`), move the robot there, and
  repeat.

This is called a **greedy** approach: at every step I just take the
biggest step available right now, without planning ahead. It is simple,
and for this puzzle it gives the longest route.

## Notes

- Language: JavaScript (`.mjs` files, run with Node.js).
- `input.txt` files are never committed — see "How to run" above.
- This README is updated as new days are solved, with the same plain-words
  explanations for anything tricky.
