// Where goods sit within a fixture, for the hover card, the fixture panel and search. The map
// still draws whole fixtures; spots only say where to look once you're there.
//
// A spot is { goods, at, shelf, face, side, photo }, every field but goods optional:
// - at: [from, to] in steps along the fixture, from its west end (north end for one that runs
//   north–south). For a block's face, along that face, from its west or north end.
// - shelf: "top", "middle", "low" or "bottom".
// - face: "north", "south", "east" or "west", for the sides of a block that differ.
// - side: how to name that face or part for shoppers, such as "End cap facing the freezers".
//   Defaults to the face.
// - photo: a store photo of the spot, as in fixture photos.

// What to call each end of a fixture, west/north first. Others use "west end" and so on.
const ends = {
  meat: ["produce end", "staff door end"],
  dairy: ["staff door end", "recess end"],
  "dairy-right": ["recess end", "freezer end"],
  "produce-wall": ["entrance end", "meat end"],
  "produce-fridge": ["produce end", "meat end"],
  seafood: ["milk end", "freezer end"],
  freezer: ["checkout end", "meals end"],
  "freezer-meals": ["fruit and veg end", "seafood end"],
  alcohol: ["natural foods end", "hall end"],
  "sliced-bread": ["bread wall end", "nuts end"],
  nuts: ["bread end", "aisles end"],
};
const aisleEnds = ["natural foods end", "freezer end"];

