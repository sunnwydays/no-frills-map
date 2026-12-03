import test from "node:test";
import assert from "node:assert/strict";
import { initial, isShoppingStop } from "../src/layout.js";
import { spots, spotText } from "../src/spots.js";
import { buildIndex, search, bestMatch } from "../src/items.js";

const byId = new Map(initial.fixtures.map((f) => [f.id, f]));
const index = buildIndex(initial.fixtures);

test("every spot belongs to a shopping stop and fits along it", () => {
  for (const [id, list] of Object.entries(spots)) {
    const f = byId.get(id);
    assert.ok(f && isShoppingStop(f), id);
    for (const s of list) {
      assert.ok(s.goods, id);
      if (!s.at) continue;
      const len = s.face ? (/north|south/.test(s.face) ? f.w : f.h) : Math.max(f.w, f.h);
      assert.ok(s.at[0] >= 0 && s.at[0] < s.at[1] && s.at[1] <= len + 0.01, `${id}: ${s.goods}`);
    }
  }
});

test("a spot reads as a place along its fixture", () => {
  const aisle = byId.get("aisle4-south"),
    len = aisle.w;
  assert.equal(spotText(aisle, { at: [0, 2], shelf: "top" }), "At the natural foods end · top shelf");
  assert.equal(spotText(aisle, { at: [len - 5, len - 4] }), "About 4 steps from the freezer end");
  assert.equal(
    spotText(byId.get("veg"), { face: "north", side: "facing the bread", shelf: "bottom" }),
    "Facing the bread · bottom shelf",
  );
});

test("search says where in a fixture a spot's goods are", () => {
  const hit = search(index, "hot dogs")[0];
  assert.deepEqual(hit.ids, ["meat"]);
  assert.match(hit.where.meat, /staff door end/);
});

test("goods the store doesn't sell say so", () => {
  assert.ok(search(index, "fish sauce")[0].notSold);
  assert.ok(bestMatch(index, "food coloring").notSold);
  assert.ok(!search(index, "soy sauce")[0].notSold);
});

test("every spot photo has a web copy", async () => {
  const { existsSync } = await import("node:fs");
  for (const list of Object.values(spots))
    for (const { photo } of list)
      if (photo) assert.ok(existsSync("src/reference/" + photo.replace(".jpg", ".webp")), photo);
});

test("a trip walks to the spot's stretch of a fixture, not just anywhere along it", async () => {
  const { plan } = await import("../src/route.js");
  const lane = byId.get("aisle4-north"),
    stopAt = (entry) => plan(initial, [entry]).order[0].point[0] - lane.x;
  const tacos = search(index, "taco kits")[0];
  assert.deepEqual(tacos.at["aisle4-north"], { at: [0, 2.5] });
  assert.ok(stopAt({ id: "aisle4-north", ...tacos.at["aisle4-north"] }) <= 2);
  assert.ok(stopAt({ id: "aisle4-north", at: [9.5, 12.6] }) >= 10.5);
  // Without a spot, the stop stays mid-aisle.
  assert.ok(Math.abs(stopAt("aisle4-north") - lane.w / 2) <= 0.5);
  // Two items in different spots of one fixture are two stops.
  const trip = plan(initial, [{ id: "meat", at: [0, 5.5] }, { id: "meat", at: [16.5, 20] }]);
  assert.equal(trip.order.length, 2);
});
