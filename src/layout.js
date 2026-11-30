export const departments = {
  Produce: ["#b3d896", "#61824e"],
  Bakery: ["#f4d59b", "#a0773c"],
  Grocery: ["#eee0a3", "#8a7839"],
  Frozen: ["#b5dbe7", "#538293"],
  Meat: ["#edbcb2", "#ac6d63"],
  Dairy: ["#cfc7e7", "#80709e"],
  Structure: ["#aeb6ab", "#687265"],
  Checkout: ["#c8d2ce", "#6c7b74"],
};
export const shape = {
  width: 51,
  height: 33,
  left: 13,
  right: 21,
  bridge: 10,
  leftHeight: 25,
  offset: 2,
  offsetDepth: 16,
};
const fixture = (
  id,
  name,
  category,
  x,
  y,
  w,
  h,
  goods,
  photo = "",
  kind = "Shelf",
  face,
) => ({ id, name, category, x, y, w, h, goods, photo, kind, face });
const aisleContents = [
  "Cereal, pancake mixes",
  "Canned milk, coffee, tea, granola bars, spreads",
  "Cookies, soda crackers, foil pans, baking supplies",
  "Salad dressing, condiments, oils, pickles, olives, soup, beans, canned meat",
  "",
  "Pet supplies, brooms, dish soap, laundry detergent, tissue, paper towels, garbage bags, food wrap",
  "Water, juice, pop, chips, snacks, sports drinks",
  "Candy, popcorn, rice cakes, natural foods, chips, coffee, tea, gluten-free foods",
];
export const initial = {
  shape,
  fixtures: [
    fixture(
      "produce",
      "Fresh produce",
      "Produce",
      3.9,
      14.4,
      4.4,
      6.2,
      "Fruit, vegetables, bananas",
      "produce-main-run.jpg",
      "Display",
    ),
    fixture(
      "produce-wall",
      "Produce wall",
      "Produce",
      0,
      8,
      1.5,
      13.8,
      "Fresh fruit, vegetables",
      "produce-main-run.jpg",
      "Wall case",
      "east",
    ),
    fixture(
      "produce-fridge",
      "Produce fridge",
      "Produce",
      0,
      21.8,
      1.5,
      9.1,
      "Fruit, vegetables, spinach, dips",
      "produce-main-run.jpg",
      "Wall fridge",
      "east",
    ),
    fixture(
      "apples",
      "Apples",
      "Produce",
      8.3,
      8.6,
      3.7,
      1.6,
      "Apples, bagged fruit",
      "front-of-store-produce.jpg",
      "Basket",
    ),
    fixture(
      "veg",
      "Vegetables",
      "Produce",
      3.9,
      21.4,
      4.4,
      3.2,
      "Cucumbers, squash, potatoes",
      "produce-alongside-bakery.jpg",
      "Basket",
    ),
    fixture(
      "deli",
      "Cheese & deli",
      "Dairy",
      11.3,
      14.4,
      1.7,
      4.4,
      "Specialty cheese, deli meats",
      "",
      "Wall fridge",
    ),
    fixture(
      "hot",
      "Rotisserie & bakes",
      "Bakery",
      11.3,
      19.1,
      1.7,
      3.8,
      "Rotisserie chicken, baked goods",
      "",
      "Wall case",
    ),
    fixture(
      "bread",
      "Bakery display",
      "Bakery",
      2.1,
      25.9,
      9.6,
      1.7,
      "Bread, baked goods",
      "produce-alongside-bakery.jpg",
      "Display",
    ),
    fixture(
      "meat",
      "Meat fridge",
      "Meat",
      0,
      30.9,
      32.3,
      2.1,
      "Meat, chicken",
      "meat-display-cases.jpg",
      "Wall fridge",
      "north",
    ),
    fixture(
      "nuts",
      "Nuts & seeds",
      "Grocery",
      15,
      23,
      9,
      1.4,
      "Nuts, seeds",
      "",
      "Shelf",
    ),
    fixture(
      "case",
      "Sale meat & frozen",
      "Meat",
      14.5,
      26.6,
      6,
      2.3,
      "Meat on sale, packaged chicken, frozen foods",
      "meat-display-cases.jpg",
      "Display",
    ),
    fixture(
      "island",
      "Fridge & freezer island",
      "Frozen",
      22.3,
      26.6,
      6.5,
      2.3,
      "Refrigerated foods, frozen foods",
      "",
      "Freezer",
    ),
    fixture(
      "dairy",
      "Dairy & juice",
      "Dairy",
      32.3,
      30.9,
      16.9,
      2.1,
      "Milk, yogurt, juice",
      "aisles/aisle-00-dairy-and-juice-wall.jpg",
      "Wall fridge",
      "north",
    ),
    fixture(
      "freezer",
      "Frozen foods",
      "Frozen",
      49.2,
      ramp(shape).face,
      1.8,
      shape.height - ramp(shape).face,
      "Frozen berries, vegetables, ice cream, pie shells, phyllo, puff pastry",
      "frozen-fruit-and-vegetables.jpg",
      "Wall freezer",
      "west",
    ),
    fixture(
      "natural",
      "Natural foods",
      "Grocery",
      28,
      2.1,
      1.3,
      13.9,
      "Organic pantry foods, canned goods, boxed mixes",
      "natural-foods-wall.jpg",
      "Shelf",
    ),
    fixture(
      "chips-bars",
      "Chips & bars",
      "Grocery",
      28,
      0,
      7.5,
      1.3,
      "Chips, snack bars, protein bars",
      "",
      "Shelf",
      "south",
    ),
    fixture(
      "staff-north",
      "Employee door",
      "Structure",
      35.5,
      0,
      1.8,
      1.3,
      "",
      "",
      "Staff access",
    ),
    fixture(
      "misc",
      "Misc. items",
      "Grocery",
      24.2,
      23,
      2.3,
      1.25,
      "Miscellaneous items",
      "",
      "Display",
    ),
    fixture(
      "staff-bridge",
      "Staff entrance",
      "Structure",
      26.5,
      23,
      2.1,
      1.25,
      "",
      "",
      "Staff access",
    ),
    fixture(
      "powders",
      "Protein powders",
      "Grocery",
      37.3,
      0,
      4,
      1.2,
      "Protein powders",
      "",
      "Shelf",
    ),
    fixture(
      "column",
      "Support column",
      "Structure",
      38.2,
      21,
      0.9,
      0.7,
      "",
      "aisles/aisle-02-view-02.jpg",
      "Column",
    ),
    ...aisleContents.map((goods, i) =>
      fixture(
        "aisle" + i,
        "Aisle " +
          i +
          ": " +
          [
            "Cereal & mixes",
            "Coffee & spreads",
            "Cookies & baking",
            "Soup & condiments",
            "Unconfirmed",
            "Pets & cleaning",
            "Drinks & chips",
            "Candy & popcorn",
          ][i],
        "Grocery",
        32.9,
        25.5 - i * 2.9,
        12.6,
        1.25,
        goods,
        i === 4
          ? ""
          : "aisles/aisle-" +
              String(i).padStart(2, "0") +
              [
                "-dairy-and-juice-wall",
                "",
                "-view-01",
                "",
                "",
                "",
                "",
                "-toward-checkout",
              ][i] +
              ".jpg",
        "Aisle",
      ),
    ),
  ],
};
// An inset in the checkout face admits shoppers through a single mouth.
export function ramp(s) {
  const x = s.width - s.right * 0.46;
  return {
    mouth: x,
    end: x + s.right * 0.15,
    top: s.height * 0.03,
    bottom: s.height * 0.08,
    face: s.height * 0.1167,
  };
}
export function wall(s) {
  const inner = s.width - s.right,
    upper = inner - (s.offset ?? 0);
  const turn = s.offsetDepth ?? 0;
  const base = `M0 ${s.height - s.leftHeight} H${s.left} V${s.height - s.bridge} H${inner} V${turn} H${upper} V0`;
  const r = ramp(s);
  const top =
    s.offset === undefined
      ? ""
      : ` H${r.mouth} V${r.top} H${r.end} V${r.bottom} H${r.mouth} V${r.face}`;
  return base + top + ` H${s.width} V${s.height} H0 Z`;
}
// Rectangles with positive-area overlap exclude precisely the same cutouts drawn by wall().
export function fitsArea(s, x, y, w, h) {
  const right = x + w,
    bottom = y + h;
  const overlap = (x1, y1, x2, y2) =>
    x < x2 && right > x1 && y < y2 && bottom > y1;
  const inner = s.width - s.right,
    upper = inner - (s.offset ?? 0),
    turn = s.offsetDepth ?? 0;
  if (
    x < 0 ||
    y < 0 ||
    right > s.width + 0.00001 ||
    bottom > s.height + 0.00001
  )
    return false;
  if (
    overlap(0, 0, s.left, s.height - s.leftHeight) ||
    overlap(s.left, 0, upper, s.height - s.bridge) ||
    (turn < s.height - s.bridge &&
      overlap(upper, turn, inner, s.height - s.bridge))
  )
    return false;
  if (s.offset === undefined) return true;
  const r = ramp(s);
  return (
    !overlap(r.mouth, 0, s.width, r.top) &&
    !overlap(r.end, r.top, s.width, r.bottom) &&
    !overlap(r.mouth, r.bottom, s.width, r.face)
  );
}
export const inside = (s, x, y) => fitsArea(s, x, y, 0.000001, 0.000001);
export const fits = (s, f) =>
  f.w >= 0.5 && f.h >= 0.5 && fitsArea(s, f.x, f.y, f.w, f.h);
export const round = (n) => Math.round(n * 10) / 10;
export function doors(s) {
  const r = ramp(s);
  return {
    start: [s.left / 2, s.height - s.leftHeight + 0.5],
    end:
      s.offset === undefined
        ? [s.width - s.right * 0.65, 0.5]
        : [r.end - 0.35, (r.top + r.bottom) / 2],
  };
}
export const otherPhotos = {
  freezer: [
    "freezer-wall-toward-checkout-and-aisles.jpg",
    "frozen-desserts-and-pastry.jpg",
  ],
  aisle2: ["aisles/aisle-02-view-02.jpg"],
  aisle7: ["aisles/aisle-07-from-checkout-end.jpg"],
};

export const isShoppingStop = (f) =>
  Boolean(f) && f.kind !== "Column" && f.kind !== "Staff access";
