import test from "node:test";
import assert from "node:assert/strict";
import { initial } from "../src/layout.js";
import { buildIndex, bestMatch, regularSpots } from "../src/items.js";
import { parseCommand, findItems, nextText, leftText, respond, grammarFor } from "../src/voice.js";

const index = buildIndex(initial.fixtures),
  byId = new Map(initial.fixtures.map((f) => [f.id, f]));
// A trip item the way the page makes one from a typed entry.
function item(text) {
  const hit = bestMatch(index, text),
    ids = hit ? regularSpots(hit.ids) : [],
    where = hit?.where?.[ids[0]];
  return { key: text.toLowerCase(), text, ids, ...(where && { where }) };
}
const trip = ["Bananas", "Kraft dinner", "Kleenex", "Eggs", "Milk", "Frozen peas", "Peas"].map(item);
// Stops grouped by first place, in trip order: good enough for the text.
function stopsOf(trip) {
  const groups = new Map();
  for (const it of trip) groups.set(it.ids[0], [...(groups.get(it.ids[0]) ?? []), it]);
  return [...groups].map(([id, items]) => ({ id, items }));
}
const names = (found) => found.map((i) => trip[i].text);

test("commands parse", () => {
  assert.deepEqual(parseCommand("Got milk."), { type: "got", what: "milk" });
  assert.deepEqual(parseCommand("I've got the eggs"), { type: "got", what: "eggs" });
  assert.deepEqual(parseCommand("picked up some bananas"), { type: "got", what: "bananas" });
  assert.deepEqual(parseCommand("found milk and eggs"), { type: "got", what: "milk and eggs" });
  assert.deepEqual(parseCommand("Next"), { type: "here" });
  assert.deepEqual(parseCommand("got it"), { type: "here" });
  assert.deepEqual(parseCommand("okay, got them"), { type: "here" });
  assert.deepEqual(parseCommand("what's next?"), { type: "next" });
  assert.deepEqual(parseCommand("say that again"), { type: "repeat" });
  assert.deepEqual(parseCommand("Repeat"), { type: "repeat" });
  assert.deepEqual(parseCommand("What's left"), { type: "left" });
  assert.deepEqual(parseCommand("how many more"), { type: "left" });
  assert.equal(parseCommand("hello there"), null);
  assert.equal(parseCommand(""), null);
});

test("got finds the item by its words, plurals and synonyms", () => {
  assert.deepEqual(names(findItems(trip, "banana", index)), ["Bananas"]);
  assert.deepEqual(names(findItems(trip, "egg", index)), ["Eggs"]);
  // "tissues" isn't in the trip's words, but finds the same thing in the index as "Kleenex".
  assert.deepEqual(names(findItems(trip, "tissues", index)), ["Kleenex"]);
  // The longer name wins.
  assert.deepEqual(names(findItems(trip, "frozen peas", index)), ["Frozen peas"]);
  assert.deepEqual(names(findItems(trip, "peas", index)), ["Peas"]);
  assert.deepEqual(findItems(trip, "caviar", index), []);
});

test("got splits a list on and, but keeps mac and cheese whole", () => {
  assert.deepEqual(names(findItems(trip, "milk and eggs", index)), ["Milk", "Eggs"]);
  const mac = [item("Mac and cheese"), item("Milk")];
  assert.deepEqual(findItems(mac, "mac and cheese", index), [0]);
  assert.deepEqual(findItems(mac, "mac and cheese and milk", index), [0, 1]);
});

test("got prefers items not picked up yet", () => {
  const twice = [{ ...item("Milk"), got: true }, { ...item("Milk"), key: "milk 2" }];
  assert.deepEqual(findItems(twice, "milk", index), [1]);
});

test("next names the first stop with something left, with where to look", () => {
  const stops = stopsOf(trip);
  assert.equal(
    nextText(stops, byId),
    `Next, ${byId.get("produce").name}. bananas: end nearest the entrance, about 1 step from the west end.`,
  );
  const kd = stops.find((s) => s.id === "aisle4-south");
  assert.match(
    nextText([kd], byId),
    /^Next, Aisle 4, .+\. kraft dinner: at the natural foods end, bottom shelf\.$/,
  );
  const done = stops.map((s) => ({ ...s, items: s.items.map((it) => ({ ...it, got: true })) }));
  assert.match(nextText(done, byId), /Head to checkout/);
});

