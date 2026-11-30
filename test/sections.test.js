import test from "node:test";
import assert from "node:assert/strict";
import { initial, isShoppingStop } from "../src/layout.js";
import {
  sections,
  sectionOf,
  fixturesIn,
  aislesIn,
  sectionBox,
} from "../src/sections.js";

test("every section names real fixtures and frames a non-empty box", () => {
  const ids = new Set(initial.fixtures.map((f) => f.id));
  for (const sec of sections) {
    for (const id of sec.ids ?? []) assert.ok(ids.has(id), `${sec.id}: ${id}`);
    const [, , w, h] = sectionBox(sec, initial);
    assert.ok(w > 0 && h > 0, sec.id);
  }
});

test("each aisle lane belongs to the aisles section and aisles 0 to 7 are listed", () => {
  const aisles = sections.find((s) => s.aisles);
  for (const f of initial.fixtures.filter((f) => f.aisle !== undefined))
    assert.equal(sectionOf(f), aisles);
  assert.deepEqual(
    aislesIn(initial.fixtures).map((a) => a.n),
    [0, 1, 2, 3, 4, 5, 6, 7],
  );
});

test("a fixture added in the editor falls back to its category's section", () => {
  const added = { id: "new", category: "Frozen", kind: "Freezer", x: 0, y: 0, w: 1, h: 1 };
  const frozen = sections.find((s) => s.id === "frozen");
  assert.equal(sectionOf(added), frozen);
  assert.ok(fixturesIn(frozen, [...initial.fixtures, added]).includes(added));
});

test("no shopping stop sits in two sections", () => {
  for (const f of initial.fixtures.filter(isShoppingStop)) {
    const homes = sections.filter((s) => fixturesIn(s, initial.fixtures).includes(f));
    assert.ok(homes.length <= 1, f.id);
  }
});
