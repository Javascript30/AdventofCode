import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');

function findShovel(input) {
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
}



console.log("Location of SHOVEL:", findShovel(input));
console.log("Location of X:", findShovel(input).replace("SHOVEL", "X"));