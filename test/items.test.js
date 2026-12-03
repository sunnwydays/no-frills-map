import test from "node:test";
import assert from "node:assert/strict";
import { initial, isShoppingStop } from "../src/layout.js";
import { extra, buildIndex, search, bestMatch, goodsOf, regularSpots, splitList } from "../src/items.js";

const index = buildIndex(initial.fixtures);
const top = (q) => search(index, q)[0];

test("every hand-mapped id is a real shopping stop", () => {
  const stops = new Set(initial.fixtures.filter(isShoppingStop).map((f) => f.id));
  for (const [name, ids] of extra)
    for (const id of ids.split(" ")) assert.ok(stops.has(id), `${name}: ${id}`);
});

test("every listed good can be found by its own name", () => {
  for (const f of initial.fixtures.filter(isShoppingStop))
    for (const g of goodsOf(f))
      assert.ok(
        search(index, g, 50).some((hit) => hit.ids.includes(f.id)),
        `${f.id}: ${g}`,
      );
});

test("common searches land on the right fixture", () => {
  const cases = {
    "oat milk": "aisle1-south",
    eggs: "dairy",
    egg: "dairy",
    kleenex: "aisle5-north",
    ketchup: "aisle3-south",
    "toilet paper": "aisle5-north",
    "peanut butter": "aisle1-north",
    tomatoes: "veg",
    strawberry: "produce-fridge",
    "Haagen-Dazs": "freezer",
    coffee: "aisle1-south",
    "dog food": "aisle5-south",
    "rotisserie chicken": "hot",
    "chicken breast": "meat",
    cereal: "aisle0",
    "mac & cheese": "aisle4-south",
    "Chapman’s": "freezer",
    rice: "aisle4-south",
    "frozen pizza": "freezer-meals",
    fries: "freezer-meals",
    shrimp: "seafood",
    clementines: "citrus",
    oranges: "produce",
    tomato: "veg",
  };
  for (const [q, id] of Object.entries(cases))
    assert.ok(top(q)?.ids.includes(id), `${q} → ${JSON.stringify(top(q))}`);
});

test("the matched word is reported, so brands show as typed", () => {
  assert.equal(top("kleenex").term, "Kleenex");
  assert.equal(top("kleenex").name, "Bathroom tissue");
});

test("a half-typed word still matches", () => {
  assert.ok(top("ketch")?.ids.includes("aisle3-south"));
  assert.ok(top("bluebe")?.ids.includes("produce-fridge"));
});

test("chips are in every place that stocks them", () => {
  const chips = top("chips");
  assert.equal(chips.term, "Chips");
  for (const id of ["chips-bars", "aisle6-north", "aisle7"]) assert.ok(chips.ids.includes(id), id);
});

test("nonsense and blank queries find nothing", () => {
  assert.deepEqual(search(index, "zzqx"), []);
  assert.deepEqual(search(index, "   "), []);
});

test("fixtures missing from the layout are left out", () => {
  const small = buildIndex(initial.fixtures.filter((f) => f.id !== "aisle3-south"));
  assert.ok(!search(small, "ketchup").some((hit) => hit.ids.includes("aisle3-south")));
});

test("a trip skips sale spots unless an item is sold nowhere else", () => {
  assert.deepEqual(regularSpots(top("milk").ids), ["dairy-right"]);
  assert.deepEqual(regularSpots(top("frozen meals").ids), ["freezer-meals"]);
  assert.deepEqual(regularSpots(top("microwave meals").ids), ["case"]);
});

test("a pasted list splits on commas and lines", () => {
  assert.deepEqual(splitList(" milk, eggs\n\nbread ;oat milk,"), ["milk", "eggs", "bread", "oat milk"]);
});

test("a bulleted line is one item without its bullet", () => {
  assert.deepEqual(splitList("- fish sauce\n* shrimp, frozen\n1. limes"), [
    "fish sauce",
    "shrimp, frozen",
    "limes",
  ]);
});

test("a list line finds its item through amounts, brands and extra words", () => {
  const cases = {
    // That brand sits in the sale freezer, per Sunny.
    "Marina del Rey wild argentinian shrimp, frozen": "case",
    "6 lime": "produce",
    "2 lb grapes": "produce-fridge",
    "rice vinegar": "aisle4-south",
    "hoisin sauce": "aisle4-south",
    "Unsweetened shredded coconut": "aisle2-north",
    "frozen edamame": "freezer",
    "egg noodles": "aisle4-north",
    "crackers": "aisle2-south",
    "bagels": "bread",
  };
  for (const [entry, id] of Object.entries(cases))
    assert.ok(bestMatch(index, entry)?.ids.includes(id), entry);
});

test("a sale end cap counts only for goods sold nowhere else", () => {
  // Pasta sauce is on aisle 1's sale end cap now and then, but always in aisle 4.
  assert.deepEqual(bestMatch(index, "pasta sauce").ids, ["aisle4-north"]);
  // Knives are only ever on the end cap.
  assert.deepEqual(bestMatch(index, "kitchen knives").ids, ["aisle4-north"]);
  assert.deepEqual(bestMatch(index, "avocados").ids, ["produce"]);
  // Ground beef is in the sale case only some weeks.
  assert.deepEqual(regularSpots(bestMatch(index, "ground beef").ids), ["meat"]);
});
