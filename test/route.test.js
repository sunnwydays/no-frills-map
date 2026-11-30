import test from "node:test";
import assert from "node:assert/strict";
import { initial, inside, fits } from "../src/layout.js";
import { plan } from "../src/route.js";

test("every starter fixture fits the U and can be reached on one trip", () => {
  const { shape, fixtures } = initial;
  assert.ok(fixtures.every((f) => fits(shape, f)));
  const ids = fixtures.map((f) => f.id);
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
  const wall = { id: "wall", x: 15, y: 23, w: 1, h: 7 };
  assert.ok(
    plan({ ...initial, fixtures: [...initial.fixtures, wall] }, ["dairy"])
      .error,
  );
});
