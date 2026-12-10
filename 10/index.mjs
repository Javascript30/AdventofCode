import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');

const DIRECTIONS = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
];

// ---------- Parse each robot's separate maze ----------

function parseRegion(text) {
  const grid = text.split('\n');
  const height = grid.length;
  const width = grid[0].length;

  if (grid.some(row => row.length !== width)) {
    throw new Error('Region is not rectangular.');
  }

  const size = width * height;
  const visited = new Uint8Array(size);
  const mazes = [];

  function neighbors(position) {
    const x = position % width;
    const y = Math.floor(position / width);
    const result = [];

    for (const [dx, dy] of DIRECTIONS) {
      const nx = x + dx;
      const ny = y + dy;

      if (
        nx >= 0 && nx < width &&
        ny >= 0 && ny < height &&
        grid[ny][nx] !== '#'
      ) {
        result.push(ny * width + nx);
      }
    }

    return result;
  }

  for (let seed = 0; seed < size; seed++) {
    const y = Math.floor(seed / width);
    const x = seed % width;

    if (visited[seed] || grid[y][x] === '#') continue;

    const cells = [seed];
    visited[seed] = 1;

    const robots = [];
    const shelters = [];

    for (let head = 0; head < cells.length; head++) {
      const position = cells[head];
      const tile = grid[Math.floor(position / width)][position % width];

      if (tile === '@') robots.push(position);
      if (tile === 'S') shelters.push(position);

      for (const next of neighbors(position)) {
        if (visited[next]) continue;

        visited[next] = 1;
        cells.push(next);
      }
    }

    // An empty connected component cannot affect any robot.
    if (robots.length === 0) continue;

    if (robots.length !== 1 || shelters.length !== 1) {
      throw new Error(
        'This optimized solver requires one robot and one shelter ' +
        'per occupied connected component.'
      );
    }

    const localId = new Map(
      cells.map((position, index) => [position, index])
    );

    const count = cells.length;

    const next = DIRECTIONS.map(() => new Int32Array(count));
    const reverse = DIRECTIONS.map(() =>
      Array.from({ length: count }, () => [])
    );

    for (let position = 0; position < count; position++) {
      const global = cells[position];
      const cx = global % width;
      const cy = Math.floor(global / width);

      for (let d = 0; d < 4; d++) {
        const [dx, dy] = DIRECTIONS[d];
        const nx = cx + dx;
        const ny = cy + dy;

        let target = position;

        if (
          nx >= 0 && nx < width &&
          ny >= 0 && ny < height
        ) {
          const neighbor = localId.get(ny * width + nx);

          if (neighbor !== undefined) {
            target = neighbor;
          }
        }

        next[d][position] = target;
        reverse[d][target].push(position);
      }
    }

    const start = localId.get(robots[0]);
    const goal = localId.get(shelters[0]);

    // Shortest distance from each tile to this maze's shelter.
    const distance = new Int32Array(count);
    distance.fill(-1);
    distance[goal] = 0;

    const queue = new Int32Array(count);
    let head = 0;
    let tail = 0;
    queue[tail++] = goal;

    while (head < tail) {
      const current = queue[head++];

      for (let d = 0; d < 4; d++) {
        for (const previous of reverse[d][current]) {
          if (distance[previous] !== -1) continue;

          distance[previous] = distance[current] + 1;
          queue[tail++] = previous;
        }
      }
    }

    mazes.push({ count, start, goal, next, reverse, distance });
  }

  return mazes;
}

// ---------- Exact distances for a pair of robots ----------

function buildPairTable(a, b, i, j) {
  const size = a.count * b.count;
  const distance = new Int32Array(size);
  distance.fill(-1);

  const goal = a.goal * b.count + b.goal;
  distance[goal] = 0;

  const queue = new Int32Array(size);
  let head = 0;
  let tail = 0;
  queue[tail++] = goal;

  // Reverse BFS: find states that can reach the pair of shelters.
  while (head < tail) {
    const state = queue[head++];
    const pa = Math.floor(state / b.count);
    const pb = state % b.count;
    const nextDistance = distance[state] + 1;

    for (let d = 0; d < 4; d++) {
      for (const previousA of a.reverse[d][pa]) {
        for (const previousB of b.reverse[d][pb]) {
          const previous = previousA * b.count + previousB;

          if (distance[previous] !== -1) continue;

          distance[previous] = nextDistance;
          queue[tail++] = previous;
        }
      }
    }
  }

  return { i, j, width: b.count, distance };
}

// ---------- Priority queue for A* ----------

class MinHeap {
  constructor() {
    this.items = [];
  }

  get size() {
    return this.items.length;
  }

  less(a, b) {
    // Prefer smaller f; break ties toward smaller remaining distance.
    return a.f < b.f || (a.f === b.f && a.h < b.h);
  }

