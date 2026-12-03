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


console.log(countSquares(input));