test("left counts what isn't picked up or not sold", () => {
  const t = [item("Milk"), { ...item("Eggs"), got: true }, { ...item("Fish sauce"), notSold: true }, item("Kleenex")];
  assert.equal(leftText(t), "2 left: milk and kleenex.");
  assert.match(leftText([{ ...item("Milk"), got: true }]), /Nothing left/);
});

test("respond ticks off, then says the next stop", () => {
  const stops = stopsOf(trip),
    ctx = { trip, stops, byId, index, last: "" };
  const r = respond(["got bananas"], ctx);
  assert.deepEqual(r.got, ["bananas"]);
  assert.match(r.say, /^Next, Aisle 4, /);
  // A later guess that parses wins over one that doesn't.
  assert.deepEqual(respond(["God milk", "got milk"], ctx).got, ["milk"]);
  assert.equal(respond(["repeat"], { ...ctx, last: "Hi." }).say, "Hi.");
  assert.match(respond(["what's left"], ctx).say, /^7 left: /);
  assert.match(respond(["got caviar"], ctx).say, /couldn't find caviar/);
  assert.match(respond(["banana bread recipe"], ctx).say, /^Sorry, I heard/);
  assert.equal(respond([], ctx).say, "I didn't hear anything.");
});

test("stop ends a session, and so does getting the last thing", () => {
  assert.deepEqual(parseCommand("Stop."), { type: "stop" });
  assert.deepEqual(parseCommand("okay I'm done"), { type: "stop" });
  assert.equal(parseCommand("done with milk").type, "got");
  const one = [item("Milk")],
    ctx = { trip: one, stops: stopsOf(one), byId, index, last: "" };
  assert.equal(respond(["stop"], ctx).end, true);
  const r = respond(["got milk"], ctx);
  assert.equal(r.end, true);
  assert.match(r.say, /Head to checkout/);
  assert.equal(respond(["got bananas"], { ...ctx, trip, stops: stopsOf(trip) }).end, false);
});

test("chatter that isn't a command is marked unknown", () => {
  const ctx = { trip, stops: stopsOf(trip), byId, index, last: "" };
  assert.equal(respond(["is this the line"], ctx).unknown, true);
  assert.equal(respond(["next"], ctx).unknown, undefined);
});

test("the offline grammar has each item with got, and the commands", () => {
  const g = grammarFor([item("Green onions"), item("2% milk")]);
  assert.ok(g.includes("got green onions"));
  assert.ok(g.includes("got 2% milk"));
  assert.ok(g.includes("what's left") && g.includes("stop") && g.includes("[unk]"));
});

test("a word from the name is enough", () => {
  const t = [item("Bananas"), item("Marina del Rey Argentinian shrimp"), item("Oat milk"), item("2% milk")];
  assert.deepEqual(findItems(t, "shrimp", index), [1]);
  assert.deepEqual(findItems(t, "argentinian shrimp", index), [1]);
  // The full name still wins over a partial one.
  assert.deepEqual(findItems([item("Oat milk"), item("Milk")], "milk", index), [1]);
  // With two kinds, the one coming up first on the walk.
  const stops = [{ id: "dairy", items: [t[3]] }, { id: "aisle1-south", items: [t[2]] }];
  assert.deepEqual(respond(["got milk"], { trip: t, stops, byId, index, last: "" }).got, ["2% milk"]);
});

test("next and got it tick off the whole stop and move on; what's next doesn't", () => {
  const t = [item("Bananas"), item("Green beans"), item("Eggs")],
    stops = [{ id: "produce", items: [t[0], t[1]] }, { id: "dairy", items: [t[2]] }],
    ctx = { trip: t, stops, byId, index, last: "" };
  for (const said of ["next", "got it"]) {
    const r = respond([said], ctx);
    assert.deepEqual(r.got, ["bananas", "green beans"]);
    assert.match(r.say, /^Next, .*eggs/);
    assert.equal(r.end, false);
  }
  assert.deepEqual(respond(["what's next"], ctx).got, []);
  const last = { ...ctx, stops: [stops[0], { id: "dairy", items: [{ ...t[2], got: true }] }] };
  assert.equal(respond(["got it"], last).end, true);
});
