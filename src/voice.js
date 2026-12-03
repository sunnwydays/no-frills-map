// Voice commands for a trip in progress, kept free of the browser so they can be tested. The
// page hears a phrase, `respond` says which items it ticks off and what to say back.
//
// Commands: "got milk" (also "got milk and eggs", "found", "grabbed", or just "got shrimp" for
// "Argentinian shrimp"), "next" or "got it" (everything at this stop, then on to the next),
// "what's next", "repeat", "what's left", "stop". Trip items are { key, text, ids, where, notSold, got }; `stops` are the trip's
// stops in walking order, { id, items }.
import { bestMatch, keyOf, words } from "./items.js";

const filler = new Set(["the", "a", "an", "some", "my", "i", "ive", "just", "also", "it"]);

// What a phrase asks for: { type: "got", what }, { type: "here" } (got everything at this
// stop), { type: "next" } (where to go, without ticking anything off), { type: "repeat" },
// { type: "left" }, { type: "stop" }, or null.
export function parseCommand(text) {
  const t = text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!t) return null;
  if (/^(?:ok |okay |alright )?(?:next|next one|next stop|got (?:it|them|that|those|everything|all)|done here|move on)$/.test(t))
    return { type: "here" };
  const got = t.match(/^(?:(?:i|ive)\s+)?(?:got|get|found|grabbed|have|picked up|done with|check|tick)\s+(.+)$/);
  if (got) {
    const what = got[1]
      .split(" ")
      .filter((w) => !filler.has(w))
      .join(" ");
    return what ? { type: "got", what } : null;
  }
  if (/^(?:ok |okay )?(?:stop|stop listening|done|im done|all done|thats all|thats it|finished)$/.test(t))
    return { type: "stop" };
  if (/\b(repeat|again|say that|pardon|what did you say)\b/.test(t)) return { type: "repeat" };
  if (/\b(left|remaining|still need|how many)\b/.test(t)) return { type: "left" };
  if (/\b(next|where to|where now|whats next|go on)\b/.test(t)) return { type: "next" };
  return null;
}

// The trip item a spoken name means, or -1: one whose words all appear in the phrase (the
// longest such name wins, so "frozen peas" beats "peas"), else one whose name holds every word
// said ("shrimp" for "Argentinian shrimp"), else one that finds the same thing in the store's
// index ("Kleenex" for "tissues"). Items not yet picked up come first, then in trip order.
export function findItem(trip, phrase, index) {
  const said = new Set(keyOf(phrase).split(" ")),
    open = trip.map((item, i) => i).sort((a, b) => !!trip[a].got - !!trip[b].got);
  let best = -1,
    bestLen = 0;
  for (const i of open) {
    const w = keyOf(trip[i].text).split(" ").filter((x) => !filler.has(x));
    if (w.length > bestLen && w.every((x) => said.has(x))) (best = i), (bestLen = w.length);
  }
  if (best >= 0) return best;
  const asked = [...said].filter((x) => x && !filler.has(x));
  if (asked.length)
    best = open.find((i) => {
      const w = new Set(keyOf(trip[i].text).split(" "));
      return asked.every((x) => w.has(x));
    }) ?? -1;
  if (best >= 0 || !index) return best;
  const hit = bestMatch(index, phrase);
  if (!hit) return -1;
  return open.find((i) => bestMatch(index, trip[i].text)?.key === hit.key) ?? -1;
}

// Every item named in "got X and Y". From each part, the longest run of parts that names one
// item by its own words is taken whole ("mac and cheese and milk" gives two items); a run only
// counts if the item's name has words from its first and last parts, so "milk and eggs" splits.
export function findItems(trip, what, index) {
  const parts = what.split(/\band\b/).map((s) => s.trim()).filter(Boolean),
    out = [];
  for (let i = 0; i < parts.length; ) {
    let took = 0;
    for (let j = parts.length; j > i + 1 && !took; j--) {
      const k = findItem(trip, parts.slice(i, j).join(" and ")),
        name = k >= 0 && new Set(keyOf(trip[k].text).split(" ")),
        has = (p) => keyOf(p).split(" ").some((w) => name.has(w));
      if (k >= 0 && has(parts[i]) && has(parts[j - 1])) out.push(k), (took = j - i);
    }
    if (!took) {
      const k = findItem(trip, parts[i], index);
      if (k >= 0) out.push(k);
      took = 1;
    }
    i += took;
  }
  return [...new Set(out)];
}