// Positions come from the second store walk's photos (store-images/walk-2), so steps are
// estimates from door counts; docs/store-check.md lists the ones to pace out.
const w2 = (p) => "walk-2/" + p + ".jpg";
export const spots = {
  "produce-wall": [
    { goods: "Herbs, hot peppers, okra, Asian eggplant", shelf: "top", photo: w2("produce/25-produce-wall-peppers-mushrooms") },
    { goods: "Corn", shelf: "top" },
    { goods: "Bell peppers, mini peppers", shelf: "middle" },
    { goods: "Mushrooms", shelf: "middle" },
    { goods: "Green onions", at: [5.4, 8.4] },
    { goods: "Green beans", at: [5, 8.8], shelf: "bottom" },
  ],
  "produce-fridge": [
    { goods: "Grapes", at: [0, 2.5] },
    { goods: "Salad kits, bagged greens", at: [8.1, 11.2], photo: w2("meat-bakery/21-fresh-beef-and-salad-kits-corner") },
    { goods: "Sprouts, packaged herbs", at: [8.1, 11.2], shelf: "bottom" },
  ],
  produce: [
    { goods: "Bananas", at: [1.4, 3], face: "north", side: "End nearest the entrance", photo: w2("entrance/01-entrance-ramp-baskets") },
    { goods: "Dried mango", side: "End bin nearest the entrance", photo: w2("produce/24-grapes-and-citrus") },
    { goods: "Blackberries, raspberries, berries", side: "Price-drop bins by the front", photo: w2("produce/22-produce-tables-from-front") },
    { goods: "Limes", at: [2.6, 3.8], face: "west", photo: w2("produce/22-produce-tables-from-front") },
    { goods: "Oranges, mandarins, avocados, kiwi, dragon fruit", shelf: "top" },
    { goods: "Mango, papaya", shelf: "middle" },
    { goods: "Melons, cantaloupe, honeydew, watermelon", shelf: "bottom" },
  ],
  apples: [
    { goods: "Apples, pears, Asian pears, navel oranges, lemons, pomegranates, guava", photo: w2("produce/47-apples-and-citrus-wall") },
    { goods: "Bagged apples", side: "Red bins by the entrance railing", photo: w2("entrance/48-checkout-queue-displays") },
  ],
  citrus: [
    { goods: "Clementine boxes, mangoes, persimmons", photo: w2("entrance/48-checkout-queue-displays") },
    { goods: "Poinsettias, holiday plants", side: "By the wall at the ramp's end", photo: w2("entrance/01-entrance-ramp-baskets") },
  ],
  veg: [
    { goods: "Avocados", at: [2.9, 4.4], face: "north", side: "Sale end cap nearest the entrance", photo: w2("produce/03-avocado-cucumber-table") },
    { goods: "Tomatoes on the vine, English cucumbers, mini cucumbers", photo: w2("produce/02-tomato-cucumber-tables") },
    { goods: "Carrots, big bags of carrots, beets", photo: w2("produce/35-carrots-table") },
    { goods: "Potatoes, sweet potatoes, acorn squash, spaghetti squash, butternut squash", shelf: "top", photo: w2("produce/34-potatoes-squash-roots") },
    { goods: "Red onions, red potatoes, rutabaga, chayote, yuca", shelf: "bottom" },
  ],
  // The 4-door fridge right at the entrance, then cheese and deli meats.
  deli: [
    { goods: "Fresh pasta, gnocchi, tortellini, ravioli, prepared salads, cut fruit, soups, sushi, sandwiches, quiche", at: [0, 3], photo: w2("produce/49-produce-fridge-dips-fresh-pasta") },
    { goods: "Specialty cheese, Laughing Cow, deli meats", at: [3, 9.4] },
  ],
  bread: [
    { goods: "Banana bread, muffins, loaf cakes, treats", at: [0, 7.2], face: "north", side: "North side, facing the produce" },
    { goods: "Bagels, naan, pita, flatbreads, wraps", at: [0, 7.2], face: "south", side: "South side, facing the meat fridge", photo: w2("meat-bakery/04-fresh-chicken-sausage-pork-and-bread") },
    { goods: "Crusty rolls", side: "Rotating stand" },
  ],
  meat: [
    { goods: "Beef, steaks, kabobs", at: [0, 5.5], photo: w2("meat-bakery/21-fresh-beef-and-salad-kits-corner") },
    { goods: "Pork", at: [5.5, 7.5] },
    { goods: "Fresh sausages, Italian sausage", at: [7.5, 10] },
    { goods: "Chicken", at: [10, 13], photo: w2("meat-bakery/04-fresh-chicken-sausage-pork-and-bread") },
    { goods: "Halal meat", at: [13, 14.5] },
    { goods: "Fresh fish, salmon", at: [14.5, 16.5] },
    { goods: "Hot dogs, smokies", at: [16.5, 20], shelf: "top", photo: w2("meat-bakery/28-hot-dogs-bacon-by-staff-door") },
    { goods: "Ham, lunch kits, ribs", at: [16.5, 20], shelf: "middle" },
    { goods: "Bacon", at: [16.5, 20], shelf: "bottom" },
  ],
  // Sides per Sunny's third trip; what's on sale changes, the sides mostly don't.
  case: [
    { goods: "Sale shrimp, snow crab bites, wild Argentinian shrimp", at: [0, 2.3], face: "east", photo: w2("hall/27-sale-freezer-snow-crab") },
    { goods: "Meat on sale", at: [0, 2.3], face: "west", side: "West side (ground meat, pork loin, whole chicken)" },
    { goods: "Frozen pizza", at: [0, 6], face: "north" },
    { goods: "Frozen hams, turkeys", at: [0, 6], face: "south", photo: w2("hall/20-sale-freezer-and-bread-cart") },
    { goods: "Rainbow trout, keta salmon portions", photo: w2("hall/19-sale-freezer-fish") },
    { goods: "Frozen pies, desserts", photo: w2("hall/06-sale-freezers-and-dairy-wall") },
  ],
  island: [
    { goods: "Sale eggs, Astro yogurt", photo: w2("hall/17-sale-freezer-dips-and-meat") },
    { goods: "Frozen flatbreads, frozen pizza", photo: w2("hall/18-sale-freezer-and-produce-bin") },
    { goods: "Frozen fruit, frozen berries", at: [0, 6.5], face: "south" },
  ],
  "sliced-bread": [
    { goods: "Sliced bread, bagel thins, snack cakes", photo: w2("meat-bakery/05-bread-shelves") },
    { goods: "Hot dog buns, hamburger buns", side: "Rolling bread rack in front" },
  ],
  nuts: [
    { goods: "Bulk nuts, dried fruit, trail mix, seeds, granola, popcorn kernels", photo: w2("meat-bakery/14-bread-racks-and-aisle") },
  ],
  misc: [
    { goods: "Jarred olives, sun-dried tomatoes, antipasto", photo: w2("hall/15-hall-recess-staff-door-racks") },
    { goods: "Panettone, cookie tins, gingerbread kits" },
  ],
  // Photo 16 is filed under hall/ but shows the dairy recess.
  "misc-dairy": [
    { goods: "Snack bars, diapers, mouthwash, toothbrushes, de-icing salt, clearance items", photo: w2("hall/16-hall-recess-clearance-cart") },
  ],
  dairy: [
    { goods: "Cheese, shredded cheese", at: [0, 3.5], photo: w2("dairy/29-dairy-wall-yogurt-cheese") },
    { goods: "Cream cheese, sour cream, cottage cheese, margarine", at: [3.5, 6.5] },
    { goods: "Yogurt, kefir, plant-based yogurt, feta, goat cheese, vegan cheese, kombucha", at: [6.5, 10.5], photo: w2("dairy/30-dairy-wall-yogurt") },
    { goods: "Butter, pudding cups, dough tubes", at: [10.5, 12.9] },
    { goods: "Eggs", at: [12.9, 14.9], photo: w2("dairy/07-dairy-wall-toward-freezers") },
  ],
  "dairy-right": [
    { goods: "Juice, orange juice, lemonade, iced tea, cold brew, soy milk, almond milk", at: [0, 2], photo: w2("dairy/32-juice-and-creamers") },
    { goods: "Coffee creamers", at: [2, 4], shelf: "top" },
    { goods: "Lactose-free milk", at: [2, 4], shelf: "low" },
    { goods: "Cream, half and half, whipping cream", at: [4, 9.4], shelf: "top", photo: w2("dairy/33-milk-and-cream") },
    { goods: "Milk cartons, buttermilk, chocolate milk, protein milk, Fairlife", at: [4, 9.4], shelf: "middle" },
    { goods: "Bagged milk", at: [4, 9.4], shelf: "bottom" },
  ],
  seafood: [
    { goods: "Fish sticks, battered fish, haddock, sole, scallops, calamari, breaded shrimp", at: [0, 1.1], photo: w2("frozen/09-seafood-freezer-corner") },
    { goods: "Smoked salmon, cooked shrimp", at: [1.1, 2.1], shelf: "top" },
    { goods: "Raw shrimp", at: [1.1, 2.1], shelf: "middle" },
    { goods: "Big bags of shrimp, seafood mix, salmon fillets", at: [2.1, 3.2] },
  ],
  freezer: [
    { goods: "Ice cream, ice cream bars, ice cream cakes, mochi, frozen yogurt", at: [0, 3.5], photo: w2("frozen/36-ice-cream") },
    { goods: "Popsicles, frozen smoothies", at: [3.5, 4.9] },
    { goods: "Pie shells, phyllo, puff pastry, frozen waffles, frozen bagels, whipped topping", at: [4.9, 7.5], photo: w2("frozen/37-freezer-wall-long-view") },
    { goods: "Cheesecake, tiramisu, frozen desserts", at: [7.5, 8.8] },
    { goods: "Frozen fruit, frozen berries", at: [8.8, 10.1], photo: w2("frozen/39-frozen-vegetables-candy-endcap") },
    { goods: "Frozen vegetables, organic frozen vegetables, frozen edamame", at: [10.1, 11.8], photo: w2("frozen/12-freezer-wall-vegetables") },
  ],
  "freezer-meals": [
    { goods: "Plant-based foods, frozen bowls", at: [0, 2], photo: w2("frozen/38-frozen-meals") },
    { goods: "Eggo waffles, Uncrustables, frozen breakfast", at: [2, 3.5] },
    { goods: "Fries, hash browns", at: [3.5, 5] },
    { goods: "Frozen pizza, frozen meals", at: [5, 14] },
    { goods: "Frozen chicken strips, nuggets, popcorn chicken", at: [14, 17.5], photo: w2("dairy/08-corner-creamers-and-seafood-freezers") },
  ],
  natural: [
    { goods: "Coconut milk, organic ketchup and mustard", shelf: "top", photo: w2("walls/42-natural-foods-wall") },
    { goods: "Tamari, liquid aminos, avocado mayo, organic sauces" },
    { goods: "Avocado oil mayo, organic pasta sauce, salsa, BBQ sauce, dressings" },
    { goods: "Apple cider vinegar, balsamic vinegar", shelf: "bottom" },
    { goods: "Organic beans, lentils, broth, Amy's soup, rice, quinoa, couscous, crackers, tea", photo: w2("walls/43-natural-foods-corner") },
    { goods: "Organic cereal, granola" },
  ],
  "chips-bars": [
    { goods: "Organic chips, tortilla chips, Popcorners, gluten-free snacks", photo: w2("aisles/44-aisle-7-sign") },
  ],
  "gift-cards": [
    { goods: "Gift cards", photo: w2("entrance/54-self-checkout") },
    { goods: "Candy bars, gum, mints", side: "Racks at the self-checkouts" },
  ],
  alcohol: [
    { goods: "Beer", at: [0, 2], photo: w2("walls/50-wine") },
    { goods: "Wine, sparkling wine", at: [2, 7] },
    { goods: "Box wine", at: [2, 7], shelf: "bottom" },
  ],
  // The price-drop end caps at the natural foods end (photo 31, placement confirmed): chocolates
  // on the run between aisles 0 and 1, pasta and soup on the run between 1 and 2. They hold
  // whatever is on sale, so their goods change.
  "aisle1-south": [
    { goods: "Oat milk, almond milk, soy milk, plant milks", at: [0, 4.9] },
    { goods: "Boxed chocolates, After Eight, Quality Street, Turtles", at: [0, 0.6], side: "Sale end cap", photo: w2("aisles/31-price-drop-endcaps") },
  ],
  // Baking and coffee end caps on the run between aisles 1 and 2.
  "aisle1-north": [
    { goods: "Dried pasta, soup, pasta sauce", at: [0, 0.6], side: "Sale end cap", photo: w2("aisles/31-price-drop-endcaps") },
    { goods: "Baking chocolate, cocoa, pumpkin pie filling, sugar, flour", at: [14, 14.6], side: "End cap", photo: w2("hall/13-endcap-cocoa-and-nuts") },
    { goods: "Coffee, coffee pods, maple syrup, pancake mix", at: [14, 14.6], side: "End cap" },
  ],
  "aisle2-north": [
    { goods: "Shredded coconut, coconut flakes, chopped nuts, sliced almonds, baking nuts", at: [1.5, 4.5] },
  ],
  "aisle3-north": [{ goods: "Canned soup, dry soup, beans, canned meat, canned fish", photo: w2("aisles/53-aisle-3-sign") }],
  "aisle3-south": [
    { goods: "Hot sauce, Tabasco", shelf: "top", photo: w2("aisles/53-aisle-3-sign") },
    { goods: "Cooking oils, olive oil", shelf: "top" },
    { goods: "Salad dressings, ketchup, mustard, mayonnaise, relish, BBQ sauce" },
    { goods: "Pickles, olives", shelf: "middle" },
  ],
  // Per Sunny, west to east: pasta, sauces and canned tomatoes, canned vegetables. The walk-2
  // notes for photos 10, 11 and 41 name the wrong end as the camera's; read the other way round
  // they agree.
  "aisle4-north": [
    { goods: "Dried pasta, spaghetti, penne, macaroni, lasagna noodles, egg noodles", at: [0, 4.9], photo: w2("aisles/10-aisle-4-from-freezer-end") },
    { goods: "Pasta sauce, canned tomatoes, crushed tomatoes, tomato paste, tomato sauce, gravy", at: [4.9, 9.7], photo: w2("aisles/40-aisle-4-inside") },
    { goods: "Canned corn, canned green beans, canned vegetables", at: [9.7, 14.6], photo: w2("aisles/41-aisle-4-sign") },
    // Knives sit on the 4/5 end cap at the natural foods end, batteries just inside the aisle.
    { goods: "Kitchen knives (promotion)", at: [0, 0.6], side: "Sale end cap" },
    { goods: "Batteries", at: [0, 1.5], photo: w2("aisles/46-batteries-endcap-by-aisle-4") },
  ],
  // West to east: side dishes, rice, Asian sauces, Mexican (taco shells at the freezer end, per Sunny).
  "aisle4-south": [
    { goods: "Knorr sides, Kraft Dinner", at: [0, 3.6], shelf: "bottom" },
    { goods: "Rice, rice noodles", at: [3.6, 7.6] },
    { goods: "Soy sauce, hoisin, gochujang, sriracha, Indian cooking sauces", at: [7.6, 11.7], photo: w2("aisles/51-aisle-4-asian-sauces") },
    { goods: "Rice vinegar", at: [3.6, 7.6], shelf: "low" },
    { goods: "Oyster sauce, sweet chili sauce", at: [7.6, 11.7], shelf: "low" },
    { goods: "Spring roll wrappers, nori", at: [7.6, 11.7], shelf: "bottom" },
    { goods: "Taco kits, taco shells, salsa", at: [11.7, 14.6], photo: w2("aisles/11-aisle-4-from-hall-end") },
  ],
  "aisle5-north": [{ goods: "Baby food", at: [5.8, 9.3] }],
  "aisle6-north": [{ goods: "Potato chips, tortilla chips, cheese twists", photo: w2("aisles/45-aisle-6-sign") }],
  "aisle6-south": [{ goods: "Bottled water, sparkling water, San Pellegrino, drink boxes", photo: w2("aisles/45-aisle-6-sign") }],
  aisle7: [
    { goods: "Candy, chocolate bars, gummies, gum", photo: w2("aisles/44-aisle-7-sign") },
    { goods: "Ice cream cones, sundae toppings, rice cakes, microwave popcorn" },
    { goods: "Hershey's Kisses (seasonal)", at: [14, 14.6], side: "End cap", photo: w2("frozen/39-frozen-vegetables-candy-endcap") },
  ],
};

