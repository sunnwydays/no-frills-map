import { isShoppingStop } from "./layout.js";
import { spotsFor, spotText } from "./spots.js";

// Hand-written search words: [item, fixture ids (space separated), other words for it].
// Each fixture's `goods` list is searchable too, and an item here with the same name as a
// good joins it, so "Bathroom tissue" adds "toilet paper" to the goods entry in aisle 5.
export const extra = [
  // Produce
  ["Fruit", "produce", "loose fruit, lemons, pears, peaches, plums, mangoes, pineapple, melon, watermelon, cantaloupe, avocados"],
  ["Oranges", "produce citrus", "navel oranges, citrus"],
  ["Vegetables", "produce-wall veg", "veggies, corn, green beans"],
  ["Asparagus", "veg", "asparagus spears"],
  ["Eggplant", "veg", "aubergine"],
  // The produce wall is an open fridge, so it holds the greens that need to stay cold.
  ["Carrots", "veg produce-wall", "organic carrots, baby carrots"],
  ["Greens", "produce-wall", "celery, cauliflower, cabbage, kale, green onions, scallions, spring onions"],
  ["Garlic", "veg", "garlic bulbs"],
  ["Ginger", "veg", "ginger root"],
  // Herbs fill the top half of the produce wall.
  ["Herbs", "produce-wall", "cilantro, parsley, basil, mint, dill"],
  ["Lettuce", "produce-wall", "romaine, iceberg, leaf lettuce"],
  ["Salad kits", "produce-fridge", "salad, bagged salad, boxed salad, spring mix, bagged spinach, boxed spinach, baby spinach"],
  ["Berries", "produce-fridge", "strawberries, blueberries, raspberries, blackberries"],
  ["Dips", "produce-fridge", "hummus, guacamole, tzatziki, salsa dip"],
  ["Potatoes", "veg", "sweet potatoes, yams"],
  ["Onions", "veg", "red onions, shallots"],
  ["Bananas", "produce", "plantains"],
  // Checkout
  ["Gift cards", "gift-cards", "gift card, prepaid cards"],
  // Bakery
  // The baked goods block holds treats, bagels and naan; loaves are on the bread shelves.
  ["Bread", "bread-wall sliced-bread", "loaf, white bread, whole wheat, sourdough, rye, buns, hamburger buns, hot dog buns, rolls, baguette, english muffins"],
  ["Tortillas", "bread", "wraps, flatbread"],
  ["Baked goods", "bread", "croissants, donuts, doughnuts, cake, cupcakes, danishes, pastries, pie, cookies from the bakery"],
  ["Rotisserie chicken", "hot", "roast chicken, cooked chicken, hot chicken, barbecue chicken"],
  // Deli and cheese
  ["Deli meats", "deli", "cold cuts, lunch meat, sliced meat, ham, salami, prosciutto, pepperoni, sliced turkey, bologna"],
  ["Specialty cheese", "deli", "brie, camembert, parmesan, feta, goat cheese, gouda, blue cheese, havarti"],
  // Meat and fish
  ["Chicken", "meat case", "chicken breast, chicken thighs, chicken wings, drumsticks, whole chicken"],
  ["Beef", "meat case", "ground beef, steak, roast, stewing beef, burgers, hamburger"],
  ["Pork", "meat case", "pork chops, pork loin, ribs, ground pork"],
  ["Hot dogs", "meat", "wieners, franks"],
  ["Ham", "meat", "smoked ham, schneiders ham"],
  ["Fish", "meat", "salmon, tilapia, cod, trout, fresh fish"],
  ["Frozen seafood", "seafood", "seafood, scallops, lobster, crab, frozen fish, frozen salmon"],
  ["Shrimp", "seafood case island", "prawns, frozen shrimp"],
  ["Microwave frozen foods", "case", "microwave meals"],
  // Dairy
  ["Milk", "dairy-right island", "2%, 1%, skim milk, homo milk, whole milk, chocolate milk, lactose free milk, lactaid, cream, coffee cream, half and half, whipping cream"],
  ["Eggs", "dairy island", "egg, egg whites, dozen eggs"],
  ["Yogurt", "dairy island", "yoghurt, greek yogurt, activia, oikos, kefir"],
  ["Butter", "dairy", "margarine, becel"],
  ["Cheese", "dairy", "cheddar, mozzarella, shredded cheese, cheese slices, string cheese, cream cheese, philadelphia, cottage cheese, sour cream"],
  ["Juice", "dairy-right aisle6-south", "orange juice, OJ, apple juice, tropicana, simply orange, lemonade"],
  // Frozen
  ["Ice cream", "freezer", "gelato, frozen yogurt, popsicles, ice cream bars, frozen dessert, Häagen-Dazs, Chapman's"],
  ["Frozen vegetables", "freezer", "frozen peas, frozen corn, frozen veggies, frozen spinach"],
  ["Frozen fruit", "island freezer", "frozen mango, smoothie fruit"],
  ["Puff pastry", "freezer", "pastry dough"],
  ["Phyllo", "freezer", "filo, fillo"],
  ["Frozen meals", "freezer-meals case island", "frozen dinners, tv dinners, frozen entrees, lasagna, frozen foods"],
  ["Frozen pizza", "freezer-meals", "pizza, delissio, pizza pops, pizza pockets"],
  ["Fries", "freezer-meals", "french fries, frozen fries, hash browns, mccain, potato wedges"],
  ["Frozen snacks", "freezer-meals", "chicken nuggets, chicken strips, spring rolls, egg rolls, dumplings, perogies, pierogi, frozen waffles"],
  ["Frozen bread", "freezer", "garlic bread, frozen bagels, frozen buns"],
  // Snacks and natural foods
  ["Snack bars", "chips-bars aisle1-north", "granola bars, cereal bars, nature valley, clif bars, kind bars"],
  ["Protein bars", "chips-bars", "quest bars, power bars"],
  ["Protein powders", "powders", "whey, protein shake, supplements"],
  ["Nuts", "nuts", "almonds, cashews, peanuts, walnuts, pecans, pistachios, trail mix, mixed nuts"],
  ["Seeds", "nuts", "sunflower seeds, pumpkin seeds, chia, flax, hemp hearts"],
  ["Organic pantry foods", "natural", "organic, natural foods, gluten free, vegan, health food"],
  // Aisle 0
  ["Cereal", "aisle0", "cheerios, corn flakes, frosted flakes, special k, raisin bran, rice krispies, oatmeal, oats, porridge, granola"],
  ["Pancake mixes", "aisle0", "pancake mix, waffle mix, aunt jemima"],
  // At the aisle's right (freezer) end.
  ["Maple syrup", "aisle0", "pancake syrup, syrup"],
  // Aisle 1
  ["Plant milks", "aisle1-south", "oat milk, oatmilk, almond milk, soy milk, coconut milk beverage, non-dairy milk, dairy free milk, oatly, silk, alpro"],
  ["Canned milk", "aisle1-south", "evaporated milk, condensed milk, carnation"],
  ["Coffee", "aisle1-south", "ground coffee, coffee beans, instant coffee, K-Cups, coffee pods, nescafe, folgers, maxwell house, tim hortons coffee"],
  ["Tea", "aisle1-south", "green tea, black tea, herbal tea, tea bags, red rose, tetley, chai"],
  ["Spreads", "aisle1-north", "peanut butter, jam, jelly, nutella, honey, almond butter, marmalade, kraft peanut butter"],
  // Aisle 2
  ["Cookies", "aisle2-south", "oreo, chips ahoy, biscuits, digestive cookies"],
  ["Crackers", "aisle2-south", "soda crackers, saltines, ritz, triscuit, goldfish, premium plus"],
  ["Baking supplies", "aisle2-north", "flour, sugar, brown sugar, icing sugar, baking soda, baking powder, yeast, chocolate chips, vanilla, cake mix, frosting, cocoa"],
  ["Spices", "aisle2-north", "salt, pepper, cinnamon, oregano, garlic powder, paprika, cumin, chili powder, seasoning"],
  ["Foil pans", "aisle2-north", "aluminum pans, baking pans, disposable pans"],
  // Aisle 3
  ["Condiments", "aisle3-south", "ketchup, heinz, mustard, mayonnaise, mayo, hellmann's, relish, BBQ sauce, barbecue sauce"],
  ["Salad dressing", "aisle3-south", "ranch, caesar dressing, italian dressing, vinaigrette, kraft dressing"],
  ["Oils", "aisle3-south", "olive oil, vegetable oil, canola oil, cooking oil, cooking spray, pam, vinegar"],
  ["Pickles", "aisle3-south", "dill pickles, gherkins"],
  ["Canned and dry soup", "aisle3-north", "soup, campbell's, broth, stock, chicken broth, bouillon, noodle soup"],
  ["Beans", "aisle3-north", "chickpeas, kidney beans, black beans, lentils, baked beans, refried beans"],
  ["Canned meat", "aisle3-north", "tuna, canned tuna, canned salmon, spam, canned chicken, clover leaf"],
  // Aisle 4
  ["Rice", "aisle4-south", "white rice, brown rice, basmati, jasmine rice, rice noodles"],
  ["Salsa", "aisle4-south", "tostitos salsa, taco sauce"],
  ["Asian sauces", "aisle4-south", "teriyaki, sweet chili sauce, kikkoman, gochujang, plum sauce, sweet and sour sauce, general tao sauce, chili garlic sauce, nori, spring roll wrappers"],
  ["International sauces", "aisle4-south", "curry, curry paste, tikka masala, butter chicken sauce"],
  ["Mexican", "aisle4-south", "taco kits, taco shells, old el paso, tortillas, masa"],
  ["Side dishes", "aisle4-south", "knorr sides, rice mixes, Kraft Dinner, KD, mac and cheese"],
  ["Coconut milk", "natural", "canned coconut milk"],
  ["Pasta", "aisle4-north", "spaghetti, macaroni, penne, noodles, lasagna, fusilli"],
  ["Tomato sauces", "aisle4-north", "pasta sauce, marinara, ragu, prego, tomato paste, canned tomatoes, diced tomatoes, crushed tomatoes"],
  ["Canned vegetables", "aisle4-north", "canned corn, canned peas, canned green beans, canned mushrooms"],
  // Aisle 5
  ["Pet supplies", "aisle5-south", "dog food, cat food, cat litter, kitty litter, pet food, dog treats, cat treats, purina"],
  ["Brooms", "aisle5-south", "mops, dustpan, cleaning supplies, sponges, all purpose cleaner, lysol, windex, bleach, clorox"],
  ["Dish soap", "aisle5-south", "dishwashing liquid, dawn, palmolive, dishwasher tablets, dishwasher detergent, cascade, finish"],
  ["Laundry detergent", "aisle5-south", "laundry soap, tide, gain, fabric softener, dryer sheets, downy, oxiclean"],
  ["Bathroom tissue", "aisle5-north", "toilet paper, tp, charmin, cashmere, royale, facial tissue, tissues, kleenex, scotties"],
  ["Paper towels", "aisle5-north", "bounty, sponge towels, napkins"],
  ["Garbage bags", "aisle5-north", "trash bags, bin bags, glad, compost bags, recycling bags"],
  ["Food wrap", "aisle5-north", "plastic wrap, saran wrap, cling wrap, aluminum foil, tin foil, parchment paper, wax paper, ziploc, sandwich bags, freezer bags"],
  ["Dental", "aisle5-north", "toothpaste, toothbrush, floss, mouthwash, colgate, crest, listerine"],
  ["Hygiene", "aisle5-north", "shampoo, conditioner, body wash, soap, deodorant, razors, dove, personal care"],
  // Aisle 6
  ["Water", "aisle6-south water", "bottled water, sparkling water, spring water, perrier, san pellegrino, bubly, nestle pure life"],
  ["Pop", "aisle6-south", "soda, soft drinks, coke, Coca-Cola, pepsi, sprite, ginger ale, canada dry, root beer, 7Up, diet coke"],
  ["Drink boxes", "aisle6-south", "juice boxes, kids juice"],
  ["Chips", "chips-bars aisle6-north aisle7", "potato chips, doritos, Lay's, ruffles, pringles, cheetos, tortilla chips, crisps"],
  ["Sports drinks", "aisle6-north", "gatorade, powerade, electrolytes"],
  ["Specialty drinks", "aisle6-north", "energy drinks, red bull, monster, iced tea, kombucha, cold brew"],
  // Aisle 7
  ["Candy", "aisle7", "chocolate, chocolate bars, gum, gummies, gummy bears, skittles, M&Ms, mints, sweets, Kit Kat, licorice"],
  ["Cones", "aisle7", "ice cream cones, waffle cones"],
  ["Toppings", "aisle7", "sprinkles, chocolate sauce, caramel sauce, whipped topping"],
  ["Popcorn", "aisle7", "microwave popcorn, kernels"],
  ["Rice cakes", "aisle7", "quaker rice cakes"],
];

