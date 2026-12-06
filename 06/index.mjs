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


function findLightCoordinates(
  input,
  targetId = "2026",
  anchors = {
    "1": [47, 30],
    "2": [29, 59],
    "3": [56, 35],
  }
) {
  const graph = new Map();

  function addLight(id) {
    if (!graph.has(id)) graph.set(id, new Set());
  }

  // Build an undirected graph.
  for (const line of input.split(/\r?\n/)) {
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

  targetId = String(targetId);

  if (!graph.has(targetId)) {
    throw new Error(`Light ${targetId} not found`);
  }

  const width = Math.sqrt(graph.size);

  if (!Number.isInteger(width) || width < 2) {
    throw new Error("Expected a square grid with at least 2 rows");
  }

  const side = width - 1;

  const corners = [...graph.keys()].filter(
    id => graph.get(id).size === 2
  );

  if (corners.length !== 4) {
    throw new Error(`Expected 4 corners, found ${corners.length}`);
  }

  function bfs(start) {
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

  // Pick two adjacent corners as temporary (0, 0) and (side, 0).
  const cornerA = corners[0];
  const distancesA = bfs(cornerA);

  const cornerB = corners.find(
    id => id !== cornerA && distancesA.get(id) === side
  );

  if (cornerB === undefined) {
    throw new Error("Could not find adjacent corners");
  }

  const distancesB = bfs(cornerB);
  const positions = new Map();

  for (const id of graph.keys()) {
    const distanceA = distancesA.get(id);
    const distanceB = distancesB.get(id);

    // distanceA = x + y
    // distanceB = side - x + y
    const x = (distanceA - distanceB + side) / 2;
    const y = distanceA - x;

    positions.set(id, [x, y]);
  }

  const anchorEntries = Object.entries(anchors);

  if (anchorEntries.length === 0) {
    throw new Error("At least one anchor is required");
  }

  for (const [id] of anchorEntries) {
    if (!positions.has(id)) {
      throw new Error(`Anchor light ${id} not found`);
    }
  }

  // Swapping axes and choosing their signs covers all 8 orientations.
  for (const swap of [false, true]) {
    for (const signX of [1, -1]) {
      for (const signY of [1, -1]) {
        function orient([x, y]) {
          return swap
            ? [signX * y, signY * x]
            : [signX * x, signY * y];
        }

        const [firstId, [anchorX, anchorY]] = anchorEntries[0];
        const [firstX, firstY] = orient(positions.get(firstId));

        const offsetX = anchorX - firstX;
        const offsetY = anchorY - firstY;

        const matches = anchorEntries.every(([id, [expectedX, expectedY]]) => {
          const [x, y] = orient(positions.get(id));

          return (
            x + offsetX === expectedX &&
            y + offsetY === expectedY
          );
        });

        if (matches) {
          const [x, y] = orient(positions.get(targetId));
          return [x + offsetX, y + offsetY];
        }
      }
    }
  }

  throw new Error("No orientation matches the supplied anchors");
}


console.log(findMiddleLight(input));

console.log(findLightCoordinates(input).join(","));