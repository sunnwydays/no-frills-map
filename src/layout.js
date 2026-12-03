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
// Sunny paced the walkways, so the wall shelves sit behind those lines: `walls` says how deep
// each recessed wall's shelving is (west: produce, east: freezers, south: meat and dairy,
// wing: the produce wing's inner wall). The outline below includes them; ramp() and
// serviceBays() measure from the paced lines so the checkout and staff bays stay put.
export const shape = {
  width: 54.3,
  height: 35.1,
  left: 16.2,
  right: 22.8,
  bridge: 12.1,
  leftHeight: 27.1,
  walls: { west: 1.5, east: 1.8, south: 2.1, wing: 1.7 },
  offset: 2,
  offsetDepth: 16,
  // The grocery wing's west wall sits this far behind its measured line: natural foods and
  // the alcohol shelf are set into it, so their fronts are where the walkway was paced.
  recess: 1.3,
  staffBays: true,
  back: 0.5,
  // The checkout ramp sits this far below the top wall behind chips & bars (see aisleGap). Its
  // railing must cover a row of the route planner's half-step grid, or routes slip through it.
  rampDrop: 1.95,
  // Shoppers come in along a ramp outside the produce wing's top wall, as wide as the checkout
  // ramp, from x = left to its open end at x = end. They walk in heading west and turn down into
  // the store through the gap from its left end to x = gap, by the apples. Clementine boxes fill
  // the ramp's left end, so the walkable gap starts just right of them.
  entry: { left: 6, gap: 8.9, end: 9.95 },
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
// Each aisle's shelves as [icon, label, goods], south side first. Aisle signs read from the
// freezer end, so a sign's left side is the south shelf and its right side the north one.
// Aisles 0 and 7 have one shelf side. Aisle 0's other half stays an unlabelled walkway; aisle 7
// is narrow enough that its lane takes the whole space up to the checkout ramp's railing.
const aisles = [
  [null, ["Wheat", "Cereal & mixes", "Cereal, pancake mixes"]],
  [
    ["Coffee", "Coffee & tea", "Plant milks, canned milk, coffee, tea"],
    ["Amphora", "Granola & spreads", "Granola bars, spreads"],
  ],
  [
    ["Cookie", "Cookies & crackers", "Cookies, soda crackers"],
    ["Cupcake", "Baking & spices", "Baking supplies, spices, foil pans"],
  ],
  [
    [
      "Droplet",
      "Condiments & oils",
      "Salad dressing, condiments, oils, pickles, olives",
    ],
    ["Soup", "Soup & beans", "Canned and dry soup, beans, canned meat"],
  ],
  // Pasta is on the north side, per Sunny, with batteries at its natural foods end.
  [
    ["Flame", "Rice & international", "Mexican, rice, Asian sauces, side dishes"],
    ["CookingPot", "Pasta & canned veg", "Pasta, tomato sauces, gravy, canned vegetables"],
  ],
  [
    [
      "PawPrint",
      "Pets & cleaning",
      "Pet supplies, brooms, dish soap, laundry detergent",
    ],
    [
      "Bath",
      "Bathroom & hygiene",
      "Bathroom tissue, paper towels, garbage bags, food wrap, dental",
    ],
  ],
  [
    ["GlassWater", "Water & pop", "Water, drink boxes, juice, pop"],
    [
      "Zap",
      "Chips & sports drinks",
      "Chips, snacks, sports drinks, specialty drinks, non-alcoholic drinks",
    ],
  ],
  [
    [
      "Candy",
      "Candy & popcorn",
      "Candy, cones, toppings, popcorn, rice cakes, chips, snacks",
    ],
    null,
  ],
];
const aislePhotos = [
  "-dairy-and-juice-wall",
  "",
  "-view-01",
  "",
  null,
  "",
  "",
  "-toward-checkout",
];
const hundredth = (n) => Math.round(n * 100) / 100;
// Where the east freezer wall changes from fruit, veg and bread to meals and snacks.
const freezerSplit = 17.6;
// How far the bottled water pallet runs down the east wall from the checkout ramp.
const waterDepth = 1.5;
// Aisle spacing, a rule of thumb from Sunny: aisle 0 (down to the dairy fridges) and the gap from
// aisle 7's shelf up to chips & bars are each a step wider than a regular aisle, and aisle 7
// below the checkout ramp's railing is a step narrower. Seven runs and eight gaps fill the
// space between chips & bars and the dairy fridges; rampDrop puts the railing where the rule says.
// Shelf runs and lanes run 14.6 steps from the natural foods end toward the freezers.
const aisleLength = 14.6;
const shelfDepth = 1.25,
  shelvesFrom = ramp(shape).front + 1.14,
  shelvesTo = shape.height - shape.walls.south;
export const aisleGap = (shelvesTo - shelvesFrom - 7 * shelfDepth - 2) / 8;
const shelfTop = (i) => hundredth(shelvesTo - aisleGap - 1 - shelfDepth - i * (aisleGap + shelfDepth));
export const initial = {
  shape,
  fixtures: [
    fixture(
      "produce",
      "Fresh produce",
      "Produce",
      5.6,
      12,
      4.4,
      6.2,
      "Fruit, vegetables, bananas, apples, oranges, kiwis",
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
      "Vegetables, herbs, organic carrots, celery, cauliflower, cabbage, kale, green onions, broccoli, lettuce, bell peppers, zucchini, mushrooms",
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
      11.2,
      "Berries, salad kits, bagged spinach, dips, hummus, guacamole",
      "produce-main-run.jpg",
      "Wall fridge",
      "east",
    ),
    fixture(
      "apples",
      "Apples",
      "Produce",
      8.8,
      8.4,
      3.3,
      1.1,
      "Apples, bagged fruit",
      "front-of-store-produce.jpg",
      "Basket",
    ),
    fixture(
      "citrus",
      "Clementine boxes",
      "Produce",
      // Across the ramp's left end, from its top wall down to the store; boxes of clementines often sit here on sale.
      6,
      6.1,
      0.8,
      1.9,
      "Clementines, tangerines, mandarins, seasonal sale fruit",
      "",
      "Display",
    ),
    fixture(
      "veg",
      "Vegetables",
      "Produce",
      5.6,
      20.2,
      4.4,
      4.3,
      "Tomatoes, cucumbers, squash, potatoes, onions, carrots, garlic, ginger",
      "produce-alongside-bakery.jpg",
      "Basket",
    ),
    fixture(
      "deli",
      "Cheese & deli",
      "Dairy",
      // Runs from the top wall, beside the apples, down to the rotisserie.
      14.5,
      8,
      1.7,
      9.4,
      "Specialty cheese, deli meats, fresh pasta, prepared salads, cut fruit",
      "walk-2/produce/49-produce-fridge-dips-fresh-pasta.jpg",
      "Wall fridge",
    ),
    fixture(
      "hot",
      "Rotisserie chicken",
      "Bakery",
      14.5,
      17.4,
      1.7,
      1.5,
      "Rotisserie chicken",
      "",
      "Wall case",
    ),
    fixture(
      "bread-wall",
      "Bread",
      "Bakery",
      14.5,
      18.9,
      1.7,
      4.1,
      "Bread, fresh baked goods, bagels",
      "",
      "Wall case",
    ),
    fixture(
      "bread",
      "Baked goods",
      "Bakery",
      5.6,
      26.5,
      7.2,
      2.3,
      "Bread, tortillas, baked goods and treats, muffins",
      "produce-alongside-bakery.jpg",
      "Display",
    ),
    fixture(
      "meat",
      "Meat fridge",
      "Meat",
      0,
      33,
      20,
      2.1,
      "Chicken, beef, pork, salmon, fish",
      "meat-display-cases.jpg",
      "Wall fridge",
      "north",
    ),
    // The inner hall wall: sliced bread from the bread wall's corner, then the bulk nuts.
    fixture(
      "sliced-bread",
      "Sliced bread",
      "Bakery",
      16.5,
      23,
      4,
      1.4,
      "Sliced bread, bagel thins, snack cakes, buns",
      "",
      "Shelf",
    ),
    fixture(
      "nuts",
      "Nuts & seeds",
      "Grocery",
      20.5,
      23,
      5,
      1.4,
      "Nuts, seeds, dried fruit, trail mix",
      "",
      "Shelf",
    ),
    fixture(
      "case",
      "Sale meat & microwave",
      "Meat",
      16,
      26.6,
      6,
      2.3,
      "Meat on sale (chicken, pork loin, ground beef), microwave frozen foods",
      "meat-display-cases.jpg",
      "Display",
    ),
    fixture(
      "island",
      "Fridge & freezer island",
      "Frozen",
      23.8,
      26.6,
      6.5,
      2.3,
      "Refrigerated foods, frozen foods, frozen fruit, sale fridge staples (milk, yogurt, eggs)",
      "",
      "Freezer",
    ),
    fixture(
      "dairy",
      "Milk, eggs & yogurt",
      "Dairy",
      // Starts level with the sale meat case's right edge, just past the staff door.
      22,
      33,
      14.9,
      2.1,
      "Eggs, yogurt, butter, cheese, cream cheese, sour cream",
      "aisles/aisle-00-dairy-and-juice-wall.jpg",
      "Wall fridge",
      "north",
    ),
    fixture(
      "staff-meat",
      "Staff door",
      "Structure",
      20,
      34.6,
      2,
      0.5,
      "",
      "",
      "Staff access",
    ),
    fixture(
      "dairy-right",
      "Dairy & juice",
      "Dairy",
      39.9,
      33,
      9.4,
      2.1,
      "Milk, cream, coffee creamers, juice",
      "aisles/aisle-00-dairy-and-juice-wall.jpg",
      "Wall fridge",
      "north",
    ),
    fixture(
      "seafood",
      "Frozen seafood",
      "Frozen",
      // The last bays of the bottom wall, beside the freezer wall.
      49.3,
      33,
      3.2,
      2.1,
      "Frozen fish, shrimp, frozen seafood",
      "",
      "Wall freezer",
      "north",
    ),
    fixture(
      "misc-dairy",
      "Dairy bay items",
      "Grocery",
      36.9,
      34.2,
      0.7,
      2,
      "Snack bars, diapers, mouthwash, de-icing salt, clearance items",
      "walk-2/hall/16-hall-recess-clearance-cart.jpg",
      "Display",
      "east",
    ),
    fixture(
      "staff-dairy",
      "Staff door",
      "Structure",
      36.9,
      36.5,
      3,
      0.5,
      "",
      "",
      "Staff access",
    ),
    // Bottled water stacks against the east wall below the checkout ramp, before the freezers start.
    fixture(
      "water",
      "Bottled water",
      "Checkout",
      shape.width - shape.walls.east,
      ramp(shape).face,
      shape.walls.east,
      waterDepth,
      "Bottled water",
      "",
      "Display",
      "west",
    ),
    // The east freezer wall splits in two: fruit, veg and bread up top, meals and snacks below.
    fixture(
      "freezer",
      "Frozen fruit, veg & bread",
      "Frozen",
      shape.width - shape.walls.east,
      ramp(shape).face + waterDepth,
      shape.walls.east,
      freezerSplit - ramp(shape).face - waterDepth,
      "Frozen berries, frozen vegetables, frozen bread, ice cream, pie shells, phyllo, puff pastry",
      "frozen-fruit-and-vegetables.jpg",
      "Wall freezer",
      "west",
    ),
    fixture(
      "freezer-meals",
      "Frozen meals & snacks",
      "Frozen",
      shape.width - shape.walls.east,
      freezerSplit,
      shape.walls.east,
      shape.height - freezerSplit,
      "Frozen pizza, fries, frozen meals, frozen snacks",
      "",
      "Wall freezer",
      "west",
    ),
    // Set into the grocery wing's west wall, above and below its step.
    fixture(
      "natural",
      "Natural foods",
      "Grocery",
      innerWall(shape) - shape.offset,
      ramp(shape).front,
      shape.recess,
      shape.offsetDepth - ramp(shape).front,
      "Organic pantry foods, canned goods, boxed mixes, gluten-free foods",
      "natural-foods-wall.jpg",
      "Shelf",
      "east",
    ),
    fixture(
      "alcohol",
      "Wine & alcohol",
      "Grocery",
      innerWall(shape),
      shape.offsetDepth,
      shape.recess,
      shape.height - shape.bridge - shape.offsetDepth,
      "Wine, beer, cider",
      "walk-2/walls/50-wine.jpg",
      "Shelf",
      "east",
    ),
    fixture(
      "chips-bars",
      "Chips & bars",
      "Grocery",
      // Backs onto the stepped-down wall from natural foods on; its front is level with the ramp's railing.
      innerWall(shape) - shape.offset + shape.recess,
      ramp(shape).front,
      10.3,
      1.14,
      "Chips, snack bars, protein bars",
      "",
      "Shelf",
      "south",
    ),
    fixture(
      "misc",
      "Hall bay items",
      "Grocery",
      28.3,
      19.9,
      0.7,
      2,
      "Jarred olives, sun-dried tomatoes, antipasto, holiday treats",
      "walk-2/hall/15-hall-recess-staff-door-racks.jpg",
      "Display",
      "west",
    ),
    fixture(
      "staff-bridge",
      "Staff door",
      "Structure",
      26,
      19,
      3,
      0.5,
      "",
      "",
      "Staff access",
    ),
    fixture(
      "powders",
      "Protein powders",
      "Grocery",
      // Set into the top wall beside the mouth so the walkway into the ramp stays open.
      ramp(shape).alcove,
      ramp(shape).inset,
      3.4,
      0.9,
      "Protein powders",
      "",
      "Shelf",
      "south",
    ),
    fixture(
      "gift-cards",
      "Gift cards",
      "Checkout",
      // The bottom right corner of the checkout ramp's far end.
      ramp(shape).end - 1.3,
      ramp(shape).bottom - 0.6,
      1.3,
      0.6,
      "Gift cards",
      "",
      "Display",
    ),
    fixture(
      "column",
      "Support column",
      "Structure",
      39.7,
      // In the middle of aisle 2's north half.
      hundredth(shelfTop(2) + shelfDepth + aisleGap / 4 - 0.35),
      0.9,
      0.7,
      "",
      "aisles/aisle-02-view-02.jpg",
      "Column",
    ),
    // Shelf runs are the solid gondolas; each numbered aisle is the walkable lane below its run.
    ...aisles
      .slice(0, -1)
      .map((_, i) =>
        fixture(
          "shelf" + i,
          "Shelf run",
          "Grocery",
          34.4,
          shelfTop(i),
          aisleLength,
          1.25,
          "",
          "",
          "Shelf run",
        ),
      ),
    // Each aisle splits along its length: the north half serves the run above, the south half the run below.
    ...aisles.flatMap((sides, i) => {
      // Aisle 7's space runs up to the railing below the checkout ramp.
      const top =
          i < 7 ? hundredth(shelfTop(i) + 1.25) : hundredth(ramp(shape).face),
        bottom = i ? shelfTop(i - 1) : shape.height - shape.walls.south,
        half = hundredth((bottom - top) / 2),
        photo =
          aislePhotos[i] === null
            ? ""
            : "aisles/aisle-" +
              String(i).padStart(2, "0") +
              aislePhotos[i] +
              ".jpg";
      const split = sides.every(Boolean);
      return sides.flatMap((shelf, side) => {
        if (!shelf) return [];
        const [icon, label, goods] = shelf,
          south = side === 0,
          y = south && i < 7 ? hundredth(top + half) : top,
          h = hundredth((south ? bottom : top + half) - y);
        return {
          ...fixture(
            "aisle" + i + (split ? (south ? "-south" : "-north") : ""),
            label,
            "Grocery",
            34.4,
            y,
            aisleLength,
            h,
            goods,
            photo,
            "Aisle",
          ),
          icon,
          aisle: i,
        };
      });
    }),
  ],
};
// An inset in the checkout face admits shoppers through a single mouth.
export function ramp(s) {
  // Measured from the freezers' front, where the right wing was paced.
  const east = s.walls?.east ?? 0,
    right = s.right - east,
    x = s.width - east - right * 0.365;
  const back = s.back ?? s.height * 0.03,
    top = back + (s.rampDrop ?? 0);
  return {
    mouth: x,
    // The ramp runs on to the east wall; its walk ends where the checkouts are.
    end: s.width,
    exit: x + right * 0.15,
    // The top wall steps just left of the mouth, down to the ramp's level.
    alcove: x - right * 0.17,
    // Protein powders sit in the step, their front level with the ramp's top.
    inset: top - 0.9,
    insetEnd: x - right * 0.17 + 3.4,
    // Chips & bars hang from here, along the top wall.
    front: back + 0.5,
    top,
    bottom: top + 1.64,
    // A railing below the ramp; aisle 7's space runs from here to its shelf.
    face: top + 1.84,
  };
}
export function serviceBays(s) {
  if (!s.staffBays) return null;
  // Placed on the paced outline (51 by 33 steps), then moved out past the recessed walls.
  const w = s.walls ?? {},
    west = w.west ?? 0,
    south = w.south ?? 0,
    X = (n) => round(west + (n * (s.width - west - (w.east ?? 0))) / 51),
    Y = (n) => round((n * (s.height - south)) / 33);
  return {
    hallLeft: X(24.5),
    hallRight: X(27.5),
    hallBack: round(s.height - s.bridge - Y(4)),
    dairyLeft: X(35.4),
    dairyRight: X(38.4),
    dairyBack: round(Y(34.9) + south),
  };
}
// The entrance ramp along the produce wing's top wall, or null for a plain doorway.
export function entrance(s) {
  const e = s.entry;
  if (!e) return null;
  const r = ramp(s),
    front = s.height - s.leftHeight,
    // A thin wall separates the ramp from the store, except at the opening. It must be thick
    // enough to cover a row of the route planner's half-step grid, or routes walk through it.
    low = front - 0.3;
  return {
    left: e.left,
    right: e.gap,
    end: e.end,
    front,
    low,
    top: low - (r.bottom - r.top),
  };
}
// The grocery wing's west wall, below its step; the step sits `offset` further west.
export function innerWall(s) {
  return s.width - s.right - (s.recess ?? 0);
}
export function wall(s) {
  const inner = innerWall(s),
    upper = inner - (s.offset ?? 0);
  const turn = s.offsetDepth ?? 0;
  const bays = serviceBays(s);
  const hall = bays
    ? `H${bays.hallLeft} V${bays.hallBack} H${bays.hallRight} V${s.height - s.bridge}`
    : "";
  const dairy = bays
    ? `H${bays.dairyRight} V${bays.dairyBack} H${bays.dairyLeft} V${s.height}`
    : "";
  const r = ramp(s);
  const e = entrance(s),
    ramped = e
      ? ` H${e.left} V${e.top} H${e.end} V${e.low} H${e.right} V${e.front}`
      : "";
  const base = `M0 ${s.height - s.leftHeight}${ramped} H${s.left} V${s.height - s.bridge} ${hall} H${inner} V${turn} H${upper} V${s.offset === undefined ? (s.back ?? 0) : r.front}`;
  const top =
    s.offset === undefined
      ? ""
      : ` H${r.alcove} V${r.inset} H${r.insetEnd} V${r.top} H${r.end} V${r.bottom} H${r.mouth} V${r.face}`;
  return base + top + ` H${s.width} V${s.height} ${dairy} H0 Z`;
}
// Rectangles with positive-area overlap exclude precisely the same cutouts drawn by wall().
export function fitsArea(s, x, y, w, h) {
  const right = x + w,
    bottom = y + h;
  const overlap = (x1, y1, x2, y2) =>
    x < x2 && right > x1 && y < y2 && bottom > y1;
  const inner = innerWall(s),
    upper = inner - (s.offset ?? 0),
    turn = s.offsetDepth ?? 0;
  const bays = serviceBays(s);
  const inBottomBay =
    bays &&
    x >= bays.dairyLeft &&
    right <= bays.dairyRight + 0.00001 &&
    bottom <= bays.dairyBack + 0.00001;
  const inHallBay =
    bays &&
    x >= bays.hallLeft &&
    right <= bays.hallRight + 0.00001 &&
    y >= bays.hallBack - 0.00001;
  const notch = s.offset === undefined ? null : ramp(s);
  const inNotch =
    notch &&
    x >= notch.alcove - 0.00001 &&
    right <= notch.insetEnd + 0.00001 &&
    y >= notch.inset - 0.00001;
  if (
    x < 0 ||
    (y < (s.back ?? 0) && !inNotch) ||
    right > s.width + 0.00001 ||
    (bottom > s.height + 0.00001 && !inBottomBay)
  )
    return false;
  // The entrance ramp is floor too: its strip, and the opening below its left end.
  const wingTop = s.height - s.leftHeight,
    e = entrance(s),
    inDoorway =
      e &&
      x >= e.left - 0.00001 &&
      y >= e.top - 0.00001 &&
      (right <= e.right + 0.00001 || (right <= e.end + 0.00001 && bottom <= e.low + 0.00001));
  if (
    (overlap(0, 0, s.left, wingTop) && !inDoorway) ||
    (overlap(s.left, 0, upper, s.height - s.bridge) && !inHallBay) ||
    (turn < s.height - s.bridge &&
      overlap(upper, turn, inner, s.height - s.bridge) &&
      !inHallBay)
  )
    return false;
  if (s.offset === undefined) return true;
  const r = ramp(s);
  return (
    !overlap(upper, 0, r.alcove, r.front) &&
    !overlap(r.alcove, 0, r.insetEnd, r.inset) &&
    !overlap(r.insetEnd, 0, r.mouth, r.top) &&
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
  const e = entrance(s);
  return {
    // The walk starts just inside the entrance ramp's open end, or inside a plain doorway.
    start: e ? [e.end - 0.5, (e.top + e.low) / 2] : [s.left / 2, s.height - s.leftHeight + 0.5],
    end:
      s.offset === undefined
        ? [s.width - s.right * 0.65, 0.5]
        : [r.exit - 0.35, (r.top + r.bottom) / 2],
  };
}
export const otherPhotos = {
  freezer: [
    "freezer-wall-toward-checkout-and-aisles.jpg",
    "frozen-desserts-and-pastry.jpg",
  ],
  "aisle2-south": ["aisles/aisle-02-view-02.jpg"],
  "aisle2-north": ["aisles/aisle-02-view-02.jpg"],
  aisle7: ["aisles/aisle-07-from-checkout-end.jpg"],
};

// Aisle lanes are open floor that shoppers walk into; every other fixture is solid.
export const isLane = (f) => f.kind === "Aisle";
export const isShoppingStop = (f) =>
  Boolean(f) && !["Column", "Staff access", "Shelf run"].includes(f.kind);
const icons = {
  produce: "Banana",
  "produce-wall": "LeafyGreen",
  "produce-fridge": "Salad",
  apples: "Apple",
  veg: "Carrot",
  deli: "Ham",
  hot: "Drumstick",
  "bread-wall": "Bread",
  "sliced-bread": "Sandwich",
  bread: "Croissant",
  meat: "Beef",
  nuts: "Nut",
  case: "Tag",
  island: "Refrigerator",
  dairy: "Milk",
  "dairy-right": "CupSoda",
  "misc-dairy": "",
  misc: "",
  freezer: "Snowflake",
  "freezer-meals": "Pizza",
  seafood: "Fish",
  citrus: "Citrus",
  natural: "Leaf",
  alcohol: "Wine",
  "chips-bars": "Popcorn",
  powders: "Dumbbell",
  "gift-cards": "Gift",
  water: "GlassWater",
};
// Map labels for names too long for their fixture; the hover card shows the full name.
const shortNames = {
  hot: "Rotisserie",
  powders: "Protein",
  misc: "Misc",
  "misc-dairy": "Misc",
  "produce-fridge": "Produce fridge",
  island: "Fridge & freezer",
  freezer: "Frozen fruit & veg",
  "freezer-meals": "Frozen meals",
  citrus: "Citrus",
  seafood: "Seafood",
  alcohol: "Alcohol",
  "gift-cards": "Gifts",
  water: "Water",
  "sliced-bread": "Bread",
};
export const shortName = (f) =>
  f.short ?? shortNames[f.id] ?? f.name.split(" ")[0];
const kindIcons = { "Staff access": "", Column: "", "Shelf run": "" };
export const categoryIcons = {
  Produce: "Apple",
  Bakery: "Croissant",
  Grocery: "ShoppingCart",
  Frozen: "Snowflake",
  Meat: "Beef",
  Dairy: "Milk",
  Structure: "",
  Checkout: "Receipt",
};
// Lists name an aisle half by its number, which the map shows in the lane's left margin instead.
export const aisleTag = (f) =>
  f.aisle === undefined ? "" : " · Aisle " + f.aisle;
export const iconFor = (f) =>
  f.icon ?? icons[f.id] ?? kindIcons[f.kind] ?? categoryIcons[f.category] ?? "";
