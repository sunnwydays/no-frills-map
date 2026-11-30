export const departments = {
  Produce: ["#b3d896", "#61824e"],
  Bakery: ["#f4d59b", "#a0773c"],
  Grocery: ["#eee0a3", "#8a7839"],
  Frozen: ["#b5dbe7", "#538293"],
  Meat: ["#edbcb2", "#ac6d63"],
  Dairy: ["#cfc7e7", "#80709e"],
  Checkout: ["#c8d2ce", "#6c7b74"],
};
export const shape = {
  width: 45,
  height: 30,
  left: 10,
  right: 18,
  bridge: 7,
  leftHeight: 22,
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
) => ({ id, name, category, x, y, w, h, goods, photo, kind });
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
      4.8,
      12,
      3.3,
      7.5,
      "Fruit, vegetables, bananas",
      "produce-main-run.jpg",
      "Display",
    ),
    fixture(
      "bread",
      "Bakery",
      "Bakery",
      0.7,
      11,
      1.8,
      10,
      "Bread, baked goods",
      "produce-alongside-bakery.jpg",
    ),
    fixture(
      "veg",
      "Vegetables",
      "Produce",
      4.9,
      21,
      3.2,
      3.7,
      "Cucumbers, squash, potatoes",
      "produce-alongside-bakery.jpg",
      "Basket",
    ),
    fixture(
      "meat",
      "Meat counter",
      "Meat",
      1,
      27.2,
      8.3,
      2,
      "Meat, chicken",
      "meat-display-cases.jpg",
    ),
    fixture(
      "case",
      "Meat case",
      "Meat",
      11.5,
      25.3,
      5.5,
      1.8,
      "Packaged chicken",
      "meat-display-cases.jpg",
      "Display",
    ),
    fixture(
      "island",
      "Freezer island",
      "Frozen",
      19,
      25.3,
      5.8,
      1.8,
      "Frozen foods",
      "",
      "Freezer",
    ),
    fixture(
      "dairy",
      "Dairy & juice",
      "Dairy",
      31,
      27.6,
      10.5,
      1.7,
      "Milk, yogurt, juice",
      "aisles/aisle-00-dairy-and-juice-wall.jpg",
    ),
    fixture(
      "freezer",
      "Frozen foods",
      "Frozen",
      42.7,
      6.5,
      1.6,
      18.8,
      "Frozen fruit, vegetables, ice cream, pastry",
      "frozen-fruit-and-vegetables.jpg",
      "Freezer",
    ),
    fixture(
      "checkout",
      "Checkout",
      "Checkout",
      36.2,
      1,
      4.8,
      1.9,
      "",
      "front-of-store-produce.jpg",
      "Counter",
    ),
    ...aisleContents.map((goods, i) =>
      fixture(
        "aisle" + i,
        "Aisle " + i,
        "Grocery",
        29.5,
        24.7 - i * 2.8,
        10.8,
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
export function inside(s, x, y) {
  return (
    x >= 0 &&
    x <= s.width &&
    y >= 0 &&
    y <= s.height &&
    (y >= s.height - s.bridge ||
      (x <= s.left && y >= s.height - s.leftHeight) ||
      x >= s.width - s.right)
  );
}
export function fits(s, f) {
  return (
    f.w >= 0.5 &&
    f.h >= 0.5 &&
    f.x >= 0 &&
    f.y >= 0 &&
    f.x + f.w <= s.width + 0.00001 &&
    f.y + f.h <= s.height + 0.00001 &&
    (f.y >= s.height - s.bridge ||
      (f.x + f.w <= s.left && f.y >= s.height - s.leftHeight) ||
      f.x >= s.width - s.right)
  );
}
export function wall(s) {
  return `M0 ${s.height - s.leftHeight} H${s.left} V${s.height - s.bridge} H${s.width - s.right} V0 H${s.width} V${s.height} H0 Z`;
}
export const round = (n) => Math.round(n * 10) / 10;
export const doors = (s) => ({
  start: [s.left / 2, s.height - s.leftHeight + 0.5],
  end: [s.width - s.right * 0.65, 0.5],
});
