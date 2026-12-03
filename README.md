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
| 3 | Dec 3, 2026 | Counted squares made of trees (`#`) in a grid — first the straight, axis-aligned squares, then squares tilted at any angle. |
| 4 | Next | Unlocks tonight, Dec 3 at 9:00pm PST — this README will be updated when it's done. |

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

## Day 3 — squares of trees in a grid

### What the puzzle asked, in plain words

I was given a grid — a rectangle of rows — where `#` means a tree and `.`
means empty ground. I had to count squares whose four corners are all trees.

- **Part 1 (`countSquares`):** count only the straight squares — the ones
  with sides going straight across and straight down, like a normal box.
- **Part 2 (`countTreesEveryAngle`):** count squares at any angle too —
  tilted squares, like a diamond leaning over. This counts the straight
  ones as well, plus all the tilted ones.

### How the code does it — `03/index.mjs`

**1. Turn the text into a grid.**

```js
const grid = input.trim().split(/\r?\n/).map(row => row.trim());
```

`.split(/\r?\n/)` chops the input into rows, one per line. (`\r?\n` just
means "a new line, with or without the extra carriage-return character
some computers add".) `.map(row => row.trim())` tidies up each row.
After this, `grid` is a list of rows, and each row is a string of `#`
and `.` characters.

Then the code checks the grid is sensible before it does anything else:
every row must be the same length (a proper rectangle), and every
character must be `.` or `#`. If not, it stops with an error message
saying so. That check is the `grid.some(...)` line with the `/[^.#]/`
pattern, which just means "any character that is not a dot or a hash".

**2. A spot in the grid is `grid[y][x]`.**

This is worth getting straight, because the whole day uses it:

- `y` is the row number, counting down from the top (`0` is the top row).
- `x` is the column number, counting across from the left (`0` is the
  leftmost column).
- So `grid[y][x]` is the character at that row and column — like a
  map reference, or a seat in a cinema: row first, then seat in the row.

**3. Part 1 — try every tree as the top-left corner of a square.**

```js
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    if (grid[y][x] !== "#") continue;
    const maxSide = Math.min(height - 1 - y, width - 1 - x);
    for (let side = 1; side <= maxSide; side++) {
      if (
        grid[y][x + side] === "#" &&
        grid[y + side][x] === "#" &&
        grid[y + side][x + side] === "#"
      ) {
        count++;
      }
    }
  }
}
```

In plain words:

- I walk through every spot in the grid, row by row. If the spot is not
  a tree, I skip it (`continue` means "skip the rest of this go-round
  and move on to the next spot").
- If it *is* a tree, it could be the top-left corner of a square. I try
  every possible square size, from `1` up to `maxSide`.
- `maxSide` is just "how big a square can still fit?" — it is the smaller
  of the space left going down and the space left going across, so the
  square never runs off the bottom or the right edge of the grid.
- For each size, I check the other three corners: top-right
  (`grid[y][x + side]`), bottom-left (`grid[y + side][x]`), and
  bottom-right (`grid[y + side][x + side]`). If all three are trees, that
  is a square, so I add `1` to the count.

**4. Part 2 — first, make a fast lookup of where the trees are.**

```js
const trees = [];
const positions = new Set();
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    if (grid[y][x] === "#") {
      trees.push({ x, y });
      positions.add(y * width + x);
    }
  }
}
```

- `trees` is a simple list of every tree, each one stored as its
  `{ x, y }` spot.
- `positions` is a `Set` — a collection that can answer "is this in here?"
  very quickly. Each tree's spot is turned into a single number,
  `y * width + x`. That is the same trick as a seat number in a theatre:
  row number × seats per row + seat in the row gives every seat one
  unique number. So instead of scanning the whole list to check whether
  a spot has a tree, the code can just ask the set, "do you have this
  number?"

That lookup is the little `hasTree` helper:

```js
function hasTree(x, y) {
  return (
    x >= 0 && x < width &&
    y >= 0 && y < height &&
    positions.has(y * width + x)
  );
}
```

It says: the spot must be inside the grid (not off any edge), *and* its
seat number must be in the set of trees.

**5. Part 2 — take two trees, and see if they make one side of a square.**

```js
for (let i = 0; i < trees.length; i++) {
  const a = trees[i];
  for (let j = i + 1; j < trees.length; j++) {
    const b = trees[j];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (dx <= 0 || dy < 0) continue;
    if (
      hasTree(a.x - dy, a.y + dx) &&
      hasTree(b.x - dy, b.y + dx)
    ) {
      count++;
    }
  }
}
```

This is the heavy part, so here it is slowly:

- I take every pair of trees, once each. Starting the inner loop at
  `j = i + 1` means I never pair a tree with itself, and I never check
  the same pair twice in the opposite order.
- `dx` and `dy` are the steps from tree `a` to tree `b`: how far across
  (`dx`) and how far down (`dy`).
- `if (dx <= 0 || dy < 0) continue;` skips pairs where `b` is to the left
  of `a`, or above `a`. That is on purpose: it makes sure each square
  gets counted exactly once, from one chosen side, instead of being
  counted again from another side. (The code itself says this in a
  comment: "This restriction counts each square exactly once.")
- Now the clever bit. If `a` and `b` are one side of a square, the other
  side is the same line turned 90 degrees. Turning a line 90 degrees
  swaps its across-step and its down-step, and flips the sign of one of
  them: `(dx, dy)` becomes `(-dy, dx)`. Think of turning a map: what was
  pointing right now points down.
- So the other two corners of the square are `a` plus that turned line,
  and `b` plus that turned line — that is `(a.x - dy, a.y + dx)` and
  `(b.x - dy, b.y + dx)`. If both of those spots have trees, the four
  trees make a square, and I add `1` to the count.

That is why Part 2 finds tilted squares too: it never assumes the sides
go straight across and down. It just takes any two trees, turns the line
between them by 90 degrees, and checks whether the other two corners
are trees.

## Notes

- Language: JavaScript (`.mjs` files, run with Node.js).
- `input.txt` files are never committed — see "How to run" above.
- This README is updated as new days are solved, with the same plain-words
  explanations for anything tricky.
