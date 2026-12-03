// Where goods sit within a fixture, for the hover card, the fixture panel and search. The map
// still draws whole fixtures; spots only say where to look once you're there.
//
// A spot is { goods, at, shelf, face, side, photo }, every field but goods optional:
// - at: [from, to] in steps along the fixture, from its west end (north end for one that runs
//   north–south). For a block's face, along that face, from its west or north end.
// - shelf: "top", "middle" or "bottom".
// - face: "north", "south", "east" or "west", for the sides of a block that differ.
// - side: how to name that face for shoppers, such as "facing the bread". Defaults to the face.
// - photo: a store photo of the spot, as in fixture photos.

// What to call each end of a fixture, west/north first. Others use "west end" and so on.
const ends = {
  meat: ["produce end", "staff door end"],
  dairy: ["staff door end", "recess end"],
  "dairy-right": ["recess end", "freezer end"],
  "produce-wall": ["entrance end", "meat end"],
  "produce-fridge": ["produce end", "meat end"],
  freezer: ["checkout end", "seafood end"],
  "freezer-meals": ["checkout end", "seafood end"],
};
const aisleEnds = ["natural foods end", "freezer end"];

export const spots = {
  "produce-wall": [
    { goods: "Corn", shelf: "top" },
    { goods: "Green beans", shelf: "bottom" },
  ],
  "produce-fridge": [{ goods: "Grapes", shelf: "top" }],
  meat: [
    { goods: "Beef", at: [0, 4], photo: "walk-2/meat-bakery/21-fresh-beef-and-salad-kits-corner.jpg" },
    { goods: "Pork, sausages, chicken", at: [4, 15], photo: "walk-2/meat-bakery/04-fresh-chicken-sausage-pork-and-bread.jpg" },
    { goods: "Hot dogs, bacon, ham", at: [15, 18.5], photo: "walk-2/meat-bakery/28-hot-dogs-bacon-by-staff-door.jpg" },
  ],
  seafood: [{ goods: "Shrimp, seafood mix, salmon fillets, fish sticks, popcorn chicken" }],
  "aisle3-south": [{ goods: "Hot sauce" }],
  "aisle4-south": [
    {
      goods: "Rice vinegar, soy sauce, hoisin, oyster sauce, sriracha, curry sauces",
      photo: "walk-2/aisles/51-aisle-4-asian-sauces.jpg",
    },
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
const shelves = { top: "top shelf", middle: "middle shelves", bottom: "bottom shelf" };

// A spot's place in words: "North side · about 5 steps from the freezer end · top shelf".
export function spotText(f, s) {
  const parts = [];
  if (s.face) parts.push(s.side ?? s.face + " side");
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
