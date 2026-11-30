import test from "node:test";
import assert from "node:assert/strict";
import { initial, inside, fits, ramp } from "../src/layout.js";
import { plan } from "../src/route.js";

test("every starter fixture fits the U and can be reached on one trip", () => {
  const { shape, fixtures } = initial;
  assert.ok(fixtures.every((f) => fits(shape, f)));
  const ids = fixtures.filter((f) => f.kind !== "Column").map((f) => f.id);
  const route = plan(initial, ids);
  assert.deepEqual(new Set(route.order.map((stop) => stop.id)), new Set(ids));
  route.path.forEach(([x, y], i) => {
    assert.ok(inside(shape, x, y));
    assert.ok(
      !fixtures.some(
        (f) => x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h,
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
    x: 15,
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
    x = s.width - s.right - 1;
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
