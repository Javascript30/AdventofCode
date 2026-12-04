import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');

function totalInstructions(input) {
  const barcodes = input.trim().split(/\s+/).filter(Boolean);
  let total = 0;

  for (const barcode of barcodes) {
    for (let period = 1; period <= barcode.length; period++) {
      const colors = new Array(period);
      let valid = true;

      for (let i = 0; i < barcode.length; i++) {
        const color = barcode[i];
        if (color === "?") continue;

        const slot = i % period;

        if (colors[slot] === undefined) {
          colors[slot] = color;
        } else if (colors[slot] !== color) {
          valid = false;
          break;
        }
      }

      if (valid) {
        total += period;
        break;
      }
    }
  }

  return total;
}

console.log('Total required instructions:', totalInstructions(input));