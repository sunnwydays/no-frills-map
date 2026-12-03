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
  nuts: ["bread wall end", "aisles end"],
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
    { goods: "Green beans", shelf: "bottom" },
  ],
  "produce-fridge": [
    { goods: "Grapes", shelf: "top" },
    { goods: "Salad kits, bagged greens", at: [8.1, 11.2], photo: w2("meat-bakery/21-fresh-beef-and-salad-kits-corner") },
    { goods: "Sprouts, packaged herbs", at: [8.1, 11.2], shelf: "bottom" },
  ],
  produce: [
    { goods: "Grapes", side: "End bin nearest the entrance", photo: w2("produce/24-grapes-and-citrus") },
    { goods: "Berries", side: "Price-drop bins by the front" },
  ],
  veg: [
    { goods: "Potatoes, sweet potatoes, squash", shelf: "top", photo: w2("produce/34-potatoes-squash-roots") },
    { goods: "Onions, rutabaga, chayote, yuca", shelf: "bottom" },
  ],
  meat: [
    { goods: "Beef, steaks, kabobs", at: [0, 5.5], photo: w2("meat-bakery/21-fresh-beef-and-salad-kits-corner") },
    { goods: "Pork", at: [5.5, 7.5] },
    { goods: "Fresh sausages", at: [7.5, 10] },
    { goods: "Chicken", at: [10, 13], photo: w2("meat-bakery/04-fresh-chicken-sausage-pork-and-bread") },
    { goods: "Halal meat", at: [13, 14.5] },
    { goods: "Fresh fish, salmon", at: [14.5, 16.5] },
    { goods: "Hot dogs, smokies", at: [16.5, 20], shelf: "top", photo: w2("meat-bakery/28-hot-dogs-bacon-by-staff-door") },
    { goods: "Ham, lunch kits, ribs", at: [16.5, 20], shelf: "middle" },
    { goods: "Bacon", at: [16.5, 20], shelf: "bottom" },
  ],
  case: [
    { goods: "Sale shrimp, salmon, trout, snow crab bites", photo: w2("hall/27-sale-freezer-snow-crab") },
    { goods: "Frozen hams, turkeys" },
  ],
  island: [
    { goods: "Sale eggs, yogurt", photo: w2("hall/17-sale-freezer-dips-and-meat") },
    { goods: "Frozen flatbreads" },
  ],
  // Sliced bread fills the west end of this wall, then the bulk nuts.
  nuts: [
    { goods: "Sliced bread, bagel thins, snack cakes", at: [0, 4], photo: w2("meat-bakery/05-bread-shelves") },
    { goods: "Bulk nuts, dried fruit, trail mix, seeds", at: [4, 9], photo: w2("meat-bakery/14-bread-racks-and-aisle") },
  ],
  misc: [
    { goods: "Jarred olives, sun-dried tomatoes, antipasto", photo: w2("hall/15-hall-recess-staff-door-racks") },
    { goods: "Panettone, cookie tins, gingerbread kits" },
  ],
  // Photo 16 is filed under hall/ but shows the dairy recess.
  "misc-dairy": [
    { goods: "Snack bars, diapers, mouthwash, de-icing salt, clearance items", photo: w2("hall/16-hall-recess-clearance-cart") },
  ],
  dairy: [
    { goods: "Cheese, shredded cheese", at: [0, 3.5], photo: w2("dairy/29-dairy-wall-yogurt-cheese") },
    { goods: "Cream cheese, sour cream, cottage cheese, margarine", at: [3.5, 6.5] },
    { goods: "Yogurt, kefir, plant-based yogurt", at: [6.5, 10.5], photo: w2("dairy/30-dairy-wall-yogurt") },
    { goods: "Butter, pudding cups, dough tubes", at: [10.5, 12.9] },
    { goods: "Eggs", at: [12.9, 14.9], photo: w2("dairy/07-dairy-wall-toward-freezers") },
  ],
  "dairy-right": [
    { goods: "Juice, iced tea, cold brew", at: [0, 2], photo: w2("dairy/32-juice-and-creamers") },
    { goods: "Coffee creamers", at: [2, 4], shelf: "top" },
    { goods: "Lactose-free milk", at: [2, 4], shelf: "low" },
    { goods: "Cream, half and half, whipping cream", at: [4, 9.4], shelf: "top", photo: w2("dairy/33-milk-and-cream") },
    { goods: "Milk cartons, chocolate milk, protein milk", at: [4, 9.4], shelf: "middle" },
    { goods: "Bagged milk", at: [4, 9.4], shelf: "bottom" },
  ],
  seafood: [
    { goods: "Fish sticks, battered fish, haddock, sole, scallops, calamari, breaded shrimp", at: [0, 1.1], photo: w2("frozen/09-seafood-freezer-corner") },
    { goods: "Smoked salmon, cooked shrimp", at: [1.1, 2.1], shelf: "top" },
    { goods: "Raw shrimp", at: [1.1, 2.1], shelf: "middle" },
    { goods: "Big bags of shrimp, seafood mix, salmon fillets", at: [2.1, 3.2] },
  ],
  freezer: [
    { goods: "Ice cream, ice cream bars", at: [0, 4], photo: w2("frozen/36-ice-cream") },
    { goods: "Popsicles, frozen smoothies", at: [4, 5.5] },
    { goods: "Pie shells, phyllo, puff pastry, frozen waffles, bagels, whipped topping", at: [5.5, 8.5], photo: w2("frozen/37-freezer-wall-long-view") },
    { goods: "Cheesecake, tiramisu, frozen desserts", at: [8.5, 10] },
    { goods: "Frozen fruit, frozen berries", at: [10, 11.5], photo: w2("frozen/39-frozen-vegetables-candy-endcap") },
    { goods: "Frozen vegetables, organic frozen vegetables", at: [11.5, 15.2], photo: w2("frozen/12-freezer-wall-vegetables") },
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
    { goods: "Organic beans, broth, rice, quinoa, crackers", photo: w2("walls/43-natural-foods-corner") },
  ],
  alcohol: [
    { goods: "Beer", at: [0, 2], photo: w2("walls/50-wine") },
    { goods: "Wine, sparkling wine", at: [2, 7] },
    { goods: "Box wine", at: [2, 7], shelf: "bottom" },
  ],
  // Baking and coffee end caps on the run between aisles 1 and 2.
  "aisle1-north": [
    { goods: "Baking chocolate, cocoa, pumpkin pie filling, sugar, flour", at: [12, 12.6], side: "End cap facing the freezers", photo: w2("hall/13-endcap-cocoa-and-nuts") },
    { goods: "Coffee, coffee pods, maple syrup, pancake mix", at: [12, 12.6], side: "End cap facing the freezers" },
  ],
  "aisle3-south": [{ goods: "Hot sauce, Tabasco", shelf: "top", photo: w2("aisles/53-aisle-3-sign") }],
  "aisle4-south": [
    { goods: "Canned corn, canned green beans", at: [0, 4], shelf: "low", photo: w2("aisles/11-aisle-4-from-hall-end") },
    { goods: "Pasta sauces, canned tomatoes", at: [4, 8], photo: w2("aisles/40-aisle-4-inside") },
    { goods: "Dried pasta", at: [8, 12.6], photo: w2("aisles/41-aisle-4-sign") },
    { goods: "Batteries", at: [12, 12.6], side: "End cap facing the freezers", photo: w2("aisles/46-batteries-endcap-by-aisle-4") },
  ],
  "aisle4-north": [
    { goods: "Kitchen knives (promotion)", at: [12, 12.6], side: "End cap facing the freezers" },
    { goods: "Taco kits, taco shells, salsa", at: [0, 2.5] },
    { goods: "Soy sauce, hoisin, gochujang, sriracha, Indian cooking sauces", at: [2.5, 6], photo: w2("aisles/51-aisle-4-asian-sauces") },
    { goods: "Rice vinegar, oyster sauce, sweet chili sauce", at: [2.5, 6], shelf: "low" },
    { goods: "Spring roll wrappers, nori", at: [2.5, 6], shelf: "bottom" },
    { goods: "Rice, rice noodles", at: [6, 9.5] },
    { goods: "Knorr sides, Kraft Dinner", at: [9.5, 12.6], shelf: "bottom", photo: w2("aisles/10-aisle-4-from-freezer-end") },
  ],
  "aisle5-north": [{ goods: "Baby food", at: [5, 8] }],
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
