import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');

const colors = ['r', 'o', 'y', 'g', 'b', 'v'];
const pos = { r: 0, o: 1, y: 2, g: 3, b: 4, v: 5 };

function dist(current, target) {
  return (pos[target] - pos[current] + 6) % 6 || 6;
}

function part1(program) {
  let current = 'r';
  let total = 0;

  for (const ch of program) {
    total += dist(current, ch);
    current = ch;
  }

  return total;
}


function part2(program) {
  const count = { r: 0, o: 0, y: 0, g: 0, b: 0, v: 0 };

  for (const ch of program) {
    count[ch]++;
  }

  let current = 'r';
  let total = 0;
  let remaining = program.length;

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

  return total;
}

console.log('Part 1:', part1(input));
console.log('Part 2:', part2(input));