  push(item) {
    const items = this.items;
    let index = items.length;
    items.push(item);

    while (index > 0) {
      const parent = (index - 1) >> 1;

      if (!this.less(item, items[parent])) break;

      items[index] = items[parent];
      index = parent;
    }

    items[index] = item;
  }

  pop() {
    const items = this.items;
    const result = items[0];
    const last = items.pop();

    if (items.length > 0) {
      let index = 0;

      while (true) {
        const left = index * 2 + 1;
        if (left >= items.length) break;

        const right = left + 1;
        let child = left;

        if (
          right < items.length &&
          this.less(items[right], items[left])
        ) {
          child = right;
        }

        if (!this.less(items[child], last)) break;

        items[index] = items[child];
        index = child;
      }

      items[index] = last;
    }

    return result;
  }
}

// ---------- Part 2 ----------

function solvePart2(mazes) {
  const count = mazes.length;

  if (count === 0) return 0;

  if (count === 1) {
    return mazes[0].distance[mazes[0].start];
  }

  const pairs = [];
  const pairCount = count * (count - 1) / 2;

  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      console.log(
        `  Building pair ${pairs.length + 1}/${pairCount} ` +
        `(${mazes[i].count * mazes[j].count} states)`
      );

      pairs.push(buildPairTable(mazes[i], mazes[j], i, j));
    }
  }

  const start = mazes.map(maze => maze.start);

  // Two robots: the pair table already contains the exact answer.
  if (count === 2) {
    const pair = pairs[0];
    const answer = pair.distance[
      start[0] * pair.width + start[1]
    ];

    if (answer < 0) throw new Error('No broadcast solution exists.');
    return answer;
  }

  function heuristic(positions) {
    let result = 0;

    for (let i = 0; i < count; i++) {
      result = Math.max(
        result,
        mazes[i].distance[positions[i]]
      );
    }

    for (const pair of pairs) {
      const distance = pair.distance[
        positions[pair.i] * pair.width + positions[pair.j]
      ];

      // If even this pair cannot finish, the full state cannot finish.
      if (distance < 0) return Infinity;

      result = Math.max(result, distance);
    }

    return result;
  }

  const initialH = heuristic(start);

  if (!Number.isFinite(initialH)) {
    throw new Error('No broadcast solution exists.');
  }

  const heap = new MinHeap();
  const best = new Map();

  const startKey = start.join(',');
  best.set(startKey, 0);

  heap.push({
    positions: start,
    key: startKey,
    g: 0,
    h: initialH,
    f: initialH,
  });

  let expanded = 0;

  while (heap.size > 0) {
    const current = heap.pop();

    // Skip outdated entries.
    if (best.get(current.key) !== current.g) continue;

    if (current.h === 0) return current.g;

    expanded++;

    if (expanded % 100000 === 0) {
      console.log(
        `  Expanded ${expanded.toLocaleString()} states; ` +
        `queued ${heap.size.toLocaleString()}; ` +
        `current lower bound ${current.f}`
      );
    }

    for (let d = 0; d < 4; d++) {
      const positions = current.positions.map(
        (position, i) => mazes[i].next[d][position]
      );

      const key = positions.join(',');
      const g = current.g + 1;
      const previousBest = best.get(key);

      if (previousBest !== undefined && previousBest <= g) {
        continue;
      }

      const h = heuristic(positions);
      if (!Number.isFinite(h)) continue;

      best.set(key, g);
      heap.push({ positions, key, g, h, f: g + h });
    }
  }

  throw new Error('No broadcast solution exists.');
}

// ---------- Run both parts ----------

const normalized = input.replace(/\r/g, '').trim();

if (!normalized) {
  throw new Error('Input is empty.');
}

const regions = normalized.split(/\n[ \t]*\n(?:[ \t]*\n)*/);

let part1 = 1n;
let part2 = 1n;

for (let i = 0; i < regions.length; i++) {
  console.log(`\nRegion ${i + 1}/${regions.length}`);

  const mazes = parseRegion(regions[i]);

  console.log(
    `  ${mazes.length} robots; maze sizes: ` +
    mazes.map(maze => maze.count).join(', ')
  );

  const answer1 = mazes.reduce(
    (sum, maze) => sum + maze.distance[maze.start],
    0
  );

  part1 *= BigInt(answer1);
  console.log(`  Part 1 minimum: ${answer1}`);

  const timer = `Region ${i + 1} Part 2`;
  console.time(timer);

  const answer2 = solvePart2(mazes);

  console.timeEnd(timer);
  part2 *= BigInt(answer2);

  console.log(`  Part 2 minimum: ${answer2}`);
}

console.log(`\nPart 1: ${part1}`);
console.log(`Part 2: ${part2}`);
