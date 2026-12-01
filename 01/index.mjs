import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');

const mappedInput = input.trim().split('\n').map(Number);

const counts = {};

for (const n of mappedInput) {
  counts[n] = (counts[n] || 0) + 1;
}

const maxCount = Math.max(...Object.values(counts));

const mostCommon = Object.entries(counts)
.filter(([_, count]) => count === maxCount)
.map(([n, _]) => Number(n));

const product = mostCommon.reduce((acc, n) => acc * n, 1);

console.log(product);
