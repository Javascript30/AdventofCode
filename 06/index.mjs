import { readFileSync } from 'node:fs';

const input = readFileSync(new URL('input.txt', import.meta.url), 'utf8');

function findMiddleLight(input) {
  const graph = new Map();

  function addLight(id) {
    if (!graph.has(id)) graph.set(id, new Set());
  }

  // Parse connections in both directions.
  for (const line of input.trim().split(/\r?\n/)) {
    if (!line.trim()) continue;

    const [left, right = ""] = line.trim().split("-");
    const id = left.trim();
    addLight(id);

    for (const neighbor of right.split(",").map(s => s.trim())) {
      if (!neighbor) continue;

      addLight(neighbor);
      graph.get(id).add(neighbor);
      graph.get(neighbor).add(id);
    }
  }

  if (graph.size === 1) {
    return graph.keys().next().value;
  }

  const corners = [...graph.keys()].filter(
    id => graph.get(id).size === 2
  );

  if (corners.length !== 4) {
    throw new Error(`Expected 4 corners, found ${corners.length}`);
  }

  function distancesFrom(start) {
    const distances = new Map([[start, 0]]);
    const queue = [start];

    for (let head = 0; head < queue.length; head++) {
      const current = queue[head];

      for (const neighbor of graph.get(current)) {
        if (distances.has(neighbor)) continue;

        distances.set(neighbor, distances.get(current) + 1);
        queue.push(neighbor);
      }
    }

    return distances;
  }

  const cornerDistances = corners.map(distancesFrom);

  for (const id of graph.keys()) {
    const distance = cornerDistances[0].get(id);

    if (
      distance !== undefined &&
      cornerDistances.every(distances => distances.get(id) === distance)
    ) {
      return id;
    }
  }

  throw new Error("No unique middle light found; check the grid input");
}

console.log(findMiddleLight(input));