const isAisle = (id) => /^aisle\d/.test(id);
const along = (f, face) =>
  face ? (face === "north" || face === "south" ? f.w : f.h) : Math.max(f.w, f.h);
const endsOf = (f, face) => {
  if (isAisle(f.id)) return aisleEnds;
  if (!face && ends[f.id]) return ends[f.id];
  const flat = face ? face === "north" || face === "south" : f.w >= f.h;
  return flat ? ["west end", "east end"] : ["north end", "south end"];
};
const shelves = {
  top: "top shelf",
  middle: "middle shelves",
  low: "lower shelves",
  bottom: "bottom shelf",
};

// A spot's place in words: "North side · about 5 steps from the freezer end · top shelf".
export function spotText(f, s) {
  const parts = [];
  if (s.side || s.face) parts.push(s.side ?? s.face + " side");
  if (s.at) {
    const len = along(f, s.face),
      [first, last] = endsOf(f, s.face),
      [from, to] = s.at;
    if (from <= 0.5 && to >= len - 0.5) parts.push("all along");
    else if (from <= 0.5) parts.push("at the " + first);
    else if (to >= len - 0.5) parts.push("at the " + last);
    else {
      const near = from <= len - to,
        n = Math.max(1, Math.round(near ? from : len - to));
      parts.push(`about ${n} ${n === 1 ? "step" : "steps"} from the ${near ? first : last}`);
    }
  }
  if (s.shelf) parts.push(shelves[s.shelf]);
  const text = parts.join(" · ");
  return text && text[0].toUpperCase() + text.slice(1);
}

