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
  const aisle = byId.get("aisle4-north"),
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
  const lane = byId.get("aisle4-south"),
    stopAt = (entry) => plan(initial, [entry]).order[0].point[0] - lane.x;
  const tacos = search(index, "taco kits")[0];
  assert.deepEqual(tacos.at["aisle4-south"], { at: [0, 2.9] });
  assert.ok(stopAt({ id: "aisle4-south", ...tacos.at["aisle4-south"] }) <= 2);
  assert.ok(stopAt({ id: "aisle4-south", at: [11, 14.6] }) >= 12);
  // Without a spot, the stop stays mid-aisle.
  assert.ok(Math.abs(stopAt("aisle4-south") - lane.w / 2) <= 0.5);
  // Two items in different spots of one fixture are two stops.
  const trip = plan(initial, [{ id: "meat", at: [0, 5.5] }, { id: "meat", at: [16.5, 20] }]);
  assert.equal(trip.order.length, 2);
});

test("a spot's stretch is drawn along the fixture's long side, or along its face", async () => {
  const { spotRect } = await import("../src/spots.js");
  const flat = { w: 10, h: 2 },
    tall = { w: 1.8, h: 12 };
  assert.deepEqual(spotRect(flat, { at: [2, 5] }), { x: 2, y: 0, w: 3, h: 2 });
  assert.deepEqual(spotRect(tall, { at: [2, 5] }), { x: 0, y: 2, w: 1.8, h: 3 });
  assert.deepEqual(spotRect(flat, { at: [1, 3], face: "south" }), { x: 1, y: 1.5, w: 2, h: 0.5 });
  assert.deepEqual(spotRect(flat, { at: [0, 1], face: "east" }), { x: 9.5, y: 0, w: 0.5, h: 1 });
  assert.deepEqual(spotRect(flat, { at: [0, 1], face: "north" }), { x: 0, y: 0, w: 1, h: 0.5 });
});

test("dividers fall between spots, not through shelves of one stretch", async () => {
  const { spotBreaks } = await import("../src/spots.js");
  const at = (id) => spotBreaks(byId.get(id)).map((b) => b.at);
  // Asian sauces' three shelves are one stretch; the end cap sits within Knorr's.
  assert.deepEqual(at("aisle4-south"), [2.9, 7, 11]);
  // Dried pasta runs through the knives end cap.
  assert.deepEqual(at("aisle4-north"), [4.6, 9.3]);
  assert.deepEqual(at("meat"), [5.5, 7.5, 10, 13, 14.5, 16.5]);
});

test("end caps named in an aisle's spots mark the end of the shelf run beside it", async () => {
  const { endCaps } = await import("../src/spots.js");
  const caps = endCaps(initial.fixtures).map((c) => c.id + " " + c.at.join("-"));
  // Knives (aisle 4 north) on run 4's natural foods end, chocolates on run 0's, baking on run 1's freezer end.
  assert.deepEqual(caps.sort(), ["shelf0 0-0.6", "shelf1 0-0.6", "shelf1 14-14.6", "shelf4 0-0.6", "shelf6 14-14.6"]);
});