// Things this store doesn't sell, so search can say so instead of finding nothing.
export const notSold = ["Butcher's twine", "Five spice", "Food colouring", "Fish sauce"];
const notSoldTerms = { "Food colouring": ["food coloring", "food color", "food dye"], "Butcher's twine": ["kitchen twine", "string"] };

// Goods too vague to be worth a search result.
const skip = new Set(["miscellaneous items"]);
const stopWords = new Set(["a", "an", "and", "of", "the", "for", "some"]);

export const words = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ'’]/g, "")
    .replace(/&/g, " and ")
    .split(/[^a-z0-9%]+/)
    .filter(Boolean);
// The singular forms a word could have: "berries" → berry, "tomatoes" → tomato, "eggs" → egg.
function forms(w) {
  const out = [w];
  if (w.length > 3 && w.endsWith("s") && !/(ss|us|is)$/.test(w)) out.push(w.slice(0, -1));
  if (w.length > 4 && w.endsWith("es")) out.push(w.slice(0, -2));
  if (w.length > 4 && w.endsWith("ies")) out.push(w.slice(0, -3) + "y");
  return out;
}
export const keyOf = (s) => words(s).map((w) => forms(w).at(-1)).join(" ");
const title = (s) => s[0].toUpperCase() + s.slice(1);

