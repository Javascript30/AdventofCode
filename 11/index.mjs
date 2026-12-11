import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');

const pattern =
  /^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc ([<>]) (-?\d+))?$/;

const program = input
  .split(/\r?\n/)
  .map(line => line.trim())
  .filter(Boolean)
  .map(line => {
    const match = pattern.exec(line);
    if (!match) throw new Error(`Invalid instruction: ${line}`);

    const [, add, subtractFrom, comparison, threshold] = match;

    return {
      operation: add !== undefined ? 'add' : 'subtractFrom',
      value: BigInt(add ?? subtractFrom),
      comparison,
      threshold: threshold === undefined ? undefined : BigInt(threshold),
    };
  });

// Part 1
function runProgram(acc) {
  for (const { operation, value, comparison, threshold } of program) {
    if (comparison === '<' && !(acc < threshold)) continue;
    if (comparison === '>' && !(acc > threshold)) continue;

    acc = operation === 'add' ? acc + value : value - acc;
  }

  return acc;
}

// Intersect an inclusive interval with the condition (or its complement).
function restrictInterval([lo, hi], instruction, executed) {
  const { comparison, threshold } = instruction;

  if (comparison === '<') {
    if (executed) {
      if (hi >= threshold) hi = threshold - 1n;
    } else {
      if (lo < threshold) lo = threshold;
    }
  } else if (comparison === '>') {
    if (executed) {
      if (lo <= threshold) lo = threshold + 1n;
    } else {
      if (hi > threshold) hi = threshold;
    }
  }

  return lo <= hi ? [lo, hi] : null;
}

// Merge overlapping or adjacent intervals to avoid double-counting.
function mergeIntervals(intervals) {
  intervals.sort((a, b) =>
    a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0
  );

  const merged = [];

  for (const [lo, hi] of intervals) {
    const last = merged[merged.length - 1];

    if (!last || lo > last[1] + 1n) {
      merged.push([lo, hi]);
    } else if (hi > last[1]) {
      last[1] = hi;
    }
  }

  return merged;
}

// Part 2
function countLocations(target) {
  let intervals = [[target, target]];

  for (let i = program.length - 1; i >= 0; i--) {
    const instruction = program[i];
    const { operation, value, comparison } = instruction;
    const previous = [];

    for (const [lo, hi] of intervals) {
      // Undo the operation for the path where it executed.
      const inverse = operation === 'add'
        ? [lo - value, hi - value]
        : [value - hi, value - lo];

      const executed = restrictInterval(inverse, instruction, true);
      if (executed) previous.push(executed);

      // If conditional, it could instead have been skipped.
      // In that case, the accumulator did not change.
      if (comparison !== undefined) {
        const skipped = restrictInterval([lo, hi], instruction, false);
        if (skipped) previous.push(skipped);
      }
    }

    intervals = mergeIntervals(previous);
  }

  return intervals.reduce(
    (count, [lo, hi]) => count + hi - lo + 1n,
    0n
  );
}

console.log('Part 1:', runProgram(2026n).toString());
console.log('Part 2:', countLocations(2026n).toString());