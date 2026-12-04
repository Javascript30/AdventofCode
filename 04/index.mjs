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

function fewestInstructions(input) {
  const barcode = input.replace(/\s+/g, "");
  const n = barcode.length;
  if (n === 0) return 0;

  const positions = [];
  const colors = [];

  for (let i = 0; i < n; i++) {
    if (barcode[i] !== "?") {
      positions.push(i);
      colors.push(barcode.charCodeAt(i));
    }
  }

  const seen = new Uint32Array(n);
  const assigned = new Uint8Array(n);

  for (let period = 1; period <= n; period++) {
    let valid = true;

    for (let i = 0; i < positions.length; i++) {
      const slot = positions[i] % period;

      if (seen[slot] !== period) {
        seen[slot] = period;
        assigned[slot] = colors[i];
      } else if (assigned[slot] !== colors[i]) {
        valid = false;
        break;
      }
    }

    if (valid) return period;
  }
}

console.log('Total required instructions:', totalInstructions(input));
console.log('Fewest required instructions:', fewestInstructions(input));