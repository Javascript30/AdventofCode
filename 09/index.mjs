import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');

function solve(input, part = 1) {
  if (part !== 1 && part !== 2) {
    throw new Error('Part must be 1 or 2.');
  }

  const text = input.trim();
  if (!text) return 0;

  const grid = text.split(/\r?\n/);
  const height = grid.length;
  const width = grid[0].length;

  if (grid.some(row => row.length !== width)) {
    throw new Error('The board must be rectangular.');
  }

  // Direction bits: up, right, down, left.
  const directions = [1, 2, 4, 8];
  const dr = [-1, 0, 1, 0];
  const dc = [0, 1, 0, -1];
  const opposite = [2, 3, 0, 1];

  const chars = ['|', '-', 'F', '7', 'L', 'J'];
  const shapes = [5, 10, 6, 12, 3, 9];
  const times = [2, 3, 5, 7, 11, 13];

  // Six-bit domain: each bit represents one possible shape.
  const ALL = 63;

  const connects = directions.map(direction =>
    shapes.reduce(
      (mask, shape, index) =>
        mask | ((shape & direction) ? 1 << index : 0),
      0
    )
  );

  const counts = Array.from({ length: 64 }, (_, mask) => {
    let count = 0;

    while (mask) {
      mask &= mask - 1;
      count++;
    }

    return count;
  });

  const ids = new Int32Array(height * width).fill(-1);
  const cells = [];
  const initial = [];

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const char = grid[r][c];
      if (char === '#') continue;

      const index = chars.indexOf(char);

      if (char !== '.' && index === -1) {
        throw new Error(`Invalid tile: ${char}`);
      }

      ids[r * width + c] = cells.length;
      cells.push([r, c]);
      initial.push(char === '.' ? ALL : 1 << index);
    }
  }

  const n = cells.length;
  if (!n) return 0;

  const neighbors = new Int32Array(n * 4).fill(-1);

  for (let i = 0; i < n; i++) {
    const [r, c] = cells[i];

    for (let d = 0; d < 4; d++) {
      const nr = r + dr[d];
      const nc = c + dc[d];

      if (nr >= 0 && nr < height && nc >= 0 && nc < width) {
        neighbors[i * 4 + d] = ids[nr * width + nc];
      }
    }
  }

  // Local rules, shared by both parts.
  function propagate(domains) {
    let changed;

    do {
      changed = false;

      for (let i = 0; i < n; i++) {
        let domain = domains[i];

        for (let d = 0; d < 4; d++) {
          const j = neighbors[i * 4 + d];
          const yes = connects[d];
          const no = ALL ^ yes;

          if (j === -1) {
            domain &= no;
          } else {
            const neighborYes = connects[opposite[d]];
            let allowed = 0;

            if (domains[j] & neighborYes) allowed |= yes;
            if (domains[j] & (ALL ^ neighborYes)) allowed |= no;

            domain &= allowed;
          }

          if (!domain) return false;
        }

        if (domain !== domains[i]) {
          domains[i] = domain;
          changed = true;
        }
      }
    } while (changed);

    return true;
  }

  // Part 2: reject smaller forced loops and disconnected possibilities.
  function checkSingleLoop(domains) {
    const parent = Int32Array.from({ length: n }, (_, i) => i);
    const size = new Int32Array(n).fill(1);

    function find(x) {
      while (parent[x] !== x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
      }

      return x;
    }

    for (let i = 0; i < n; i++) {
      for (let d = 0; d < 4; d++) {
        const j = neighbors[i * 4 + d];
        if (j <= i) continue;

        // Every remaining shape at this tile uses this edge.
        const forced = (domains[i] & (ALL ^ connects[d])) === 0;
        if (!forced) continue;

        let a = find(i);
        let b = find(j);

        if (a === b) {
          if (size[a] < n) return false;
        } else {
          if (size[a] < size[b]) [a, b] = [b, a];

          parent[b] = a;
          size[a] += size[b];
        }
      }
    }

    // Remove optional edges that would close a smaller loop.
    let changed = false;

    for (let i = 0; i < n; i++) {
      for (let d = 0; d < 4; d++) {
        const j = neighbors[i * 4 + d];
        if (j <= i) continue;

        const yes = connects[d];

        if (!(domains[i] & yes)) continue;
        if (!(domains[i] & (ALL ^ yes))) continue;

        const root = find(i);

        if (root === find(j) && size[root] < n) {
          domains[i] &= ALL ^ yes;
          domains[j] &= ALL ^ connects[opposite[d]];

          if (!domains[i] || !domains[j]) return false;
          changed = true;
        }
      }
    }

    if (changed) return 'changed';

    // All tiles must remain reachable through possible connections.
    const seen = new Uint8Array(n);
    const stack = [0];
    seen[0] = 1;
    let reached = 0;

    while (stack.length) {
      const i = stack.pop();
      reached++;

      for (let d = 0; d < 4; d++) {
        const j = neighbors[i * 4 + d];

        if (
          j !== -1 &&
          !seen[j] &&
          (domains[i] & connects[d]) &&
          (domains[j] & connects[opposite[d]])
        ) {
          seen[j] = 1;
          stack.push(j);
        }
      }
    }

    return reached === n;
  }

