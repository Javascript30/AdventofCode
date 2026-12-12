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
| 4 | Dec 4, 2026 | Found the shortest repeating colour pattern that could make each misfigured barcode (with `?` for unknown colours), added those pattern lengths up, then did the same treating the whole input as one big barcode. |
| 5 | Dec 6, 2026 | Pressed the buttons on the elves' fancy microwave in every possible way — first up to 3 presses, then with no press limit but nothing over 9999 — and added up every different number the display could show. |
| 6 | Dec 6, 2026 | Rebuilt a square grid of airfield lights from just their connections — found the middle light (Part 1), then worked out the real coordinates of light 2026 using three lights whose coordinates were known (Part 2). |
| 7 | Dec 7, 2026 | Followed location clues (exact coordinates, offsets from other things, and halfway-between clues) to find the `SHOVEL` (Part 1), then rewrote every clue as an equation to pin down `X`, even where clues pointed backwards or unknowns were tangled together (Part 2). |
| 8 | Dec 8, 2026 | Worked out a password hidden far inside a word that keeps growing from a short seed word — first at the given starting position (Part 1), then 100 trillion characters further along (Part 2) — without ever building the giant word, by tracing each wanted character backwards to the seed. |
| 9 | Dec 9, 2026 | Repaired a damaged circuit board: worked out each unknown trace from its neighbours (Part 1), then used the fact that all traces form one single loop to settle the rest (Part 2). Solution code landed Dec 10. |
| 10 | Dec 10, 2026 | Guided robots to their shelters: shortest path for each robot on its own (Part 1), then fewest broadcast moves when every robot in a region must obey the same direction at the same time (Part 2). |
| 11 | Dec 11, 2026 | Ran a little program that keeps changing one number (`acc`) — forwards from 2026 (Part 1), then backwards to count every starting value that would finish at 2026 (Part 2). |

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
node 03/index.mjs
node 04/index.mjs
node 05/index.mjs
node 06/index.mjs
node 07/index.mjs
node 08/index.mjs
node 09/index.mjs
node 10/index.mjs
node 11/index.mjs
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

## Day 4 — misfigured barcodes

### What the puzzle asked, in plain words

I was given barcodes made of colours, written as strings of letters.
Some positions are `?`, meaning that colour is unknown — it could be
anything. Each barcode was made by repeating a short pattern of colours
over and over, like a stamp pressed again and again along a strip. The
number of instructions needed to recreate a barcode is the length of
that repeating pattern: a pattern of 3 colours needs 3 instructions,
then it just repeats.

- **Part 1 (`totalInstructions`):** for each barcode on its own, find
  the shortest pattern that could have made it, and add all those
  pattern lengths together.
- **Part 2 (`fewestInstructions`):** treat the whole input as one
  single giant barcode instead, and find the shortest pattern that
  could have made all of it.

### How the code does it — `04/index.mjs`

**1. The key idea — a "period" and its slots.**

The code calls the pattern length the `period`. If the period is `3`,
the barcode is the same 3 colours repeated: positions `0, 3, 6, 9...`
all share the first colour of the pattern, positions `1, 4, 7, 10...`
share the second, and positions `2, 5, 8, 11...` share the third.
Those groups are the pattern's **slots** — slot `0`, slot `1`, slot `2`.

So a period works only if no slot is ever asked to be two different
colours. If position `0` is red and position `3` is blue, period `3`
is impossible, because slot `0` cannot be both red and blue.

**2. Part 1 — try every period, shortest first.**

```js
const barcodes = input.trim().split(/\s+/).filter(Boolean);
let total = 0;

for (const barcode of barcodes) {
  for (let period = 1; period <= barcode.length; period++) {
    const colors = new Array(period);
    let valid = true;
    // ... check this period (step 3) ...
    if (valid) {
      total += period;
      break;
    }
  }
}
```

- `.split(/\s+/)` chops the input into separate barcodes wherever
  there is blank space (a space or a new line), and `.filter(Boolean)`
  throws away any empty pieces.
- For each barcode, I try `period = 1`, then `2`, then `3`, and so on.
  Trying them in order, smallest first, is what makes the answer the
  *shortest* pattern: the first period that works is automatically
  the fewest instructions, so I can stop there with `break` (which
  means "leave this loop now").
- `colors` is a fresh list with one space per slot, to remember which
  colour each slot turned out to be. `valid` starts as `true`
  ("so far, this period could work") and flips to `false` the moment
  a clash is found.
- The longest period I ever need to try is the barcode's own length:
  a pattern as long as the barcode itself always works, because then
  every position has its own slot and nothing can clash.

**3. Checking one period — the slot maths.**

```js
for (let i = 0; i < barcode.length; i++) {
  const color = barcode[i];
  if (color === "?") continue;

  const slot = i % period;

  if (colors[slot] === undefined) {
    colors[slot] = color;
  } else if (colors[slot] !== color) {
    valid = false;
    break;
  }
}
```

