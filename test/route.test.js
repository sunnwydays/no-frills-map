import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  inside,
  fits,
  ramp,
  entrance,
  isLane,
  isShoppingStop,
  innerWall,
  aisleGap,
} from "../src/layout.js";
import { plan } from "../src/route.js";

test("every starter fixture fits the U and can be reached on one trip", () => {
  const { shape, fixtures } = initial;
  assert.ok(fixtures.every((f) => fits(shape, f)));
  const ids = fixtures.filter(isShoppingStop).map((f) => f.id);
  const route = plan(initial, ids);
  assert.deepEqual(new Set(route.order.map((stop) => stop.id)), new Set(ids));
  route.path.forEach(([x, y], i) => {
    assert.ok(inside(shape, x, y));
    assert.ok(
      !fixtures.some(
        (f) =>
          !isLane(f) &&
          x >= f.x &&
          x <= f.x + f.w &&
          y >= f.y &&
          y <= f.y + f.h,
      ),
    );
    if (i)
      assert.equal(
        Math.abs(x - route.path[i - 1][0]) + Math.abs(y - route.path[i - 1][1]),
        0.5,
      );
  });
});
test("a blocked hall produces an unreachable result", () => {
  const wall = {
    id: "wall",
    x: initial.shape.left + 1,
    y: initial.shape.height - initial.shape.bridge,
    w: 1,
    h: initial.shape.bridge,
  };
  assert.ok(
    plan({ ...initial, fixtures: [...initial.fixtures, wall] }, ["dairy"])
      .error,
  );
});

test("the right wing widens above its two-step offset", () => {
  const s = initial.shape,
    x = innerWall(s) - 1;
  assert.equal(inside(s, x, s.offsetDepth - 0.5), true);
  assert.equal(inside(s, x, s.offsetDepth + 0.5), false);
  assert.equal(fits(s, { x, y: s.offsetDepth - 0.5, w: 1, h: 1 }), false);
});
test("checkout can only be entered from the left side of the horizontal ramp", () => {
  const s = initial.shape,
    r = ramp(s),
    trip = plan(initial, ["aisle7"]);
  const entry = trip.path.findIndex(
    ([x, y]) => x >= r.mouth && x <= r.end && y >= r.top && y <= r.bottom,
  );
  assert.ok(entry > 0);
  assert.ok(trip.path[entry - 1][0] < r.mouth);
  const barrier = {
    id: "closed",
    x: r.mouth - 0.5,
    y: r.top,
    w: 1,
    h: r.bottom - r.top,
  };
  assert.ok(
    plan({ ...initial, fixtures: [...initial.fixtures, barrier] }, ["aisle7"])
      .error,
  );
});

test("perimeter cases meet along the bottom, the freezer wall and the produce wall", () => {
  const { width, height, leftHeight } = initial.shape;
  const get = (id) => initial.fixtures.find((f) => f.id === id);
  const meat = get("meat"),
    dairy = get("dairy"),
    freezer = get("freezer"),
    produce = get("produce-wall"),
    chilled = get("produce-fridge");
  assert.equal(meat.x, 0);
  // A staff door sits flush against the bottom wall between the meat and dairy cases.
  const door = get("staff-meat");
  assert.equal(meat.x + meat.w, door.x);
  assert.equal(door.x + door.w, dairy.x);
  assert.equal(door.y + door.h, height);
  // Dairy & juice, then frozen seafood, run on to the freezer wall.
  const rightDairy = get("dairy-right"),
    seafood = get("seafood"),
    meals = get("freezer-meals");
  assert.ok(Math.abs(rightDairy.x - dairy.x - dairy.w - 3) < 1e-8);
  assert.ok(Math.abs(rightDairy.x + rightDairy.w - seafood.x) < 1e-8);
  assert.ok(Math.abs(seafood.x + seafood.w - freezer.x) < 1e-8);
  // Bottled water, then the freezer wall's two halves, run from the ramp's railing to the bottom wall.
  const water = get("water");
  for (const f of [water, freezer, meals]) assert.equal(f.x + f.w, width);
  assert.equal(water.y, ramp(initial.shape).face);
  assert.ok(Math.abs(water.y + water.h - freezer.y) < 1e-8);
  assert.equal(freezer.y + freezer.h, meals.y);
  for (const f of [meat, dairy, seafood, meals]) assert.equal(f.y + f.h, height);
  assert.equal(produce.x, 0);
  assert.equal(chilled.x, 0);
  assert.equal(produce.y, height - leftHeight);
  assert.equal(produce.y + produce.h, chilled.y);
  assert.ok(Math.abs(chilled.y + chilled.h - meat.y) < 1e-8);
});
test("wall stops use the shopping face and employee doors are never stops", () => {
  const ids = [
    "dairy",
    "meat",
    "freezer",
    "produce-wall",
    "produce-fridge",
    "staff-bridge",
    "staff-meat",
  ];
  const route = plan(initial, ids);
  assert.equal(route.order.length, 5);
  for (const {
    id,
    point: [x, y],
  } of route.order) {
    const f = initial.fixtures.find((f) => f.id === id);
    if (f.face === "north") assert.ok(y < f.y && x >= f.x && x <= f.x + f.w);
    if (f.face === "west") assert.ok(x < f.x && y >= f.y && y <= f.y + f.h);
    if (f.face === "east")
      assert.ok(x > f.x + f.w && y >= f.y && y <= f.y + f.h);
  }
});