const placeOf = (f) => (f.aisle !== undefined ? `Aisle ${f.aisle}, ${f.name}` : f.name);
const list = (xs) =>
  xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " and " + xs.at(-1);
const plain = (s) => s.toLowerCase();

// The first stop in walking order with something still to pick up, in words.
export function nextText(stops, byId) {
  const stop = stops.find((s) => s.items.some((item) => !item.got));
  if (!stop) return "That's everything on the map. Head to checkout.";
  const f = byId.get(stop.id),
    items = stop.items
      .filter((item) => !item.got)
      .map((item) => plain(item.text) + (item.where ? ": " + plain(item.where).replaceAll(" · ", ", ") : ""));
  return `Next, ${placeOf(f)}. ${items.join(". ")}.`;
}

export function leftText(trip) {
  const left = trip.filter((item) => !item.got && !item.notSold);
  if (!left.length) return "Nothing left. Head to checkout.";
  return `${left.length} left: ${list(left.map((item) => plain(item.text)))}.`;
}

// What to do for a heard phrase. `alternatives` are the recogniser's guesses, best first; the
// first that parses wins. Returns { got: keys to tick off, say, end, unknown }: "got X" goes
// straight to the next stop without echoing X back; `end` closes the voice session (on "stop",
// or once everything is picked up); `unknown` marks a phrase that isn't a command, which a
// session shows but doesn't answer, since it's probably someone else talking.
export function respond(alternatives, { trip, stops, byId, index, last }) {
  const heard = [].concat(alternatives).filter(Boolean),
    parsed = heard.map((text) => ({ text, cmd: parseCommand(text) })),
    { text, cmd } = parsed.find((p) => p.cmd) ?? { text: heard[0] ?? "", cmd: null };
  if (!cmd)
    return {
      got: [],
      unknown: true,
      say: text
        ? `Sorry, I heard "${text}". Try "got milk", "next", or "what's left".`
        : "I didn't hear anything.",
    };
  if (cmd.type === "stop") return { got: [], say: "Voice off.", end: true };
  if (cmd.type === "repeat") return { got: [], say: last || nextText(stops, byId) };
  if (cmd.type === "left") return { got: [], say: leftText(trip) };
  if (cmd.type === "next") return { got: [], say: nextText(stops, byId) };
  if (cmd.type === "here") {
    const stop = stops.find((s) => s.items.some((item) => !item.got));
    return gotten(stop ? stop.items.filter((item) => !item.got).map((item) => item.key) : []);
  }
  // "got X": try the other guesses too before giving up on the item.
  // In walking order, so "got milk" with two kinds of milk means the one coming up first.
  const seen = new Set(),
    walk = [...stops.flatMap((s) => s.items), ...trip].filter(
      (item) => !seen.has(item.key) && seen.add(item.key),
    );
  let found = findItems(walk, cmd.what, index);
  for (const p of parsed)
    if (!found.length && p.cmd?.type === "got") found = findItems(walk, p.cmd.what, index);
  if (!found.length) return { got: [], say: `I couldn't find ${cmd.what} on your list.` };
  return gotten(found.map((i) => walk[i].key));

  function gotten(keys) {
    const done = new Set(keys),
      after = (item) => (done.has(item.key) ? { ...item, got: true } : item),
      rest = stops.map((s) => ({ ...s, items: s.items.map(after) })),
      end = !rest.some((s) => s.items.some((item) => !item.got));
    return { got: keys, say: nextText(rest, byId), end };
  }
}

// The phrases an offline recogniser (Vosk) should listen for: the commands, and "got" with
// each trip item and each word of its name. Limiting it to these makes it far more accurate
// than open dictation.
export function grammarFor(trip) {
  const names = trip.map((item) => words(item.text).join(" ")).filter(Boolean),
    each = names.flatMap((n) => n.split(" ").filter((w) => !filler.has(w) && w !== "and")),
    said = [...new Set([...names, ...each])];
  return [
    ...["got", "found", "grabbed", "picked up"].flatMap((verb) => said.map((n) => verb + " " + n)),
    ...["next", "got it", "got them", "done here", "what's next"],
    ...["repeat", "say that again", "what's left", "how many left"],
    ...["stop", "done", "that's all", "[unk]"],
  ];
}