- `i` is the position in the barcode, counting from `0`.
- `if (color === "?") continue;` skips unknown positions. A `?` tells
  us nothing, so it can never clash — whatever colour its slot needs
  to be, the `?` can be that. (`continue` means "skip to the next
  position".)
- `i % period` is the remainder when `i` is divided by `period` —
  this is the slot number. With period `3`: position `0` gives `0`,
  position `1` gives `1`, position `2` gives `2`, position `3` gives
  `0` again, position `4` gives `1`, and so on. It is the same
  wrap-around trick as the colour circle on Day 2: counting past the
  end of the pattern brings you back to its start.
- If that slot has no colour yet (`colors[slot] === undefined`, meaning
  "nothing stored here yet"), this position's colour becomes the
  slot's colour.
- If the slot already has a *different* colour, this period is
  impossible: set `valid = false` and `break` out early — there is no
  point checking the rest, since one clash already rules it out.
- If the slot already has the *same* colour, all is well and the loop
  just moves on.

If the whole barcode is checked with no clash, the period works, so
it gets added to `total`.

**4. Part 2 — the same idea, on one giant barcode, but faster.**

```js
const barcode = input.replace(/\s+/g, "");
```

`.replace(/\s+/g, "")` deletes *all* the blank space in the input
(the `g` means "everywhere, not just the first place"), joining
everything into one long barcode. Then the same shortest-period hunt
runs on it — but the whole input is much longer than one barcode, so
the code uses a faster version of the check.

First, it collects only the known positions:

```js
const positions = [];
const colors = [];

for (let i = 0; i < n; i++) {
  if (barcode[i] !== "?") {
    positions.push(i);
    colors.push(barcode.charCodeAt(i));
  }
}
```

- `positions` holds where each known colour sits, and `colors` holds
  the colour itself — as a number, using `charCodeAt`, which turns a
  letter into its standard number code. Comparing numbers is a bit
  faster than comparing letters, and the exact numbers do not matter,
  only whether two of them are equal.
- Skipping the `?` positions up front means the period check never
  wastes time looking at them. Their positions still count for the
  slot maths, because `positions` remembers the real position numbers.

**5. Part 2's clever bit — not wiping the slate clean every time.**

```js
const seen = new Uint32Array(n);
const assigned = new Uint8Array(n);

for (let period = 1; period <= n; period++) {
  let valid = true;

  for (let i = 0; i < positions.length; i++) {
    const slot = positions[i] % period;

    if (seen[slot] !== period) {
      seen[slot] = period;
      assigned[slot] = colors[i];
    } else if (assigned[slot] !== colors[i]) {
      valid = false;
      break;
    }
  }

  if (valid) return period;
}
```

- `assigned` remembers each slot's colour, like `colors` did in
  Part 1. `Uint8Array` and `Uint32Array` are just compact lists of
  numbers — a tidy, fast place to store lots of small values.
- The problem they solve: Part 1 made a brand-new empty `colors` list
  for every period it tried. For one giant barcode, that would mean
  clearing a huge list over and over. Instead, `seen` acts like a
  date stamp. `seen[slot]` records *which period* last wrote to that
  slot. If `seen[slot]` is not the period being tried now, whatever
  colour is sitting in `assigned[slot]` is left over from an earlier
  try, so the code treats the slot as empty, stamps it with the
  current period, and stores the new colour. Only if the stamp
  matches the current period does the stored colour count — and then
  a different colour is a clash, exactly as in Part 1.
- As before, periods are tried from `1` upwards, so the first one
  with no clash is the fewest instructions, and `return period` hands
  it back straight away. (If the input were completely empty, the
  code returns `0` before any of this.)

## Day 5 — the elves' fancy microwave

### What the puzzle asked, in plain words

The elves have a fancy microwave. Its display starts at `0`, and instead
of normal number keys it has a set of special buttons, given in my input
in square brackets, like `[12] [*3] [bksp]`. Pressing a button changes
the number on the display:

- A plain number button like `[12]` types those digits onto the end of
  the display. If the display shows `4` and I press `[12]`, it shows
  `412`.
- `[*3]` multiplies the display by 3. `[/2]` divides it by 2, dropping
  any remainder.
- `[1->2]` replaces every `1` in the display with a `2`, so `101`
  becomes `202`.
- `[oct]` rewrites the display in octal (base 8 — counting with only the
  digits 0–7) and then reads those digits as an ordinary number. So `8`
  becomes `10` (because 8 written in octal is "10"), and `64` becomes
  `100`.
- `[bksp]` is backspace: it deletes the last digit, so `412` becomes
  `41`.

- **Part 1 (`sumReachable`):** press buttons at most 3 times, in any
  order, starting from `0`. Collect every different number the display
  can show that way, and add them all up.
- **Part 2 (`sumReachablePart2`):** now there is no limit on presses,
  but the display can only hold up to `9999` — any press that would go
  over that simply does not count. Collect every different number that
  can ever be reached, and add them all up.

### How the code does it — `05/index.mjs`

**1. Read the button labels.**

```js
const labels = input
  .replaceAll("[", " ")
  .replaceAll("]", " ")
  .trim()
  .split(/\s+/)
  .filter(Boolean);
```

`.replaceAll("[", " ")` swaps every `[` for a space, and the next line
does the same for `]`, so `[12] [*3]` becomes ` 12  *3 `. Then
`.split(/\s+/)` chops that into pieces at the blank space, giving the
list of labels: `["12", "*3", ...]`. `.filter(Boolean)` throws away any
empty pieces left over.

**2. Turn each label into a little machine.**

```js
const buttons = labels.map(label => {
  if (/^\d+$/.test(label)) {
    return n => BigInt(n.toString() + label);
  }
  // ... other button kinds ...
});
```

`.map(...)` turns each label into something else — here, into a small
function. A function is a reusable recipe: give it the current display
number `n`, and it hands back the new display number after that button
is pressed. So `buttons` ends up as a list of recipes, one per button,
and pressing a button later is just `button(value)`.

Which recipe a label gets is decided by checking its shape with a
**regular expression** (regex for short) — a pattern for matching text:

- `/^\d+$/` means "digits only, from start to finish". `\d` means "any
  digit", `+` means "one or more of those", and `^` and `$` pin the
  match to the very start and very end of the label, so `12` matches but
  `*3` does not. `.test(label)` asks "does this label fit the pattern?"
- `/^\*\d+$/` is a `*` followed by digits. The backslash in `\*` is
  needed because a bare `*` means something special in a regex ("zero or
  more"), so `\*` says "I mean an actual star character".
- `/^\/\d+$/` is the same idea for `/` followed by digits.
- `/^(\d+)->(\d+)$/` is the replacement button. The round brackets are
  **capture groups**: they remember the parts they matched, so from
  `1->2` the code can pull out `from = "1"` and `to = "2"`.
- `oct` and `bksp` are matched as plain words.

If a label matches none of these, the code stops with an error naming
the unknown button, rather than guessing.

**3. What each button's recipe does.**

```js
if (/^\d+$/.test(label)) {
  return n => BigInt(n.toString() + label);
}

if (/^\*\d+$/.test(label)) {
  const factor = BigInt(label.slice(1));
  return n => n * factor;
}
```

- Typing digits: `n.toString()` turns the display number into text,
  `+ label` sticks the button's digits on the end as text (`"4" + "12"`
  is `"412"`), and `BigInt(...)` turns that text back into a number.
  Starting from `0`, pressing `[12]` gives `"0" + "12" = "012"`, which
  as a number is just `12` — the leading zero disappears on its own.
- Multiplying: `label.slice(1)` cuts off the first character (the `*`),
  leaving the number part. That is worked out once, when the button is
  built, and remembered as `factor`.
- Dividing: `n / divisor` with these numbers drops the remainder, so
  `7 / 2` gives `3`, not `3.5`. Dividing by zero is checked for and
  refused with an error.
- Replacing: `n.toString().split(from).join(to)` is a neat trick.
  `.split(from)` chops the display text into pieces at every place
  `from` appears — `"101".split("1")` gives `["", "0", ""]` — and
  `.join(to)` glues the pieces back together with `to` in the gaps,
  giving `"202"`. Every occurrence gets replaced in one go.
- `oct`: `n.toString(8)` writes the number in base 8 (the `8` says
  "use octal"), and `BigInt(...)` reads those digits back as an ordinary
  decimal number.
- `bksp`: `n / 10n` divides by 10 and drops the remainder, which is
  exactly "delete the last digit": `412 / 10` is `41` with remainder
  `2`, and the remainder is thrown away.

**4. Why `BigInt` everywhere?**

Ordinary JavaScript numbers lose accuracy once they get very large
(past about 9 quadrillion). In Part 1, typing big digits and multiplying
can make enormous display numbers in just 3 presses, and the final sum
has to be exact. `BigInt` is JavaScript's "whole numbers as big as you
like" type. BigInt values are written with an `n` on the end — `0n`,
`10n`, `9999n` — and they only mix with other BigInts, which is why the
code is careful to convert everything with `BigInt(...)`. At the end,
`.toString()` turns the BigInt answer back into text for printing.

**5. Part 1 — explore press by press, like ripples in a pond.**

```js
const seen = new Set([0n]);
let frontier = [0n];

for (let depth = 0; depth < maxPresses; depth++) {
  const nextFrontier = [];

  for (const value of frontier) {
    for (const button of buttons) {
      const next = button(value);

      if (!seen.has(next)) {
        seen.add(next);
        nextFrontier.push(next);
      }
    }
  }

  frontier = nextFrontier;
  if (frontier.length === 0) break;
}
```

- `seen` is a `Set` — a collection that remembers everything put into
  it and can quickly answer "have I seen this before?" It starts with
  just `0n`, the starting display.
- `frontier` is the list of display numbers first reached on the
  previous press. It also starts as just `[0n]`: before any presses, we
  are at `0`. Think of ripples spreading from a stone in a pond: the
  frontier is the newest ring of the ripple.
- Each time round the outer loop is one more button press (`depth`
  counts the presses, up to `maxPresses`, which is `3` here). For every
  value in the frontier, the code tries every button on it.
- If a press produces a number that is already in `seen`, it is ignored:
  that number was already reachable in fewer presses, and counting it
  again would double-count it in the sum. Only brand-new numbers are
  added to `seen` and put in `nextFrontier`, ready to be expanded by
  the next press.
- After 3 rounds (or sooner, if a round discovers nothing new), every
  number reachable in up to 3 presses is sitting in `seen`, each exactly
  once. The answer is just their sum, added up one by one.

Exploring level by level like this — all the 1-press numbers, then all
the 2-press numbers, then all the 3-press numbers — is called
**breadth-first search**, or BFS for short. "Breadth" means it spreads
out wide across everything reachable in a given number of steps before
going any deeper.

**6. Part 2 — no press limit, but a 4-digit display.**

```js
const seen = new Set([0n]);
const queue = [0n];
let total = 0n;

// The queue grows as we discover new values.
for (let head = 0; head < queue.length; head++) {
  const value = queue[head];

  for (const button of buttons) {
    const next = button(value);

    // Overflow means no change; already-seen values need no exploration.
    if (next > 9999n || seen.has(next)) continue;

    seen.add(next);
    queue.push(next);
    total += next;
  }
}
```

Part 2 builds the same button recipes again (the code repeats that part
rather than sharing it), then explores differently:

- Instead of press-by-press rings, there is one long **queue** — a line
  of numbers waiting to be explored, like people in a queue at a shop.
  Newly discovered numbers join the back of the line (`queue.push(...)`),
  and `head` is an index that walks along the line from the front. The
  loop keeps going while `head` has not caught up with the end of the
  queue — and since exploring a number can add more numbers to the back,
  the queue grows as it is worked through. When `head` finally reaches
  the end, everything reachable has been explored, and the loop stops
  on its own. No press limit is needed.
- Using a `head` index instead of removing items from the front of the
  list is a small speed trick: removing the first item of a long list
  makes JavaScript shuffle everything else along, while just moving an
  index costs nothing.
- The display limit is the `next > 9999n` check: if a press would show
  more than 4 digits, that result is skipped entirely (`continue` means
  "skip to the next button"). It is not added to `seen` or the queue,
  so the search never wanders into numbers the display cannot show.
- `seen` matters even more here than in Part 1. Buttons like `bksp` and
  divide can take the display *backwards* to numbers already visited,
  and without `seen` the search would loop forever, pressing buttons
  back and forth. With `seen`, each number is explored exactly once,
  and since there are only 10000 possible displays (`0` to `9999`), the
  search is guaranteed to finish.
- The sum is kept as it goes: each newly discovered number is added to
  `total` straight away, instead of adding up `seen` at the end like
  Part 1 does. The starting `0` adds nothing, so it does not matter
  that it is never added.

## Day 6 — lights on a foggy airfield

### What the puzzle asked, in plain words

An airfield has lights arranged in a square grid, but the visibility is
so bad that I cannot see the grid. All I am given is, for each light,
which other lights it is directly connected to — its immediate
neighbours in the grid. Each light has an ID number, and the input is
lines like `12-5,13,20`, meaning "light 12 is connected to lights 5, 13
and 20".

- **Part 1 (`findMiddleLight`):** find the light in the exact middle of
  the grid, using only those connections.
- **Part 2 (`findLightCoordinates`):** find the real `(x, y)`
  coordinates of one particular light — ID `2026`. To pin the grid down
  in the real world, I am told the coordinates of three other lights:
  light `1` is at `(47, 30)`, light `2` is at `(29, 59)`, and light `3`
  is at `(56, 35)`. Those three known points are written into the code
  as the `anchors`.

### How the code does it — `06/index.mjs`

**1. Build a map of connections — a "graph".**

```js
const graph = new Map();

function addLight(id) {
  if (!graph.has(id)) graph.set(id, new Set());
}

for (const line of input.trim().split(/\r?\n/)) {
  if (!line.trim()) continue;

  const [left, right = ""] = line.trim().split("-");
  const id = left.trim();
  addLight(id);

  for (const neighbor of right.split(",").map(s => s.trim())) {
    if (!neighbor) continue;

    addLight(neighbor);
    graph.get(id).add(neighbor);
    graph.get(neighbor).add(id);
  }
}
```

A **graph** is just a set of things (here, lights) and the connections
between them — like a map of towns and the roads joining them. The code
stores it as a `Map`, which is a lookup table: give it a light's ID, and
it hands back that light's set of neighbours. Each neighbour list is a
`Set`, so the same neighbour can never be recorded twice.

- Each input line is split at the `-`: the left part is the light's own
  ID, the right part is its neighbours, split again at the commas.
  `.map(s => s.trim())` tidies spaces off each neighbour ID. The IDs
  stay as text (`"12"`, not `12`), which is fine because they are only
  ever used as labels to look things up.
- The important detail is that every connection is recorded **both
  ways**: `graph.get(id).add(neighbor)` and
  `graph.get(neighbor).add(id)`. If light 12 says it connects to light
  5, then light 5 connects back to light 12, even if light 5's own line
  does not mention it. A graph where connections work both ways like
  this is called **undirected** — the roads have no one-way signs.
- `addLight` makes sure a light exists in the map before anything is
  added to its neighbour set, so a light that only ever appears as
  somebody else's neighbour still gets its own entry.

Part 2 builds the graph again with the same code, rather than sharing
Part 1's copy.

**2. Find the four corners by counting neighbours.**

```js
const corners = [...graph.keys()].filter(
  id => graph.get(id).size === 2
);
```

In a square grid, a corner light touches only 2 neighbours (one along
each edge), a light on the edge but not in a corner touches 3, and a
light in the middle touches 4. So the corners are exactly the lights
whose neighbour set has size `2`. `[...graph.keys()]` turns the map's
IDs into a list, and `.filter(...)` keeps only the ones passing the
test. The code checks there are exactly 4 corners and stops with an
error if not — a sanity check that the input really is a square grid.
(There is one special case first: if there is only a single light, it
is trivially the middle one.)

**3. Measure distances by spreading outwards — BFS again.**

```js
function distancesFrom(start) {
  const distances = new Map([[start, 0]]);
  const queue = [start];

  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];

    for (const neighbor of graph.get(current)) {
      if (distances.has(neighbor)) continue;

      distances.set(neighbor, distances.get(current) + 1);
      queue.push(neighbor);
    }
  }

  return distances;
}
```

This works out how many steps it takes to walk from `start` to every
other light, moving from neighbour to neighbour. It is the same
breadth-first search as Day 5, with the same growing queue and `head`
index:

- The starting light is distance `0` from itself.
- Lights are taken from the front of the queue one at a time. Each
  neighbour that has not been reached yet is one step further away than
  the light we came from (`distances.get(current) + 1`), gets that
  distance recorded, and joins the back of the queue to be explored
  later.
- Because the queue is explored in the order lights were discovered,
  lights are always reached by the shortest possible route first — the
  ripples-in-a-pond idea from Day 5. The first time the search reaches
  a light *is* the shortest distance to it, so once a light has a
  distance recorded, it is never looked at again
  (`if (distances.has(neighbor)) continue;`).

Note that this distance is "steps along the grid" — across and down,
never diagonal. Walking from one corner of a chessboard to the opposite
corner takes 14 steps this way (7 across + 7 down), even though a
straight diagonal line would be shorter. That kind of distance is
sometimes called Manhattan distance, after walking city blocks.

**4. Part 1 — the middle light is equally far from all four corners.**

```js
const cornerDistances = corners.map(distancesFrom);

for (const id of graph.keys()) {
  const distance = cornerDistances[0].get(id);

  if (
    distance !== undefined &&
    cornerDistances.every(distances => distances.get(id) === distance)
  ) {
    return id;
  }
}
```

- `corners.map(distancesFrom)` runs the distance-measuring search once
  from each of the four corners, giving four distance tables.
- Then every light is checked: is its distance from corner 1 the same
  as its distance from corner 2, corner 3 and corner 4? `.every(...)`
  means "this must be true for all four tables".
- Only the exact centre of a square grid is the same walking distance
  from all four corners, so the first light passing that test is the
  middle light, and its ID is the answer. If none passes, the code
  stops with an error rather than guessing.

**5. Part 2 — first, check it really is a square, and pick two corners.**

```js
const width = Math.sqrt(graph.size);

if (!Number.isInteger(width) || width < 2) {
  throw new Error("Expected a square grid with at least 2 rows");
}

const side = width - 1;
```

If the grid is square, the number of lights is a square number, so
`Math.sqrt` (square root — the number that multiplied by itself gives
the total) gives the number of lights along each side: 100 lights means
a 10-by-10 grid. `Number.isInteger(width)` checks that came out as a
whole number. `side` is the walking distance from one corner to the
next corner along the edge: in a 10-wide grid that is 9 steps, because
10 lights in a row have 9 gaps between them — like fence posts and the
spaces between them.

```js
const cornerA = corners[0];
const distancesA = bfs(cornerA);

const cornerB = corners.find(
  id => id !== cornerA && distancesA.get(id) === side
);
```

The code picks any corner and calls it corner A, measures distances
from it (the same BFS, here named `bfs`), then looks for the corner
that is exactly `side` steps away. That must be a neighbouring corner
along the same edge — the diagonally opposite corner is twice as far
(`2 × side` steps), so it cannot be confused with it. `.find(...)`
returns the first item in the list passing the test.

**6. Part 2 — turn two distances into a position.**

```js
const distancesB = bfs(cornerB);
const positions = new Map();

for (const id of graph.keys()) {
  const distanceA = distancesA.get(id);
  const distanceB = distancesB.get(id);

  // distanceA = x + y
  // distanceB = side - x + y
  const x = (distanceA - distanceB + side) / 2;
  const y = distanceA - x;

  positions.set(id, [x, y]);
}
```

Now pretend corner A is at position `(0, 0)` and corner B is at
`(side, 0)` — the bottom-left and bottom-right of a map we are drawing
ourselves. A light at position `(x, y)` on this homemade map is:

- `x + y` steps from corner A (`x` steps across, `y` steps up), and
- `(side - x) + y` steps from corner B (`side - x` steps back across,
  plus `y` steps up).

That gives two equations with two unknowns, `x` and `y`, and the code
solves them. Subtracting the second equation from the first cancels the
`y` out and leaves `distanceA - distanceB = 2x - side`, which rearranges
to `x = (distanceA - distanceB + side) / 2`. Once `x` is known, `y` is
just what is left of `distanceA`: `y = distanceA - x`.

So from nothing but connection lists, every light now has a position on
the homemade map. The catch: this map might be rotated or flipped
compared to the real world, and its `(0, 0)` is corner A rather than
wherever the real coordinates start. That is what the anchors fix.

**7. Part 2 — line the homemade map up with the real world.**

```js
for (const swap of [false, true]) {
  for (const signX of [1, -1]) {
    for (const signY of [1, -1]) {
      function orient([x, y]) {
        return swap
          ? [signX * y, signY * x]
          : [signX * x, signY * y];
      }
      // ... check this orientation against the anchors ...
    }
  }
}
```

Think of the homemade map drawn on a transparent sheet. To lay it over
the real map, I might need to rotate the sheet (0, 90, 180 or 270
degrees) and possibly flip it over. That makes 8 possible orientations
in total, and the three loops try all 8:

- `swap` says whether the axes trade places — turning the sheet 90
  degrees swaps what was "across" with what was "up".
- `signX` and `signY` are each either `1` (keep that direction) or `-1`
  (reverse it — counting left instead of right, or down instead of up).
- `orient([x, y])` applies one combination: maybe swap, then flip each
  axis if its sign is `-1`. The `swap ? ... : ...` shape is a ternary —
  a compact if/else that picks the first value when `swap` is true and
  the second when it is false.

For each orientation, the code works out how far the sheet then needs
to slide to line up with reality, using the first anchor light:

```js
const [firstId, [anchorX, anchorY]] = anchorEntries[0];
const [firstX, firstY] = orient(positions.get(firstId));

const offsetX = anchorX - firstX;
const offsetY = anchorY - firstY;
```

The offset is simply "real position minus homemade position" for that
one light. Then it checks the other anchors: after applying the same
orientation and the same slide, do lights `2` and `3` also land exactly
on their known coordinates? `.every(...)` again means all of them must
match. Three known points are plenty to rule out 7 of the 8
orientations — only the true alignment makes all three land correctly.

When an orientation passes, the code applies that same orientation and
slide to light `2026` and returns its real coordinates, which are
printed joined with a comma, like `x,y`. If no orientation matches all
the anchors, it stops with an error instead of printing a guess.

## Day 7 — finding the shovel, then X

### What the puzzle asked, in plain words

The input is a list of clues about where named things are. Every name is
written in capital letters, and every clue has one of three shapes:

- `NAME is at 3,-2` — this thing is at exactly those coordinates.
  Coordinates are a pair of numbers, `(x, y)`: how far across, then how
  far up. Either number can be negative.
- `NAME is 4,1 from OTHER` — this thing is that far across and that far
  up from some other named thing. So if I knew where `OTHER` was, I
  would add `4` to its `x` and `1` to its `y` to get `NAME`. (Those
  example numbers are just to show the shape — the real ones are in the
  input.)
- `NAME is between A and B` — this thing is exactly halfway between two
  other named things: the midpoint of `A` and `B`.

- **Part 1 (`findShovel`):** work out the coordinates of the thing
  called `SHOVEL`, following the clues from thing to thing until I reach
  clues that give exact coordinates.
- **Part 2 (`findLocation`):** work out the coordinates of the thing
  called `X`. This time the code does not assume the clues form a neat
  chain I can simply follow — a clue might be written "backwards"
  (telling me where something else is relative to `X`, rather than where
  `X` is), or several unknowns might be tangled together so that no
  single clue settles any one of them on its own. So Part 2 treats every
  clue as an equation and solves the equations.

### How the code does it — `07/index.mjs`

**1. Part 1 — read the clues into a lookup table.**

```js
const instructions = new Map();

for (const line of input.trim().split(/\r?\n/)) {
  const text = line.trim();
  if (!text) continue;

  let match;

  if ((match = text.match(/^([A-Z]+) is at ([+-]?\d+),([+-]?\d+)$/))) {
    instructions.set(match[1], {
      type: "at",
      x: Number(match[2]),
      y: Number(match[3]),
    });
  } else if (
    (match = text.match(
      /^([A-Z]+) is ([+-]?\d+),([+-]?\d+) from ([A-Z]+)$/
    ))
  ) {
    instructions.set(match[1], {
      type: "offset",
      dx: Number(match[2]),
      dy: Number(match[3]),
      from: match[4],
    });
  } else if (
    (match = text.match(/^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/))
  ) {
    instructions.set(match[1], {
      type: "between",
      a: match[2],
      b: match[3],
    });
  } else {
    throw new Error(`Invalid instruction: ${text}`);
  }
}
```

The input file is read as one big piece of text, trimmed, and split into
lines. Each line is tested against three patterns, one per clue shape.
A pattern like `/^([A-Z]+) is at ([+-]?\d+),([+-]?\d+)$/` is a
**regular expression** — a template for text. Reading it piece by piece:

- `^` and `$` mean "start of the line" and "end of the line", so the
  whole line has to fit the template, not just part of it.
- `([A-Z]+)` means "one or more capital letters". The round brackets
  make it a **capture group**: whatever text matches there is remembered
  so the code can use it. That is how the name is picked out.
- `([+-]?\d+)` means "a whole number, maybe with a `+` or `-` sign in
  front". `\d` is any digit, `+` after it means one or more digits, and
  `[+-]?` means an optional sign — the `?` means "zero or one of the
  thing before it".

`.match(...)` returns the captured pieces as a list, or `null` (nothing)
if the line does not fit. `match[0]` is the whole line, `match[1]` is
the first capture group (the name), `match[2]` the second, and so on.
The numbers come out as text, so `Number(...)` turns them into real
numbers the code can do maths with.

Each clue is stored in a `Map` — a lookup table — under its name, as a
small object recording which shape it was (`type: "at"`, `"offset"` or
`"between"`) plus the numbers or other names it mentioned. `dx` and `dy`
are short for "difference in x" and "difference in y": how far to move
across and up. If a line fits none of the three shapes, the code stops
with an error naming the line, rather than quietly ignoring a clue it
did not understand.

**2. Part 1 — follow the chain with recursion.**

```js
const memo = new Map();
const visiting = new Set();

function resolve(name) {
  if (memo.has(name)) return memo.get(name);
  if (visiting.has(name)) {
    throw new Error(`Circular dependency involving ${name}`);
  }

  const instruction = instructions.get(name);
  if (!instruction) {
    throw new Error(`Missing instruction for ${name}`);
  }

  visiting.add(name);
  let result;

  switch (instruction.type) {
    case "at":
      result = [instruction.x, instruction.y];
      break;

    case "offset": {
      const [x, y] = resolve(instruction.from);
      result = [x + instruction.dx, y + instruction.dy];
      break;
    }

    case "between": {
      const [ax, ay] = resolve(instruction.a);
      const [bx, by] = resolve(instruction.b);
      result = [(ax + bx) / 2, (ay + by) / 2];
      break;
    }
  }

  visiting.delete(name);
  memo.set(name, result);
  return result;
}

return resolve("SHOVEL").join(",");
```

`resolve(name)` answers "where is this thing?" — and the trick is that
it can call **itself**. A function that calls itself is called
**recursive**, and it works like asking a chain of people: "Where is the
shovel?" — "It's 4 across and 1 up from the bucket, go ask where the
bucket is." Each answer depends on a smaller question, until somebody
finally says "it's at exactly these coordinates" and the answers can be
built back up. The three cases:

- `"at"` is the end of the chain: the coordinates are right there.
- `"offset"` first resolves the other thing (`resolve(instruction.from)`
  is the recursive call), then adds `dx` to its `x` and `dy` to its `y`.
  `const [x, y] = ...` is **destructuring**: it unpacks a two-item list
  into two variables in one step.
- `"between"` resolves both ends and averages them: the midpoint's `x`
  is halfway between the two `x` values, `(ax + bx) / 2`, and likewise
  for `y`. (That can land on a half, like `2.5`, which is fine.)

Two safety nets keep the recursion honest:

- `memo` is a notebook of answers already worked out. Before doing any
  work, `resolve` checks the notebook and returns the saved answer if
  there is one, so a thing that many clues depend on is only worked out
  once. Saving answers like this is called **memoisation** — it is
  where the name `memo` comes from.
- `visiting` is the set of names currently being worked out, like a
  trail of breadcrumbs. If `resolve` is asked for a name that is already
  on the trail, the clues loop back on themselves ("A depends on B, B
  depends on A") and would recurse forever, so the code stops with a
  "circular dependency" error instead. Each name is removed from
  `visiting` once its answer is known.

Finally, `resolve("SHOVEL")` gives a pair like `[x, y]`, and
`.join(",")` glues it into text like `x,y` for printing.

**3. Part 2 — turn every clue into an equation.**

Part 2 starts over and reads the same lines with the same three
patterns, but instead of storing clues to follow, it rewrites each one
as an equation. An equation here says: some named locations, each
multiplied by a number, add up to a known pair of coordinates. The
multiplier in front of a location is called its **coefficient** — in
`2 × Z`, the coefficient of `Z` is `2`. The three shapes become:

- `A is at 3,-2` becomes just `A = (3, -2)`: coefficient `1` for `A`,
  right-hand side `(3, -2)`. (The right-hand side of an equation is
  often shortened to **rhs** in code.)
- `A is 4,1 from B` becomes `A - B = (4, 1)`: coefficient `1` for `A`
  and `-1` for `B`. Moving `B` to the left side is what makes the clue
  usable in either direction — if `A` were known and `B` unknown, the
  same equation still pins `B` down.
- `Z is between A and B` means `Z` is the average of `A` and `B`, which
  multiplied through by 2 becomes `2Z - A - B = (0, 0)`. Doubling
  avoids halves: coefficients `2`, `-1`, `-1`, right-hand side zero.

```js
const equations = [];
const addEquation = (terms, x, y) => {
  const coefs = new Map();
  for (const [name, c] of terms) coefs.set(name, (coefs.get(name) ?? 0) + c);
  for (const [name, c] of coefs) if (c === 0) coefs.delete(name);
  equations.push({ coefs, rhs: [x, y], unknown: coefs.size });
};
```

`addEquation` takes a list of `[name, coefficient]` pairs and tidies
them: if the same name appears twice its coefficients are added
together (`?? 0` means "use 0 if there is nothing stored yet"), and any
name whose coefficient ends up `0` is dropped, because `0 × anything`
contributes nothing. Each equation is stored with its coefficients, its
right-hand side, and `unknown`: how many different names it mentions —
that count drives the next step.

The code also builds a reverse index, `uses`: for each name, the list
of equations that mention it. That way, when a location becomes known,
the code can go straight to the equations it affects instead of
searching through all of them.

**4. Part 2, phase 1 — solve whatever has only one unknown left.**

```js
const known = new Map();
const queue = equations.filter((eq) => eq.unknown === 1);

while (queue.length) {
  const eq = queue.pop();
  if (eq.unknown !== 1) continue;

  let [x, y] = eq.rhs;
  let name, coef;
  for (const [n, c] of eq.coefs) {
    const p = known.get(n);
    if (p) {
      x -= c * p[0];
      y -= c * p[1];
    } else {
      name = n;
      coef = c;
    }
  }

  known.set(name, [x / coef, y / coef]);
  for (const other of uses.get(name)) {
    if (--other.unknown === 1) queue.push(other);
  }
}
```

This is like a crossword: fill in any answer that is forced, and each
filled answer may force another. An equation with exactly one unknown
name left is forced — everything else in it is known, so the unknown
has only one possible value. The code keeps a **queue** (a to-do list)
of such equations, starting with the ones that mention a single name,
which are the plain `is at` clues.

For each equation taken off the queue, it starts from the right-hand
side and subtracts the contribution of every known name
(`x -= c * p[0]` means "take `c` times that thing's known `x` away from
the total"). What is left must equal `coef × (the unknown location)`,
so dividing by `coef` gives the location itself. That division is why
the direction of the clue does not matter: whether the unknown's
coefficient is `1`, `-1` or `2`, the same step solves for it.

The newly known name is recorded, and every equation mentioning it has
its `unknown` count ticked down by one (`--other.unknown`). Any
equation that drops to exactly one unknown joins the queue. The
`if (eq.unknown !== 1) continue;` guard skips equations that were
queued earlier but have since been overtaken — by the time they are
reached, their last unknown may already be known.

If `X` gets pinned down this way, the code formats and returns it. The
formatting rounds to 6 decimal places (`toFixed(6)`) to tidy away tiny
floating-point dust — computers store decimals approximately, so a
clean answer can come out as something like `2.9999999998` — and the
`+ 0` turns a possible `-0` into plain `0`.

**5. Part 2, phase 2 — untangle the rest all at once.**

If phase 1 finishes and `X` is still unknown, `X` must be tangled up
with other unknowns in a knot where no single equation has just one
unknown. The fallback collects that whole knot: starting from `X`, it
walks from name to equation to name (using a `stack`, a last-in
first-out to-do list) gathering every equation connected to `X` and
every still-unknown name in them. Names already known in phase 1 are
left out — their values get substituted in directly.

Then it solves the knot's equations **simultaneously** — all at the
same time, the way you would solve a pair like "a + b = 10, a − b = 2"
together rather than one at a time. The method is **Gaussian
elimination**: write the equations as a grid of numbers (a **matrix**),
one row per equation and one column per unknown name, then repeatedly
use one row to wipe a name out of all the other rows until each row
mentions a single name, whose value can then be read off. `X` is
deliberately put in the **last** column, and each row carries two
right-hand-side numbers — the `x` answer and the `y` answer — because
the same coefficients apply to both coordinates, so both can be solved
in the same pass.

```js
const EPS = 1e-9;
let r = 0;
let targetRow = -1;
for (let c = 0; c < n && r < rows.length; c++) {
  let best = r;
  for (let i = r + 1; i < rows.length; i++) {
    if (Math.abs(rows[i][c]) > Math.abs(rows[best][c])) best = i;
  }
  if (Math.abs(rows[best][c]) < EPS) continue;

  [rows[r], rows[best]] = [rows[best], rows[r]];
  const pivot = rows[r][c];
  for (let j = c; j < n + 2; j++) rows[r][j] /= pivot;

  for (let i = 0; i < rows.length; i++) {
    const factor = rows[i][c];
    if (i === r || factor === 0) continue;
    for (let j = c; j < n + 2; j++) rows[i][j] -= factor * rows[r][j];
  }

  if (c === n - 1) targetRow = r;
  r++;
}
```

Column by column (`c`), the code looks for a **pivot**: a row to use as
the lever for wiping that column's name out of every other row. It
picks the row with the largest number in that column (`Math.abs` is the
absolute value — size ignoring sign), because dividing by a bigger
number keeps rounding errors smaller; swapping rows like this is called
**partial pivoting**. If even the largest is below `EPS` (a tiny
threshold, `1e-9` meaning 0.000000001), the column is effectively all
zeros and is skipped — that name cannot be separated out.

Once a pivot row is chosen, the whole row is divided by the pivot
number so that spot becomes exactly `1`. Then, for every other row, the
code subtracts the right multiple of the pivot row to make that row's
entry in this column `0` — that is the "wiping out" step, and it is
safe because subtracting a multiple of one true equation from another
keeps the second equation true. Row by row, column by column, the grid
is simplified until each surviving row says something like
"1 × (one name) = (its coordinates)".

Because `X` is in the last column, the moment that column gets a pivot,
the pivot row is the one that determines `X`, so the code remembers it
as `targetRow` and reads the coordinates from the end of that row. If
the last column never gets a pivot, the clues genuinely do not pin `X`
down to one place, and the code says so with an error instead of
guessing.

So Part 1 follows the clues like a chain of directions to the shovel,
while Part 2 rewrites every clue as an equation — first solving
whatever is forced one step at a time, and only if `X` is still tangled
up, untangling its whole group of equations at once. The program prints
both answers, labelled `Location of SHOVEL:` and `Location of X:`.

## Day 8 — a password far inside a growing word

### What the puzzle asked, in plain words

The input gives three things: a short **seed** word (the starting word),
a **password start** (a position in a much longer word that grows out of
that seed), and a **password length** (how many characters to read).

- **Part 1:** read that many characters starting at the given position.
- **Part 2:** do the same, but starting 100 trillion
  (100,000,000,000,000) characters further along.

The growing word is far too long to actually build — especially in
Part 2, where the password sits over 100 trillion characters in. So
instead of building the word forwards, the code works **backwards**:
for each character it needs, it works out which earlier character that
character was copied from, again and again, until it lands back inside
the original seed word, where the letter can simply be read off.

### How the code does it — `08/index.mjs`

Both parts call one function, `getPassword`. Part 1 calls it as-is;
Part 2 passes an extra offset of `100000000000000n`, which is added to
the starting position. Everything else is identical.

**1. Read the seed, start and length out of the input.**

```js
const seed = input.match(/Seed:\s*([a-z]+)/i)?.[1];
const startText = input.match(/Password start:\s*(\d+)/i)?.[1];
const lengthText = input.match(/Password length:\s*(\d+)/i)?.[1];
```

Each line uses a **regular expression** (a pattern for searching text).
`/Seed:\s*([a-z]+)/i` means: find the word `Seed`, then a colon, then
any amount of whitespace (`\s*`), then capture one or more letters
(`[a-z]+` — the round brackets mean "remember this part"). The `i` at
the end makes the search case-insensitive, so `seed:` would match too.
`\d+` does the same job for digits. `?.[1]` takes the remembered part,
or gives `undefined` (nothing) if the pattern was not found — and the
next lines throw an error if anything is missing, rather than carrying
on with bad data.

**2. Use `BigInt` for the huge positions.**

```js
const originalStart = BigInt(startText);
const start = originalStart + startOffset;
const length = Number(lengthText);
const seedLength = BigInt(seed.length);
```

A `BigInt` is JavaScript's type for whole numbers too big to store
exactly as ordinary numbers; you write one with an `n` on the end, like
`100000000000000n`. Ordinary numbers start losing exactness past about
9 quadrillion, and positions here are already in the trillions before
any arithmetic — so every position, length-of-word and step count in
this file is a `BigInt`, to keep every digit exact. The password length
stays an ordinary `Number`, because it is just "how many characters to
print" and is checked with `Number.isSafeInteger` to make sure it is a
sensible whole number. `BigInt`s and ordinary numbers cannot be mixed
in arithmetic, which is why the code converts back and forth explicitly
(`BigInt(i)`, `Number(index)`) wherever the two meet.

**3. The word grows in blocks of 1, 2, 3, 4, … characters.**

```js
const triangular = n => (n * (n + 1n)) / 2n;
```

After the seed, the word grows one **block** at a time: the first block
adds 1 character, the next adds 2, then 3, and so on. So after block
number `n`, the total number of added characters is
`1 + 2 + … + n`. That sum is called a **triangular number**, and there
is a shortcut formula for it: `n × (n + 1) / 2`. For example,
`1 + 2 + 3 + 4 = 10`, and `4 × 5 / 2 = 10`. The code needs this
constantly, because it tells you exactly where each block starts and
ends without counting through them one by one: block `n` occupies the
positions from `seedLength + triangular(n - 1)` up to (but not
including) `seedLength + triangular(n)`.

Each block is also made of **earlier characters in reverse order**.
Block `n` copies the characters at positions `n - 1` through
`2n - 2` (counting from 0, as JavaScript does), but backwards — the
last of those first. That copying rule is the whole secret of the
puzzle, and step 5 below is where the code uses it.

**4. Find which block a position falls in — `findStep`.**

```js
function findStep(distance) {
  let low = 1n;
  let high = 1n;

  while (triangular(high) < distance) {
    low = high + 1n;
    high *= 2n;
  }

  while (low < high) {
    const mid = (low + high) / 2n;
    if (triangular(mid) < distance) {
      low = mid + 1n;
    } else {
      high = mid;
    }
  }

  return low;
}
```

Given a distance into the grown part of the word, this finds the
smallest block number whose triangular number reaches at least that
far — in other words, the block that position belongs to. It works in
two phases. First it **doubles** a guess (`high *= 2n`) until it has
overshot, remembering the last too-small guess in `low`; doubling gets
into the right neighbourhood in very few tries even when the answer is
in the millions, which it is when positions are in the trillions. Then
it does a **binary search**: look at the midpoint between `low` and
`high`, and throw away whichever half cannot contain the answer,
halving the gap each time until `low` and `high` meet on the exact
block. It is the same idea as guessing a number by always asking
"higher or lower?" about the middle of the remaining range.

**5. Trace one character backwards to the seed — `characterAt`.**

```js
function characterAt(index) {
  while (index >= seedLength) {
    const step = findStep(index - seedLength + 1n);
    const previousLength = seedLength + triangular(step - 1n);
    const offset = index - previousLength;

    index = 2n * step - 2n - offset;
  }

  return seed[Number(index)];
}
```

This is the heart of the solution. `index` is a position in the grown
word, counting from 0. While that position is still beyond the seed
(`index >= seedLength`), the character there was copied from somewhere
earlier, so the code finds where:

- `findStep(index - seedLength + 1n)` works out which block the
  position is in (the `+ 1n` converts "how far past the seed" into a
  1-based distance, which is what the triangular numbers count).
- `previousLength` is where that block starts: the seed plus all the
  earlier blocks. `offset` is then how far into the block the position
  sits — 0 for its first character, 1 for its second, and so on.
- `index = 2n * step - 2n - offset` applies the copying rule from
  step 3 in reverse. Because the block copies earlier characters
  backwards, the block's first character (`offset` 0) came from
  position `2 × step - 2`, the next from one position earlier, and so
  on — subtracting `offset` walks backwards through the copied stretch
  exactly as the block was written forwards.

The new `index` is always much smaller than the old one — roughly the
square root of it, since block sizes grow by addition while positions
grow by the triangular formula — so even a position trillions of
characters in collapses back into the seed in a handful of trips round
the loop. Once `index` is inside the seed, the loop stops and the
letter is read directly with `seed[Number(index)]` (converted back to
an ordinary number, because string positions are ordinary numbers).

**6. Build the password one character at a time.**

```js
const password = [];

for (let i = 0; i < length; i++) {
  password.push(characterAt(start - 1n + BigInt(i)));
}

return password.join('');
```

The puzzle counts positions from 1 (the first character is position 1),
while JavaScript counts from 0, so `start - 1n` converts between the
two. Each password character is traced back to the seed separately and
collected in a list, then `join('')` glues the list into one string.
The program prints both answers, labelled `Part 1:` and `Part 2:` —
the same code both times, with Part 2 simply starting 100 trillion
characters further into a word that is never actually built.

## Day 9 — repairing the circuit board

### What the puzzle asked, in plain words

The soft-serve machine's circuit board is a grid of tiles. `#` is a wall.
`|`, `-`, `F`, `7`, `L` and `J` are intact traces — each one connects
exactly two of its four sides (`|` connects up and down, `F` connects
down and right, and so on). `.` is a damaged trace: it is still a trace
connecting two sides, but its shape is unknown. A connection needs both
tiles to agree: if a tile connects to the right, its right-hand neighbour
must connect to the left.

Part 1 asks for every damaged trace whose shape is forced by those rules,
then a total "print time" over all traces whose shape is known. Each shape
has a base time (`|` 2, `-` 3, `F` 5, `7` 7, `L` 11, `J` 13 microseconds),
multiplied by a position factor: 1 + (tiles above it) + 1000 × (tiles to
its left).

Part 2 adds one fact: all the traces together form a single closed loop.
With that, every damaged trace has exactly one possible shape, and the
print time covers the whole board.

### How it works, in plain words

Think about the *edges* between tiles rather than the tiles themselves.
Every edge is in one of three states: joined (the trace runs across it),
cut (it does not), or unknown. Two simple rules then do most of the work:

- If a trace already has two joined sides, its other two sides must be
  cut — it only connects two sides in total.
- If a trace already has two cut sides (walls count as cut), its other
  two sides must be joined.

Applying those rules over and over, until nothing changes, settles every
trace Part 1 can settle. Each newly decided edge can force its neighbours,
so the deductions cascade across the board like dominoes.

Part 2 needs the loop rule. If joining two neighbouring path-ends would
close a small loop that leaves the rest of the board out, that join is
forbidden — the edge between them must be cut. Cutting it triggers the
same domino cascade again.

### How the code does it — `09/index.mjs`

**1. Keep every shape a tile could still be, as bits.** A *bit* is a
single 0-or-1 switch, and a *mask* is a row of those switches packed into
one number. The six shapes are numbered 0–5, so a tile's *domain* (its
list of shapes still possible) is a six-bit mask: `ALL = 63` means all
six switches on, "could be anything", while `1 << index` turns on just
one switch, "definitely this shape". `<<` shifts a 1 left by `index`
places. Separately, each shape is also stored as direction bits
(up 1, right 2, down 4, left 8): `|` is `5` (1 + 4, up and down), `F` is
`6` (2 + 4, right and down), and so on. `connects[d]` pre-computes, for
each direction, the mask of shapes that connect that way. The `counts`
table counts the on-switches in every possible mask (`mask &= mask - 1`
knocks off the lowest on-switch each time round the loop), so later the
code can ask "how many shapes are still possible here?" instantly.

**2. `propagate` — the domino cascade.** For each tile and each of its
four sides, the code works out which shapes are still allowed. If the
neighbour is a wall or off the board (`j === -1`), only shapes that do
*not* connect that way survive: `domain &= no`, where `&` keeps only the
switches on in both masks and `no = ALL ^ yes` flips the yes-mask (`^`
is "different bits", so against all-ones it means "everything except").
If there is a neighbour, a shape connecting towards it is allowed only
if some shape still possible for the neighbour connects back, and a
shape not connecting is allowed only if some neighbour shape also does
not connect back. Whenever a domain shrinks, the whole sweep repeats
(`do ... while (changed)`), because one tile losing options can force
its neighbours, which force theirs. If any domain becomes `0` — no
shape left — the board is impossible and `propagate` returns `false`.
Part 1 is exactly this: propagate once, then add up the print time of
every tile whose domain has shrunk to a single shape.

**3. Part 2: `checkSingleLoop` forbids small loops.** First it groups
tiles joined by *forced* edges — edges every remaining shape uses —
using *union-find*: each tile starts in its own group, `find(x)` follows
parent pointers up to the group's leader, and joining two groups points
one leader at the other. If a forced edge joins two tiles already in
the same group, it closes a loop; unless that group is the whole board,
that is a forbidden small loop, so the attempt fails. Then, for edges
that are still optional, if both ends are already in the same forced
group (smaller than the whole board), using that edge would close a
small loop, so the connecting shapes are deleted from both tiles'
domains. Finally it flood-fills from tile 0 through edges that could
still connect, and fails if some tile can no longer be reached at all.

**4. `search` — guess only where forced to, smallest choice first.** It
alternates `propagate` and `checkSingleLoop` until neither changes
anything. If every domain is a single shape, that is a solution. If
not, it picks the undecided tile with the fewest shapes left (the
smallest domain bigger than 1 — fewest branches to try), and tries each
of its shapes in turn on a copy of the domains (`domains.slice()`), so
a failed guess never spoils the original. `options & -options` peels
off one shape-bit at a time. The search stops after finding 2
solutions: finding a second one would mean the repair is not unique,
and the code throws an error showing both boards instead of guessing.
Before answering, `validateLoop` independently re-checks every
connection agrees on both sides and that walking the traces visits
every tile — since each trace connects exactly two sides, "all
connected" proves it is one single loop. `Math.log2(domain)` turns a
single-bit mask back into its shape number (the bit's position), which
`printTime` uses to look up the base time.

## Day 10 — robots and shelters

### What the puzzle asked, in plain words

The input is several separate regions (grids separated by blank lines).
Each region is split by walls (`#`) into separate mazes, and each maze
that contains a robot (`@`) contains exactly one robot and one shelter
(`S`).

- **Part 1:** each robot walks on its own. For each region, add up the
  shortest-path lengths from every robot to its shelter, then multiply
  those region totals together.
- **Part 2:** the robots in a region all receive the *same* broadcast
  direction each step — up, down, left or right — and all move at once.
  A robot whose way is blocked by a wall simply stays where it is. Find
  the fewest broadcast steps after which every robot is standing on its
  shelter at the same time, then multiply the region answers together.

### How the code does it — `10/index.mjs`

**1. Split each region into its separate mazes.** `parseRegion` flood-
fills from every unvisited non-wall tile: start with one tile, keep
adding its non-wall neighbours, then their neighbours, until the whole
connected area is collected. That area is one maze. Empty areas (no
robot) are skipped. Inside a maze, tiles are renumbered `0, 1, 2, ...`
(the `localId` map), so positions are small plain numbers instead of
row/column pairs. Two lookup tables are built for every tile and every
direction: `next[d][position]` is where a robot ends up after moving in
direction `d` — itself, if a wall blocks it, which is exactly the
"blocked robots stay put" rule — and `reverse[d][target]` lists every
tile that could move *into* `target` using direction `d`. The reverse
table is the key trick for everything after: it lets the code search
backwards from the shelter.

**2. Part 1: one backwards search per maze.** *BFS* (breadth-first
search) explores in rings: first every tile 1 step away, then 2 steps,
and so on, so the first time it reaches a tile it has found the
shortest distance. Starting the BFS at the shelter and walking the
`reverse` edges gives `distance[position]` = shortest steps from that
tile to the shelter, for every tile at once. Part 1 for a region is
just the sum of `distance[start]` over its robots.

**3. Part 2: why pairs of robots get their own table.** With broadcast
moves, robots interfere: a move that helps one may push another away
from its shelter (or into a wall, where it helpfully stays). The full
state is "where every robot is", which is far too many combinations to
search blindly. So `buildPairTable` first solves every *pair* of robots
exactly: a state is the two positions packed into one number
(`pa * b.count + pb` — like writing a two-digit number where the first
digit counts in units of the second maze's size), and a reverse BFS
from "both on their shelters" fills in the exact fewest broadcast
steps for every pair of positions. `%` (remainder) and
`Math.floor(state / b.count)` unpack the two positions again. If a
region has exactly two robots, this table already *is* the answer.

**4. Three or more robots: A\* search guided by the pair tables.**
*A\** is a search that always expands the most promising state next,
where promising means `f = g + h`: `g` is steps already taken, and `h`
(the *heuristic*) is an estimate of steps still needed. Here `h` is
the largest of: each single robot's own distance to its shelter, and
each pair's exact answer from its pair table. That estimate can never
overshoot — the whole group needs at least as many steps as any one
robot, or any pair, needs alone — and an estimate that never
overshoots is what makes A\* guaranteed to find the true minimum. If
some pair's table says "impossible" (`distance < 0`), the whole state
is impossible and is thrown away. A `MinHeap` keeps the waiting states
ordered by smallest `f` (ties broken by smaller `h`, i.e. closer to
done): it is a tree stored in a list where each parent is no bigger
than its children, so the smallest is always at the front; `push`
bubbles a new item up, `pop` takes the front and bubbles the last item
down. `(index - 1) >> 1` finds a parent index — `>> 1` halves the
number, dropping any remainder. A `best` map remembers the fewest steps
known for each combined position (written as text like `"3,17,42"`), so
reaching the same arrangement more slowly is skipped. The search ends
when a state with `h = 0` — every robot home — is popped; its `g` is
the minimum.

**5. Multiply the regions together.** Region answers are multiplied
with `BigInt` (`1n`, `BigInt(answer1)`): ordinary JavaScript numbers
lose exactness for very large whole numbers, while `BigInt` keeps
every digit, however big the product gets.

## Day 11 — running a program backwards

### What the puzzle asked, in plain words

The input is a little program: a list of instructions, one per line, that
keep changing a single number called `acc` (short for "accumulator" — a
number that accumulates, or builds up, changes). Each instruction has one
of two shapes, and may have a condition attached:

- `acc = acc + 5` — add a number to `acc`.
- `acc = 5 - acc` — replace `acc` with that number minus the old `acc`.
  (The `5` here is just an example; the real numbers, which can be
  negative, are in the input.)
- Either shape may end with `if acc < 10` or `if acc > 10`, meaning the
  instruction only happens when `acc` is below (or above) that threshold
  at that moment; otherwise it is skipped and `acc` stays as it is.

- **Part 1 (`runProgram`):** start with `acc = 2026`, run the program
  forwards from top to bottom, and report the final value.
- **Part 2 (`countLocations`):** now run the question in reverse — count
  how many different *starting* values of `acc` would finish at exactly
  `2026` after the whole program.

### How the code does it — `11/index.mjs`

**1. Read each line with a pattern (a regular expression).**

```js
const pattern =
  /^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc ([<>]) (-?\d+))?$/;
```

A *regular expression* (regex) is a template for text. Reading it piece by
piece:

- `^` and `$` pin the match to the start and end of the line, so the
  whole line must fit the template.
- `(?: ... | ... )` means "either of these two shapes": `acc \+ (-?\d+)`
  (the add shape; `\+` is a literal plus sign) or `(-?\d+) - acc` (the
  subtract-from shape). `-?\d+` is a whole number that may start with a
  minus sign.
- The round brackets *capture* — remember — the pieces that matter: the
  number in whichever shape matched. The final `(?: if acc ([<>])
  (-?\d+))?` is the optional condition: the trailing `?` means "this
  whole part may or may not be there", `([<>])` captures which comparison
  it is, and the last capture is the threshold number.
- Each line is trimmed, blank lines are dropped (`.filter(Boolean)`),
  and any line that does not fit the template stops the program with an
  error naming the line, rather than being quietly ignored.

Each instruction is stored as a small object: which operation it is
(`'add'` or `'subtractFrom'`), its number, and its comparison and
threshold if it had a condition. All the numbers are stored as `BigInt`
values — JavaScript's exact whole numbers of any size, written with an
`n` on the end like `2026n` — because Part 2 counts ranges of starting
values that could be far too large for ordinary numbers to hold exactly.

**2. Part 1 — just run it forwards.**

```js
function runProgram(acc) {
  for (const { operation, value, comparison, threshold } of program) {
    if (comparison === '<' && !(acc < threshold)) continue;
    if (comparison === '>' && !(acc > threshold)) continue;

    acc = operation === 'add' ? acc + value : value - acc;
  }

  return acc;
}
```

- The loop takes the instructions one at a time, unpacking each object
  into named pieces (`{ operation, value, ... }` is *destructuring*:
  pulling fields out into variables in one step).
- The two `if` lines are the condition check: if this instruction says
  "only when `acc` is below the threshold" and `acc` is *not* below it
  (`!(acc < threshold)` — `!` means "not"), `continue` skips to the next
  instruction, leaving `acc` unchanged. Same idea for "above".
- Otherwise the instruction runs: `operation === 'add' ? acc + value :
  value - acc` is a *ternary*, a compact if/else — if it is an add, the
  new `acc` is the old one plus the number; if not, it is the number
  minus the old `acc`.

Starting from `2026n`, whatever `acc` is after the last instruction is
the Part 1 answer.

**3. Part 2 — the key idea: work backwards, keeping ranges.**

Trying every possible starting value one by one is hopeless — there
could be enormous numbers of them. Instead, the code works backwards
from the end and keeps track of *intervals*: ranges of values, written
`[lo, hi]`, meaning "every whole number from `lo` to `hi`, including
both ends". (Inclusive ends matter throughout: `[3, 5]` is 3, 4 and 5 —
three values, which is why counting a range later is `hi - lo + 1`.)

It starts with the single interval `[2026, 2026]` — before undoing any
instruction, the only value that finishes at 2026 is 2026 itself — then
undoes the instructions one at a time, last instruction first
(`for (let i = program.length - 1; i >= 0; i--)` counts down from the
last index to `0`). After undoing every instruction, the intervals
describe exactly the starting values that end at 2026, and the answer is
how many whole numbers they contain altogether.

**4. Undoing one instruction.**

For each interval `[lo, hi]` of values *after* an instruction, the code
works out the values *before* it, in up to two ways:

```js
const inverse = operation === 'add'
  ? [lo - value, hi - value]
  : [value - hi, value - lo];
```

- **It ran, and it was an add** (`acc = acc + value`): undoing means
  subtracting, so every value before was `value` less than the value
  after — the whole range just slides down by `value`.
- **It ran, and it was subtract-from** (`acc = value - acc`): this one
  flips the number line over, like a mirror. If `acc` after is big, then
  `acc` before (`value - acc`) was small, and vice versa. So the ends of
  the range swap roles: the smallest "before" value comes from the
  largest "after" value, giving `[value - hi, value - lo]`. Writing it
  the other way round would produce a backwards, empty range.
- **It was skipped** (only possible when the instruction has a
  condition): then `acc` did not change, so the "before" range is the
  same `[lo, hi]` — but only the part of it where the condition really
  would have failed, which is what `restrictInterval` works out next.

**5. `restrictInterval` — keeping only the part where the condition
agrees.**

Undoing the arithmetic is not enough: the instruction only ran if its
condition held *before* it ran, so the "before" range must be trimmed
to the values where the condition was true. And the skipped path must be
trimmed to where the condition was false. That trimming is
`restrictInterval([lo, hi], instruction, executed)`, where `executed`
says which of the two paths we are on. For a condition `acc < threshold`:

- If it ran, `acc` before must have been below the threshold, so the top
  of the range is cut to `threshold - 1n`. The `- 1` is because the range
  includes its ends and "below the threshold" excludes the threshold
  itself: below 10 means at most 9.
- If it was skipped, `acc` before was *not* below the threshold, so the
  bottom of the range rises to `threshold` itself.

For `acc > threshold` it is the mirror image: ran means at least
`threshold + 1n`, skipped means at most `threshold`. If the trimming
leaves `lo > hi`, the range is empty — that path was impossible — and
the function returns `null` ("nothing here"), so it is dropped. An
instruction with no condition always ran, so only the executed path is
kept, untrimmed.

**6. `mergeIntervals` — tidying overlapping ranges so nothing is
counted twice.**

Each instruction can turn one interval into two (ran / skipped), so the
list of intervals could grow and start to overlap. Overlapping ranges
would double-count starting values, so after each instruction the list
is merged:

- First the intervals are sorted by their low end. The comparison
  function returns `-1`, `0` or `1` ("comes before", "equal", "comes
  after") instead of subtracting, because these are `BigInt` values and
  the sort comparison must be an ordinary number.
- Then one walk through the sorted list glues ranges together: if the
  next range starts after the previous one ends *with a gap*
  (`lo > last[1] + 1n`), it is kept separately; otherwise — overlapping,
  or directly adjacent like `[3, 5]` and `[6, 9]`, which together are
  just `[3, 9]` with no gap — it extends the previous range's top end if
  it reaches further. The `+ 1n` is what makes adjacent ranges merge:
  `6` is exactly one past `5`, so there is no missing number between
  them.

**7. Count the starting values.**

```js
return intervals.reduce(
  (count, [lo, hi]) => count + hi - lo + 1n,
  0n
);
```

`.reduce` walks the final intervals carrying a running total, starting
at `0n`. Each interval `[lo, hi]` contains `hi - lo + 1` whole numbers
(the `+ 1` because both ends are included: `[2026, 2026]` is one value,
and `2026 - 2026 + 1 = 1`). Adding those up gives the number of starting
values that finish at exactly 2026 — counted all at once as ranges,
without ever listing them one by one.


## Notes

- Language: JavaScript (`.mjs` files, run with Node.js).
- `input.txt` files are never committed — see "How to run" above.
- This README is updated as new days are solved, with the same plain-words
  explanations for anything tricky.