export const spotsFor = (f) => spots[f.id] ?? [];

// Spot photos count as the fixture's photos too.
export const spotPhotos = (f) => spotsFor(f).map((s) => s.photo).filter(Boolean);

// How thick the band along a block's face is, in steps.
const band = 0.5;

// Where a spot sits within its fixture, as a rectangle in the fixture's own coordinates. Without a
// face it takes the fixture's whole depth (a lane's full width, a wall case's depth); with one, a
// thin band along that face.
export function spotRect(f, { at, face }) {
  const flat = face ? face === "north" || face === "south" : f.w >= f.h,
    [from, to] = at,
    r = flat ? { x: from, y: 0, w: to - from, h: f.h } : { x: 0, y: from, w: f.w, h: to - from };
  if (face === "north" || face === "south") r.h = Math.min(band, f.h);
  if (face === "west" || face === "east") r.w = Math.min(band, f.w);
  if (face === "south") r.y = f.h - r.h;
  if (face === "east") r.x = f.w - r.w;
  return r;
}

// Where one spot ends and the next begins along a fixture: [{ at, face }], one per divider.
// A divider that would cut through another spot on the same shelves is left out, so a stretch
// split only by shelf (or holding an end cap) reads as one.
export function spotBreaks(f) {
  const list = spotsFor(f).filter((s) => s.at),
    shares = (a, b) => !a.shelf || !b.shelf || a.shelf === b.shelf,
    seen = new Set(),
    out = [];
  for (const s of list)
    for (const p of s.at) {
      const key = p + "@" + (s.face ?? "");
      if (seen.has(key) || p <= 0.01 || p >= along(f, s.face) - 0.01) continue;
      seen.add(key);
      const cuts = list.some(
        (o) => o.face === s.face && o.at[0] < p - 0.01 && o.at[1] > p + 0.01 && shares(o, s),
      );
      if (!cuts) out.push({ at: p, face: s.face });
    }
  return out;
}

// End caps named in an aisle's spots sit on the end of the shelf run beside that aisle half:
// [{ id, at }] with the run's id and the cap's stretch along it.
export function endCaps(fixtures) {
  const runs = fixtures.filter((f) => f.kind === "Shelf run"),
    near = (a, b) => Math.abs(a - b) < 0.05,
    out = new Map();
  for (const lane of fixtures.filter((f) => isAisle(f.id)))
    for (const s of spotsFor(lane)) {
      const len = along(lane);
      if (!s.at || !/end cap/i.test(s.side ?? "") || (s.at[0] > 0.01 && s.at[1] < len - 0.01)) continue;
      for (const run of runs)
        if (
          (near(run.y + run.h, lane.y) || near(run.y, lane.y + lane.h)) &&
          run.x < lane.x + lane.w &&
          lane.x < run.x + run.w
        ) {
          const at = s.at.map((p) => Math.round((p + lane.x - run.x) * 100) / 100);
          out.set(run.id + "@" + at, { id: run.id, at });
        }
    }
  return [...out.values()];
}