// Goods split into single items: "Meat on sale (chicken, pork loin)" gives three.
export const goodsOf = (f) =>
  (f.goods ?? "")
    .split(/[,()]/)
    .map((g) => g.trim())
    .filter((g) => g && !skip.has(g.toLowerCase()));

// The search index for a layout: one entry per item, each with the words that find it.
export function buildIndex(fixtures) {
  const have = new Set(fixtures.filter(isShoppingStop).map((f) => f.id)),
    order = new Map(fixtures.map((f, i) => [f.id, i])),
    entries = new Map();
  function add(name, ids, terms = [], where) {
    const key = keyOf(name);
    let e = entries.get(key);
    if (!e) entries.set(key, (e = { key, name: title(name), ids: new Set(), sale: new Set(), terms: [], where: {}, at: {} }));
    for (const id of ids) if (have.has(id)) (where?.sale ? e.sale : e.ids).add(id);
    // A spot within a fixture, in words, and its stretch for the route; the first one found
    // for a fixture wins.
    if (where && have.has(where.id) && where.text && !(where.id in e.where)) {
      e.where[where.id] = where.text;
      if (where.at) e.at[where.id] = { at: where.at, ...(where.face && { face: where.face }) };
    }
    for (const t of [name, ...terms]) {
      const text = title(t.trim()),
        tw = words(text);
      if (tw.length && !e.terms.some((x) => x.text.toLowerCase() === text.toLowerCase()))
        e.terms.push({ text, words: tw.map(forms), name: e.terms.length === 0 });
    }
  }
  for (const f of fixtures)
    if (have.has(f.id)) {
      for (const g of goodsOf(f)) add(g, [f.id]);
      for (const spot of spotsFor(f))
        for (const g of goodsOf(spot))
          add(g, [f.id], [], {
            id: f.id,
            text: spotText(f, spot),
            at: spot.at,
            face: spot.face,
            // A sale end cap's goods change, so it only counts for something sold nowhere else.
            sale: /\bsale\b/i.test(spot.side ?? ""),
          });
    }
  for (const [name, ids, terms] of extra) add(name, ids.split(" "), terms.split(/,\s*/));
  for (const name of notSold) {
    add(name, [], notSoldTerms[name] ?? []);
    entries.get(keyOf(name)).notSold = true;
  }
  for (const e of entries.values()) if (!e.ids.size) e.ids = e.sale;
  return [...entries.values()]
    .filter((e) => e.ids.size || e.notSold)
    .map(({ sale, ...e }) => ({ ...e, ids: [...e.ids].sort((a, b) => order.get(a) - order.get(b)) }));
}

