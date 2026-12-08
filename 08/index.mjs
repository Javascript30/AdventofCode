import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');

function getPassword(input, startOffset = 0n) {
  const seed = input.match(/Seed:\s*([a-z]+)/i)?.[1];
  const startText = input.match(/Password start:\s*(\d+)/i)?.[1];
  const lengthText = input.match(/Password length:\s*(\d+)/i)?.[1];

  if (!seed || !startText || !lengthText) {
    throw new Error('Invalid puzzle input');
  }

  const originalStart = BigInt(startText);
  const start = originalStart + startOffset;
  const length = Number(lengthText);
  const seedLength = BigInt(seed.length);

  if (
    originalStart < 1n ||
    start < 1n ||
    !Number.isSafeInteger(length) ||
    length < 1
  ) {
    throw new Error('Invalid password start or length');
  }

  const triangular = n => (n * (n + 1n)) / 2n;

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

  function characterAt(index) {
    while (index >= seedLength) {
      const step = findStep(index - seedLength + 1n);
      const previousLength = seedLength + triangular(step - 1n);
      const offset = index - previousLength;

      index = 2n * step - 2n - offset;
    }

    return seed[Number(index)];
  }

  const password = [];

  for (let i = 0; i < length; i++) {
    password.push(characterAt(start - 1n + BigInt(i)));
  }

  return password.join('');
}

function part1(input) {
  return getPassword(input);
}

function part2(input) {
  return getPassword(input, 100000000000000n);
}

console.log('Part 1:', part1(input));
console.log('Part 2:', part2(input));