test("shoppers enter both recessed bays to collect misc items and stop before staff doors", () => {
  const trip = plan(initial, [
    "misc",
    "misc-dairy",
    "staff-dairy",
    "staff-bridge",
  ]);
  assert.equal(trip.order.length, 2);
  for (const stop of trip.order) {
    const [x, y] = stop.point;
    if (stop.id === "misc") {
      assert.ok(x >= 26 && x <= 29 && y >= 19.5 && y < 23);
    } else {
      assert.ok(x >= 36.9 && x <= 39.9 && y > 33 && y < 36.5);
    }
  }
  for (const [x, y] of [
    [25.5, 21],
    [29.5, 21],
    [35.5, 36],
    [40.5, 36],
    [38, 37.5],
  ])
    assert.equal(inside(initial.shape, x, y), false);
  for (const [x, y] of [
    [27.5, 21],
    [38.5, 36],
  ])
    assert.equal(inside(initial.shape, x, y), true);
});

test("numbered aisles are the lanes between shelf runs, stopped at mid-aisle", () => {
  const get = (id) => initial.fixtures.find((f) => f.id === id);
  for (let i = 0; i < 8; i++) {
    const split = i && i < 7,
      north = get("aisle" + i + (split ? "-north" : "")),
      south = get("aisle" + i + (split ? "-south" : "")),
      shelf = get("shelf" + i),
      below = i ? get("shelf" + (i - 1)) : get("dairy");
    // Aisle 0's lane is the north half of its space, the rest open floor; aisle 7's is all of its space.
    if (i) assert.ok(Math.abs(south.y + south.h - below.y) < 1e-8);
    else assert.ok(Math.abs(below.y - north.y - 2 * north.h) < 0.02);
    if (i === 7) {
      assert.equal(shelf, undefined);
      assert.ok(Math.abs(south.y - ramp(initial.shape).face) < 0.02);
    } else {
      assert.ok(Math.abs(north.y - shelf.y - shelf.h) < 1e-8);
      assert.equal(isShoppingStop(shelf), false);
    }
    if (split) {
      assert.ok(Math.abs(north.y + north.h - south.y) < 1e-8);
      assert.ok(Math.abs(north.h + south.h - aisleGap) < 0.02);
    }
    for (const lane of new Set([north, south])) {
      const [stop] = plan(initial, [lane.id]).order,
        [x, y] = stop.point;
      assert.ok(y > lane.y && y < lane.y + lane.h);
      assert.ok(Math.abs(x - lane.x - lane.w / 2) <= 0.5);
    }
  }
});

test("aisle 0 and the gap up to chips & bars are a step wider than an aisle, aisle 7 a step narrower", () => {
  const get = (id) => initial.fixtures.find((f) => f.id === id),
    gap = (a, b) => b.y - a.y - a.h,
    near = (a, b, by = 0.03) => assert.ok(Math.abs(a - b) < by, `${a} vs ${b}`);
  near(gap(get("shelf0"), get("dairy")), aisleGap + 1);
  near(gap(get("chips-bars"), get("shelf6")), aisleGap + 1);
  // The railing snaps to the route grid, so this one is looser.
  near(get("shelf6").y - ramp(initial.shape).face, aisleGap - 1, 0.2);
});

test("the walk in follows the entrance ramp and turns into the store at its opening", () => {
  const e = entrance(initial.shape),
    { path } = plan(initial, ["apples"]);
  for (const [x, y] of path)
    if (y < e.front && x <= e.end) assert.ok(y <= e.low || x <= e.right, `crossed the ramp wall at ${x}, ${y}`);
  assert.ok(path.some(([x, y]) => y < e.front && x <= e.right), "never used the opening");
});

test("an item sold in several places is collected at whichever comes first", () => {
  const trip = plan(initial, ["produce-wall", ["aisle6-south", "dairy-right"], "dairy-right"]);
  assert.equal(trip.order.length, 2);
  const [first, second] = trip.order;
  assert.deepEqual(first, { ...first, id: "produce-wall", covers: [0] });
  assert.deepEqual(second, { ...second, id: "dairy-right", covers: [1, 2] });
});

test("the stop order is chosen for the shortest walk, not the nearest next stop", () => {
  // Nearest-next zig-zags through aisles 2, 3, the freezer, aisle 4 and back down to seafood; 175 steps, against 163 for the best order.
  const trip = plan(initial, [
    "apples",
    "produce-wall",
    "aisle2-north",
    "aisle3-south",
    "freezer",
    "aisle4-south",
    "seafood",
  ]);
  assert.ok(trip.length <= 163);
  assert.equal(trip.order.length, 7);
});
