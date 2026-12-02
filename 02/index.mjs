import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');

const pos = { r: 0, o: 1, y: 2, g: 3, b: 4, v: 5 };

let current = 'r';
let total = 0;

for (const ch of input) {
  total += (pos[ch] - pos[current] + 6) % 6 || 6;
  current = ch;
}

console.log(total);