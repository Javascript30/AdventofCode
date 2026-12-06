import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');


function sumReachable(input, maxPresses = 3) {
  if (typeof input !== "string") {
    throw new Error("Input must be a string");
  }

  if (!Number.isSafeInteger(maxPresses) || maxPresses < 0) {
    throw new Error("maxPresses must be a nonnegative integer");
  }

  const labels = input
  .replaceAll("[", " ")
  .replaceAll("]", " ")
  .trim()
  .split(/\s+/)
  .filter(Boolean);

  if (labels.length === 0) {
    throw new Error("No buttons found in input");
  }

  const buttons = labels.map(label => {
    if (/^\d+$/.test(label)) {
      return n => BigInt(n.toString() + label);
    }

    if (/^\*\d+$/.test(label)) {
      const factor = BigInt(label.slice(1));
      return n => n * factor;
    }

    if (/^\/\d+$/.test(label)) {
      const divisor = BigInt(label.slice(1));
      if (divisor === 0n) throw new Error("Cannot divide by zero");
      return n => n / divisor;
    }

    const replacement = /^(\d+)->(\d+)$/.exec(label);
    if (replacement) {
      const [, from, to] = replacement;
      return n => BigInt(n.toString().split(from).join(to));
    }

    if (label === "oct") {
      return n => BigInt(n.toString(8));
    }

    if (label === "bksp") {
      return n => n / 10n;
    }

    throw new Error(`Unknown button: ${label}`);
  });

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

  let total = 0n;
  for (const value of seen) total += value;
  return total;
}

function sumReachablePart2(input) {
  const labels = input
    .replaceAll("[", " ")
    .replaceAll("]", " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (labels.length === 0) {
    throw new Error("No buttons found in input");
  }

  const buttons = labels.map(label => {
    if (/^\d+$/.test(label)) {
      return n => BigInt(n.toString() + label);
    }

    if (/^\*\d+$/.test(label)) {
      const factor = BigInt(label.slice(1));
      return n => n * factor;
    }

    if (/^\/\d+$/.test(label)) {
      const divisor = BigInt(label.slice(1));
      if (divisor === 0n) {
        throw new Error("Cannot divide by zero");
      }
      return n => n / divisor;
    }

    const replacement = /^(\d+)->(\d+)$/.exec(label);
    if (replacement) {
      const [, from, to] = replacement;
      return n => BigInt(n.toString().split(from).join(to));
    }

    if (label === "oct") {
      return n => BigInt(n.toString(8));
    }

    if (label === "bksp") {
      return n => n / 10n;
    }

    throw new Error(`Unknown button: ${label}`);
  });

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

  return total;
}


console.log(sumReachable(input, 3).toString());
console.log(sumReachablePart2(input).toString());