// How well a query matches one term, or 0. Every query word must start a word of the term
// (or be a plural of one); whole-phrase and leading matches rank higher.
function score(q, term) {
  let first = false;
  for (const qw of q) {
    const i = term.words.findIndex((tf) =>
      tf.some((t, k) => (k === 0 ? t.startsWith(qw[0]) : false) || qw.includes(t)),
    );
    if (i < 0) return 0;
    if (i === 0) first = true;
  }
  const exact =
    q.length === term.words.length && q.every((qw, i) => qw.some((f) => term.words[i].includes(f)));
  return (exact ? 100 : first ? 60 : 30) + (term.name ? 5 : 0) - term.words.length;
}

const queryWords = (query) => {
  const q = words(query);
  return q.some((w) => !stopWords.has(w)) ? q.filter((w) => !stopWords.has(w)) : q;
};

// Items matching what a shopper typed, best first: { key, name, term, ids }.
// `term` is the word that matched, such as "Kleenex" for the "Bathroom tissue" item.
export function search(index, query, limit = 8) {
  return ranked(index, queryWords(query))
    .slice(0, limit)
    .map(({ s, ...hit }) => hit);
}

function ranked(index, q) {
  if (!q.length) return [];
  const qf = q.map(forms);
  const hits = [];
  for (const e of index) {
    let best = null;
    for (const t of e.terms) {
      const s = score(qf, t);
      if (s && (!best || s > best.s)) best = { s, t };
    }
    if (best)
      hits.push({
        key: e.key,
        name: e.name,
        term: best.t.text,
        ids: e.ids,
        where: e.where,
        at: e.at,
        ...(e.notSold && { notSold: true }),
        s: best.s,
      });
  }
  return hits.sort((a, b) => b.s - a.s || a.term.length - b.term.length);
}

