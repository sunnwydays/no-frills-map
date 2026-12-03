import { ramp } from "./layout.js";

// Store sections a shopper can jump to. A fixture belongs to the section that lists its id;
// fixtures added in the editor fall back to the section for their category.
export const sections = [
  {
    id: "produce",
    name: "Produce",
    icon: "Apple",
    category: "Produce",
    blurb: "Fruit, vegetables, salad greens and dips",
    ids: ["citrus", "apples", "produce", "veg", "produce-wall", "produce-fridge"],
  },
  {
    id: "bakery",
    name: "Bakery",
    icon: "Croissant",
    category: "Bakery",
    blurb: "Bread, baked goods and rotisserie chicken",
    ids: ["bread-wall", "sliced-bread", "bread", "hot"],
  },
  {
    id: "deli",
    name: "Deli & cheese",
    icon: "Ham",
    category: "Dairy",
    blurb: "Specialty cheese and deli meats",
    ids: ["deli"],
  },
  {
    id: "meat",
    name: "Meat & fish",
    icon: "Beef",
    category: "Meat",
    blurb: "Chicken, beef, pork, fish and meat on sale",
    ids: ["meat", "case"],
  },
  {
    id: "dairy",
    name: "Dairy & eggs",
    icon: "Milk",
    category: "Dairy",
    blurb: "Milk, eggs, yogurt, butter, cheese and juice",
    ids: ["dairy", "dairy-right", "misc-dairy"],
  },
  {
    id: "frozen",
    name: "Frozen",
    icon: "Snowflake",
    category: "Frozen",
    blurb: "Frozen fruit, vegetables, meals, pizza, seafood and ice cream",
    ids: ["freezer", "freezer-meals", "seafood", "island"],
  },
  {
    id: "aisles",
    name: "Aisles",
    icon: "ShoppingCart",
    category: "Grocery",
    blurb: "Pantry, snacks, drinks, household and pets",
    aisles: true,
  },
  {
    id: "snacks",
    name: "Snacks & natural",
    icon: "Popcorn",
    category: "Grocery",
    blurb: "Chips, bars, protein powders, nuts and natural foods",
    ids: ["chips-bars", "powders", "natural", "nuts"],
  },
  {
    id: "checkout",
    name: "Checkout",
    icon: "Receipt",
    category: "Checkout",
    blurb: "Enter the checkout ramp from the left, beside protein powders",
    ids: ["gift-cards", "water"],
    box: (s) => {
      const r = ramp(s);
      return [r.alcove, r.inset, s.width - r.alcove, r.face - r.inset + 1];
    },
  },
];
const listed = new Set(sections.flatMap((sec) => sec.ids ?? []));
const byCategory = { Produce: "produce", Bakery: "bakery", Meat: "meat", Dairy: "dairy", Frozen: "frozen" };

// The section a fixture belongs to, if any.
export function sectionOf(f) {
  if (f.aisle !== undefined) return sections.find((sec) => sec.aisles);
  return (
    sections.find((sec) => sec.ids?.includes(f.id)) ??
    (listed.has(f.id)
      ? undefined
      : sections.find((sec) => sec.id === byCategory[f.category]))
  );
}

// A section's fixtures in layout order, or for the aisles, every lane and shelf run.
export function fixturesIn(sec, fixtures) {
  if (sec.aisles)
    return fixtures.filter((f) => f.aisle !== undefined || f.kind === "Shelf run");
  const order = (f) => {
    const i = sec.ids.indexOf(f.id);
    return i < 0 ? sec.ids.length : i;
  };
  return fixtures
    .filter((f) => f.kind !== "Shelf run" && sectionOf(f) === sec)
    .sort((a, b) => order(a) - order(b));
}

// The numbered aisles, each with its halves listed north side first.
export function aislesIn(fixtures) {
  const map = new Map();
  for (const f of fixtures)
    if (f.aisle !== undefined) map.set(f.aisle, [...(map.get(f.aisle) ?? []), f]);
  return [...map]
    .sort(([a], [b]) => a - b)
    .map(([n, halves]) => ({
      n,
      halves: halves.sort((a, b) => a.y - b.y),
    }));
}

// The smallest rectangle around some fixtures, as [x, y, w, h].
export function boxAround(fs) {
  if (!fs.length) return null;
  const x = Math.min(...fs.map((f) => f.x)),
    y = Math.min(...fs.map((f) => f.y)),
    r = Math.max(...fs.map((f) => f.x + f.w)),
    b = Math.max(...fs.map((f) => f.y + f.h));
  return [x, y, r - x, b - y];
}

export const sectionBox = (sec, layout) =>
  sec.box?.(layout.shape) ?? boxAround(fixturesIn(sec, layout.fixtures));
