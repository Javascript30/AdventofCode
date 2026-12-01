import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');

const mappedInput = input.trim().split(/\s+/).map(Number);

const counts = {};

for (const n of mappedInput) {
  counts[n] = (counts[n] || 0) + 1;
}

const topThree = Object.entries(counts)
  .sort(([, a], [, b]) => b - a)
  .slice(0, 3)
  .map(([num]) => Number(num));

const productt3 = topThree.reduce((acc, n) => acc * n, 1);

console.log(productt3);


const bottomTree = Object.entries(counts)
  .sort(([, a], [, b]) => a - b)
  .slice(0, 3)
  .map(([num]) => Number(num));

const productb3 = bottomTree.reduce((acc, n) => acc * n, 1);

console.log(productb3); 