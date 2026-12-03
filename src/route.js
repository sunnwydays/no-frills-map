import {
  doors,
  inside,
  isLane,
  isShoppingStop,
  serviceBays,
} from "./layout.js";

// Up to this many list entries, the stop order is solved exactly; longer lists use greedy plus 2-opt.
const EXACT = 12;

// Each walkable cell is half a step wide. Stops can be approached from their marked shopping face or any exposed side.
// An aisle lane is open floor; its stop is the middle of the lane, where its goods sit on average.
export function plan({ shape: s, fixtures }, ids) {
  const cols = Math.ceil(s.width * 2),
    rows = Math.ceil((serviceBays(s)?.dairyBack ?? s.height) * 2);
  const cells = new Uint8Array(cols * rows);
  const point = (i) => [
    ((i % cols) + 0.5) / 2,
    (Math.floor(i / cols) + 0.5) / 2,
  ];
  const contains = (f, x, y) =>
    x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h;
  for (let i = 0; i < cells.length; i++) {
    const [x, y] = point(i);
    cells[i] =
      inside(s, x, y) && !fixtures.some((f) => !isLane(f) && contains(f, x, y));
  }
  const near = ([x, y]) => Math.floor(y * 2) * cols + Math.floor(x * 2);
  const { start, end } = doors(s);
  const first = near(start),
    exit = near(end);
  if (!cells[first])
    return {
      error: "The entrance is blocked. Move the fixture covering the doorway.",
    };
  // Each entry is a fixture id, or several ids when an item is sold in more than one place;
  // reaching any of them collects it. A stop reports which entries it collected in `covers`.
  // An id can also be { id, at, face }: a spot within the fixture (see spots.js), so the walk
  // goes to that part of it. Entries naming the same spot share one stop.
  const byId = new Map(fixtures.map((f) => [f.id, f])),
    stopOf = new Map();
  const toStop = (entry) => {
    const id = typeof entry === "string" ? entry : entry?.id,
      f = byId.get(id),
      at = typeof entry === "string" ? null : entry?.at;
    if (!isShoppingStop(f)) return null;
    const key = at ? `${id}@${at}@${entry.face ?? ""}` : id;
    if (!stopOf.has(key)) stopOf.set(key, at ? { ...f, at, spotFace: entry.face } : f);
    return stopOf.get(key);
  };
  const entries = ids
    .map((entry, n) => ({
      n,
      stops: [entry].flat().map(toStop).filter(Boolean),
    }))
    .filter((p) => p.stops.length);
  const stops = [...new Set(entries.flatMap((p) => p.stops))];

  // A spot narrows the pickup cells to the middle of its stretch of the fixture, measured along its
  // face (or the fixture's long side) from the west or north end, so the stop marks the middle of
  // that edge. If none are open, the whole fixture counts.
  const pickups = (f) => {
    const all = cellsBeside(f);
    if (!f.at) return all;
    const face = f.spotFace,
      flat = face ? face === "north" || face === "south" : f.w >= f.h,
      [from, to] = f.at;
    const mid = (from + to) / 2,
      off = (i) => {
        const [x, y] = point(i);
        return Math.abs((flat ? x - f.x : y - f.y) - mid);
      };
    const part = all.filter((i) => off(i) <= (to - from) / 2 + 0.5);
    if (!part.length) return all;
    const best = Math.min(...part.map(off));
    return part.filter((i) => off(i) <= best + 0.01);
  };
  const cellsBeside = (f) => {
    const found = [],
      face = f.spotFace ?? f.face;
    for (let i = 0; i < cells.length; i++)
      if (cells[i]) {
        const [x, y] = point(i);
        const dx = Math.max(f.x - x, 0, x - f.x - f.w),
          dy = Math.max(f.y - y, 0, y - f.y - f.h);
        if (dx + dy > 0.51) continue;
        if (isLane(f)) {
          // The middle of the lane, or of the spot's stretch of it.
          const mid = f.at ? (f.at[0] + f.at[1]) / 2 : Math.max(f.w, f.h) / 2,
            along = f.w >= f.h ? Math.abs(x - f.x - mid) : Math.abs(y - f.y - mid);
          if (dx || dy || along > 0.5) continue;
        }
        if (face === "north" && !(dx === 0 && y < f.y)) continue;
        if (face === "south" && !(dx === 0 && y > f.y + f.h)) continue;
        if (face === "west" && !(dy === 0 && x < f.x)) continue;
        if (face === "east" && !(dy === 0 && x > f.x + f.w)) continue;
        found.push(i);
      }
    return found;
  };
  // Breadth-first search from a set of cells; returns each cell's distance and its parent toward the sources.
  const flood = (sources) => {
    const dist = new Int32Array(cells.length).fill(-1),
      parent = new Int32Array(cells.length).fill(-1),
      queue = [...sources];
    for (const i of sources) {
      dist[i] = 0;
      parent[i] = i;
    }
    for (let n = 0; n < queue.length; n++) {
      const i = queue[n];
      const neighbors = [i - cols, i + cols];
      if (i % cols) neighbors.push(i - 1);
      if (i % cols < cols - 1) neighbors.push(i + 1);
      for (const j of neighbors)
        if (j >= 0 && j < cells.length && cells[j] && dist[j] === -1) {
          dist[j] = dist[i] + 1;
          parent[j] = i;
          queue.push(j);
        }
    }
    return { dist, parent };
  };
  const unreachable = {
    error: "No open path. Check doorway clearance and gaps between fixtures.",
  };

  // Node 0 is the entrance, 1..k the stops, k+1 the checkout. d[a][b] is the walk between their nearest cells.
  const sets = [[first], ...stops.map(pickups), [exit]];
  const floods = sets.map(flood);
  const d = sets.map((_, a) =>
    sets.map((to) => {
      let best = Infinity;
      for (const i of to)
        if (floods[a].dist[i] >= 0) best = Math.min(best, floods[a].dist[i]);
      return best;
    }),
  );
  const k = stops.length,
    last = k + 1;
  if (sets.some((set, a) => a && d[0][a] === Infinity)) return unreachable;

  const cover = stops.map((f) =>
    entries.reduce(
      (mask, p, e) => (p.stops.includes(f) ? mask | (1 << e) : mask),
      0,
    ),
  );
  const coverSet = (seq) => {
    const got = new Set();
    seq.forEach((a) =>
      entries.forEach((p, e) => p.stops.includes(stops[a - 1]) && got.add(e)),
    );
    return got;
  };

  // Greedy: always walk to the nearest stop that still collects something.
  const greedy = () => {
    const seq = [],
      left = new Set(entries.map((_, e) => e));
    let at = 0;
    while (left.size) {
      let pick = -1;
      for (let a = 1; a <= k; a++)
        if (
          entries.some((p, e) => left.has(e) && p.stops.includes(stops[a - 1])) &&
          (pick < 0 || d[at][a] < d[at][pick])
        )
          pick = a;
      seq.push(pick);
      entries.forEach((p, e) => p.stops.includes(stops[pick - 1]) && left.delete(e));
      at = pick;
    }
    return seq;
  };
  const cost = (seq) =>
    [0, ...seq, last].reduce((sum, a, i, all) => (i ? sum + d[all[i - 1]][a] : 0), 0);

  let seq;
  if (entries.length <= EXACT) {
    // Held-Karp over collected entries: best[mask][a] is the shortest walk that collected `mask` and stands at stop a.
    const full = (1 << entries.length) - 1;
    const best = Array.from({ length: full + 1 }, () => new Float64Array(k + 1).fill(Infinity));
    const prev = Array.from({ length: full + 1 }, () => new Int32Array(k + 1).fill(-1)),
      prevMask = Array.from({ length: full + 1 }, () => new Int32Array(k + 1));
    for (let a = 1; a <= k; a++) best[cover[a - 1]][a] = d[0][a];
    for (let mask = 1; mask <= full; mask++)
      for (let a = 1; a <= k; a++) {
        const here = best[mask][a];
        if (here === Infinity) continue;
        for (let b = 1; b <= k; b++) {
          const gain = cover[b - 1] & ~mask;
          if (!gain) continue;
          const next = mask | gain,
            total = here + d[a][b];
          if (total < best[next][b]) {
            best[next][b] = total;
            prev[next][b] = a;
            prevMask[next][b] = mask;
          }
        }
      }
    let end = 1;
    for (let a = 1; a <= k; a++)
      if (best[full][a] + d[a][last] < best[full][end] + d[end][last]) end = a;
    seq = [];
    for (let mask = full, a = end; a > 0; ) {
      seq.unshift(a);
      [mask, a] = [prevMask[mask][a], prev[mask][a]];
    }
  } else {
    // Greedy, then reverse any stretch of the visit order that shortens the walk.
    seq = greedy();
    for (let improved = true; improved; ) {
      improved = false;
      for (let i = 0; i < seq.length - 1; i++)
        for (let j = i + 1; j < seq.length; j++) {
          const tried = [...seq.slice(0, i), ...seq.slice(i, j + 1).reverse(), ...seq.slice(j + 1)];
          if (cost(tried) < cost(seq)) {
            seq = tried;
            improved = true;
          }
        }
    }
  }
  const fallback = greedy();
  if (cost(fallback) < cost(seq) || coverSet(seq).size < entries.length) seq = fallback;

  // Walk the chosen order: each leg goes to the nearest pickup cell of the next stop.
  let current = first;
  const path = [point(current)],
    order = [];
  let pending = entries;
  for (const a of [...seq, last]) {
    const targets = new Set(sets[a]);
    const { dist, parent } = flood([current]);
    let hit = -1,
      bestDist = Infinity;
    for (const i of targets)
      if (dist[i] >= 0 && dist[i] < bestDist) {
        bestDist = dist[i];
        hit = i;
      }
    if (hit < 0) return unreachable;
    const segment = [];
    for (let j = hit; j !== current; j = parent[j]) segment.push(point(j));
    path.push(...segment.reverse());
    current = hit;
    if (a === last) break;
    const f = stops[a - 1],
      covers = pending.filter((p) => p.stops.includes(f)).map((p) => p.n);
    order.push({ id: f.id, point: point(hit), covers });
    pending = pending.filter((p) => !covers.includes(p.n));
  }
  return { path, order, length: (path.length - 1) / 2 };
}