function search(domains, solutions) {
  while (true) {
    if (!propagate(domains)) return;

    const status = checkSingleLoop(domains);
    if (status === false) return;
    if (status !== 'changed') break;
  }

  let selected = -1;
  let smallest = 7;

  for (let i = 0; i < n; i++) {
    const count = counts[domains[i]];

    if (count > 1 && count < smallest) {
      selected = i;
      smallest = count;
    }
  }

  if (selected === -1) {
    solutions.push(domains.slice());
    return;
  }

  let options = domains[selected];

  while (options && solutions.length < 2) {
    const option = options & -options;
    options ^= option;

    const next = domains.slice();
    next[selected] = option;
    search(next, solutions);
  }
}

function validateLoop(domains) {
  const actualShapes = Array.from(domains, domain => {
    if (counts[domain] !== 1) {
      throw new Error('Repair still contains unresolved tiles.');
    }

    return shapes[Math.log2(domain)];
  });

  // Independently check every connection.
  for (let i = 0; i < n; i++) {
    for (let d = 0; d < 4; d++) {
      const connected = Boolean(actualShapes[i] & directions[d]);
      const j = neighbors[i * 4 + d];

      if (j === -1) {
        if (connected) {
          throw new Error(`Trace ${i} connects outside the board or into #.`);
        }
      } else {
        const reciprocal = Boolean(
          actualShapes[j] & directions[opposite[d]]
        );

        if (connected !== reciprocal) {
          throw new Error(`Broken connection between traces ${i} and ${j}.`);
        }
      }
    }
  }

  // Every shape has degree two, so connectivity proves one closed loop.
  const seen = new Uint8Array(n);
  const stack = [0];
  seen[0] = 1;
  let visited = 0;

  while (stack.length) {
    const i = stack.pop();
    visited++;

    for (let d = 0; d < 4; d++) {
      if (!(actualShapes[i] & directions[d])) continue;

      const j = neighbors[i * 4 + d];

      if (!seen[j]) {
        seen[j] = 1;
        stack.push(j);
      }
    }
  }

  if (visited !== n) {
    throw new Error(`Repair contains multiple loops: reached ${visited}/${n} tiles.`);
  }
}

function printTime(domains) {
  let total = 0;

  for (let i = 0; i < n; i++) {
    if (counts[domains[i]] !== 1) continue;

    const index = Math.log2(domains[i]);
    const [r, c] = cells[i];

    total += times[index] * (1 + r + 1000 * c);
  }

  return total;
}

function renderBoard(domains) {
  const result = grid.map(row => [...row]);

  for (let i = 0; i < n; i++) {
    const [r, c] = cells[i];
    result[r][c] =
      counts[domains[i]] === 1
        ? chars[Math.log2(domains[i])]
        : '.';
  }

  return result.map(row => row.join('')).join('\n');
}

  const domains = Uint8Array.from(initial);

  if (part === 1) {
    if (!propagate(domains)) {
      throw new Error('The board is inconsistent.');
    }

    return printTime(domains);
  }

  const solutions = [];
  search(domains, solutions);

  if (!solutions.length) {
    throw new Error('No single-loop repair exists.');
  }

  for (const solution of solutions) {
    validateLoop(solution);
  }

  if (solutions.length > 1) {
    console.error('First repair:\n' + renderBoard(solutions[0]));
    console.error('Second repair:\n' + renderBoard(solutions[1]));

    throw new Error(
      'Multiple valid repairs found. Print times: ' +
      solutions.map(printTime).join(', ')
    );
  }

  console.error('Verified unique single-loop repair.');
  return printTime(solutions[0]);
}


console.log('Part 1:', solve(input, 1));
console.log('Part 2:', solve(input, 2));