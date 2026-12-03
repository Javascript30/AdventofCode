import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');


function countSquares(input) {
  const grid = input.trim().split(/\r?\n/).map(row => row.trim());
  if (grid.length === 1 && grid[0] === "") return 0;

  const height = grid.length;
  const width = grid[0].length;

  if (grid.some(row => row.length !== width || /[^.#]/.test(row))) {
    throw new Error("Input must be a rectangular grid of '.' and '#'.");
  }

  let count = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (grid[y][x] !== "#") continue;

      const maxSide = Math.min(height - 1 - y, width - 1 - x);

      for (let side = 1; side <= maxSide; side++) {
        if (
          grid[y][x + side] === "#" &&
          grid[y + side][x] === "#" &&
          grid[y + side][x + side] === "#"
        ) {
          count++;
        }
      }
    }
  }

  return count;
}




function countTreesEveryAngle(input) {
  const grid = input.trim().split(/\r?\n/).map(row => row.trim());
  if (grid.length === 1 && grid[0] === "") return 0;

  const height = grid.length;
  const width = grid[0].length;

  if (grid.some(row => row.length !== width || /[^.#]/.test(row))) {
    throw new Error("Input must be a rectangular grid of '.' and '#'.");
  }

  const trees = [];
  const positions = new Set();

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (grid[y][x] === "#") {
        trees.push({ x, y });
        positions.add(y * width + x);
      }
    }
  }

  function hasTree(x, y) {
    return (
      x >= 0 && x < width &&
      y >= 0 && y < height &&
      positions.has(y * width + x)
    );
  }

  let count = 0;

  for (let i = 0; i < trees.length; i++) {
    const a = trees[i];

    for (let j = i + 1; j < trees.length; j++) {
      const b = trees[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;

      // This restriction counts each square exactly once.
      if (dx <= 0 || dy < 0) continue;

      // Rotate the side vector 90 degrees: (dx, dy) → (-dy, dx).
      if (
        hasTree(a.x - dy, a.y + dx) &&
        hasTree(b.x - dy, b.y + dx)
      ) {
        count++;
      }
    }
  }

  return count;
}


console.log('Squared away: ', countSquares(input));
console.log('Angled away: ', countTreesEveryAngle(input));
