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


function findLocation(input, target = "X") {
  // Every instruction is a linear equation: sum(coef * location) = [x, y]
  const equations = [];
  const addEquation = (terms, x, y) => {
    const coefs = new Map();
    for (const [name, c] of terms) coefs.set(name, (coefs.get(name) ?? 0) + c);
    for (const [name, c] of coefs) if (c === 0) coefs.delete(name);
    equations.push({ coefs, rhs: [x, y], unknown: coefs.size });
  };

  for (const line of input.trim().split(/\r?\n/)) {
    const text = line.trim();
    if (!text) continue;

    let m;
    if ((m = text.match(/^([A-Z]+) is at ([+-]?\d+),([+-]?\d+)$/))) {
      // A = (x, y)
      addEquation([[m[1], 1]], Number(m[2]), Number(m[3]));
    } else if (
      (m = text.match(/^([A-Z]+) is ([+-]?\d+),([+-]?\d+) from ([A-Z]+)$/))
    ) {
      // A - B = (dx, dy)
      addEquation([[m[1], 1], [m[4], -1]], Number(m[2]), Number(m[3]));
    } else if (
      (m = text.match(/^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/))
    ) {
      // 2Z - A - B = (0, 0)
      addEquation([[m[1], 2], [m[2], -1], [m[3], -1]], 0, 0);
    } else {
      throw new Error(`Invalid instruction: ${text}`);
    }
  }

  const uses = new Map(); // name -> equations mentioning it
  for (const eq of equations) {
    for (const name of eq.coefs.keys()) {
      if (!uses.has(name)) uses.set(name, []);
      uses.get(name).push(eq);
    }
  }
  if (!uses.has(target)) throw new Error(`${target} is never mentioned`);

  // Phase 1: any equation with exactly one unknown pins that unknown down,
  // in whichever direction the instruction happens to be written.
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

  const format = ([x, y]) =>
    `${Number(x.toFixed(6)) + 0},${Number(y.toFixed(6)) + 0}`;

  if (known.has(target)) return format(known.get(target));

  // Phase 2 (fallback): the target is tangled up with other unknowns, so
  // solve its connected group of equations simultaneously.
  const vars = new Set([target]);
  const group = new Set();
  const stack = [target];
  while (stack.length) {
    for (const eq of uses.get(stack.pop())) {
      if (group.has(eq)) continue;
      group.add(eq);
      for (const n of eq.coefs.keys()) {
        if (!known.has(n) && !vars.has(n)) {
          vars.add(n);
          stack.push(n);
        }
      }
    }
  }

  // Target goes in the last column: after elimination it is uniquely
  // determined exactly when that column has a pivot.
  const order = [...vars].filter((n) => n !== target).concat(target);
  const index = new Map(order.map((n, i) => [n, i]));
  const n = order.length;

  const rows = [...group].map((eq) => {
    const row = new Array(n + 2).fill(0);
    [row[n], row[n + 1]] = eq.rhs;
    for (const [name, c] of eq.coefs) {
      const p = known.get(name);
      if (p) {
        row[n] -= c * p[0];
        row[n + 1] -= c * p[1];
      } else {
        row[index.get(name)] += c;
      }
    }
    return row;
  });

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

  if (targetRow === -1) {
    throw new Error(`${target} is not uniquely determined by the instructions`);
  }
  return format([rows[targetRow][n], rows[targetRow][n + 1]]);
}



console.log("Location of SHOVEL:", findShovel(input));
// console.log("Location of X:", findShovel(input).replace("SHOVEL", "X"));

console.log("Location of X:", findLocation(input));