import {
  doors,
  inside,
  isLane,
  isShoppingStop,
  serviceBays,
} from "./layout.js";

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
  let current = near(start);
  if (!cells[current])
    return {
      error: "The entrance is blocked. Move the fixture covering the doorway.",
    };
  // Each entry is a fixture id, or several ids when an item is sold in more than one place;
  // reaching any of them collects it. A stop reports which entries it collected in `covers`.
  const byId = new Map(fixtures.map((f) => [f.id, f]));
  let pending = ids
    .map((entry, n) => ({
      n,
      stops: [entry].flat().map((id) => byId.get(id)).filter(isShoppingStop),
    }))
    .filter((p) => p.stops.length);
  const path = [point(current)],
    order = [];
  do {
    const finish = !pending.length;
    const targets = new Map();
    if (finish) targets.set(near(end), "exit");
    else
      for (const f of new Set(pending.flatMap((p) => p.stops))) {
        for (let i = 0; i < cells.length; i++)
          if (cells[i]) {
            const [x, y] = point(i);
            const dx = Math.max(f.x - x, 0, x - f.x - f.w),
              dy = Math.max(f.y - y, 0, y - f.y - f.h);
            if (dx + dy > 0.51) continue;
            if (isLane(f)) {
              const along =
                f.w >= f.h
                  ? Math.abs(x - f.x - f.w / 2)
                  : Math.abs(y - f.y - f.h / 2);
              if (dx || dy || along > 0.5) continue;
            }
            if (f.face === "north" && !(dx === 0 && y < f.y)) continue;
            if (f.face === "south" && !(dx === 0 && y > f.y + f.h)) continue;
            if (f.face === "west" && !(dy === 0 && x < f.x)) continue;
            if (f.face === "east" && !(dy === 0 && x > f.x + f.w)) continue;
            targets.set(i, f.id);
          }
      }
    const parent = new Int32Array(cells.length).fill(-1),
      queue = [current];
    parent[current] = current;
    let hit;
    for (let n = 0; n < queue.length; n++) {
      const i = queue[n];
      if (targets.has(i)) {
        hit = i;
        break;
      }
      const neighbors = [i - cols, i + cols];
      if (i % cols) neighbors.push(i - 1);
      if (i % cols < cols - 1) neighbors.push(i + 1);
      for (const j of neighbors)
        if (cells[j] && parent[j] === -1) {
          parent[j] = i;
          queue.push(j);
        }
    }
    if (hit === undefined)
      return {
        error:
          "No open path. Check doorway clearance and gaps between fixtures.",
      };
    const segment = [];
    for (let j = hit; j !== current; j = parent[j]) segment.push(point(j));
    path.push(...segment.reverse());
    current = hit;
    if (finish) break;
    const id = targets.get(hit),
      covers = pending.filter((p) => p.stops.some((f) => f.id === id)).map((p) => p.n);
    order.push({ id, point: point(hit), covers });
    pending = pending.filter((p) => !covers.includes(p.n));
  } while (true);
  return { path, order, length: (path.length - 1) / 2 };
}