// A leading amount, such as "6 ", "2 lb " or "3 cans of ".
const amount =
  /^\d+([./]\d+)?\s*(x|lbs?|pounds?|kg|g|grams?|oz|ml|l|litres?|liters?|cans?|bags?|box(es)?|packs?|packages?|bunch(es)?|heads?|dozen|cups?)?\.?\s+(of\s+)?/i;

// The best item for one shopping-list line, or undefined. When the whole line finds nothing
// ("Marina del Rey wild shrimp", "rice vinegar"), the longest run of its words that does wins,
// the better match first and the later words (usually the noun) on a tie.
export function bestMatch(index, entry) {
  const q = queryWords(entry.replace(amount, ""));
  for (let n = q.length; n > 0; n--) {
    let best;
    for (let i = q.length - n; i >= 0; i--) {
      const hit = ranked(index, q.slice(i, i + n))[0];
      if (hit && (!best || hit.s > best.s)) best = hit;
    }
    if (best) {
      const { s, ...hit } = best;
      return hit;
    }
  }
}

// Fixtures that hold sale stock. A trip assumes nothing is on sale, so it only sends a shopper
// there for something sold nowhere else (microwave meals in the sale case).
export const saleSpots = new Set(["case", "island"]);
export const regularSpots = (ids) => {
  const regular = ids.filter((id) => !saleSpots.has(id));
  return regular.length ? regular : ids;
};

// A list marker: "- ", "* ", "• ", "1. ", "2) ".
const bullet = /^\s*([-*•–·]|\d+[.)])\s+/;

// A typed or pasted shopping list split into items: "milk, eggs\nbread" gives three.
// A bulleted line is one item with its bullet dropped, so "- shrimp, frozen" stays whole.
export const splitList = (text) =>
  text
    .split(/\n+/)
    .flatMap((line) => (bullet.test(line) ? [line.replace(bullet, "")] : line.split(/[,;]+/)))
    .map((s) => s.trim())
    .filter(Boolean);
