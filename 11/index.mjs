import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');

const instructionPattern =
  /^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc ([<>]) (-?\d+))?$/;

const program = input
  .split(/\r?\n/)
  .map(line => line.trim())
  .filter(Boolean)
  .map(line => {
    const match = instructionPattern.exec(line);

    if (!match) {
      throw new Error(`Invalid instruction: ${line}`);
    }

    const [, add, subtractFrom, comparison, threshold] = match;

    return {
      operation: add !== undefined ? 'add' : 'subtractFrom',
      value: Number(add ?? subtractFrom),
      comparison,
      threshold: threshold === undefined ? undefined : Number(threshold),
    };
  });

function runProgram(initialAcc) {
  let acc = initialAcc;

  for (const instruction of program) {
    const { operation, value, comparison, threshold } = instruction;

    // Evaluate the condition using acc BEFORE executing the instruction.
    if (comparison === '<' && !(acc < threshold)) continue;
    if (comparison === '>' && !(acc > threshold)) continue;

    acc = operation === 'add'
      ? acc + value
      : value - acc;
  }

  return acc;
}

console.log('Part 1:', runProgram(2026));