import React from "react";
import {
  Amphora,
  Apple,
  Ban,
  Banana,
  Bath,
  Beef,
  Candy,
  Carrot,
  Citrus,
  CookingPot,
  Cookie,
  Coffee,
  Croissant,
  CupSoda,
  Cupcake,
  Droplet,
  Fish,
  Drumstick,
  Dumbbell,
  Flame,
  Gift,
  GlassWater,
  Ham,
  Leaf,
  LeafyGreen,
  Milk,
  Nut,
  PawPrint,
  Pizza,
  Popcorn,
  Receipt,
  Refrigerator,
  Salad,
  Sandwich,
  ShoppingBag,
  ShoppingCart,
  Snowflake,
  Soup,
  Tag,
  Wheat,
  Wine,
  Zap,
  createLucideIcon,
} from "lucide-react";
import { iconFor } from "./layout";

// Lucide has no loaf, so this is a slice of bread drawn in its style.
const Bread = createLucideIcon("bread", [
  [
    "path",
    {
      d: "M5 11a3.5 3.5 0 0 1 0-7h14a3.5 3.5 0 0 1 0 7v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z",
      key: "slice",
    },
  ],
]);

// Fixtures store an icon by name so saved layouts stay plain JSON.
const glyphs = {
  Amphora,
  Apple,
  Ban,
  Banana,
  Bath,
  Beef,
  Bread,
  Candy,
  Carrot,
  Citrus,
  CookingPot,
  Cookie,
  Coffee,
  Croissant,
  CupSoda,
  Cupcake,
  Droplet,
  Fish,
  Drumstick,
  Dumbbell,
  Flame,
  Gift,
  GlassWater,
  Ham,
  Leaf,
  LeafyGreen,
  Milk,
  Nut,
  PawPrint,
  Pizza,
  Popcorn,
  Receipt,
  Refrigerator,
  Salad,
  Sandwich,
  ShoppingBag,
  ShoppingCart,
  Snowflake,
  Soup,
  Tag,
  Wheat,
  Wine,
  Zap,
};
export const iconNames = Object.keys(glyphs);
// A fixture's icon name, or "" when it has none this app can draw.
export const iconOf = (f) => (glyphs[iconFor(f)] ? iconFor(f) : "");
// Unknown names (such as emoji from older saves) render nothing.
export function Glyph({ name, ...props }) {
  const I = glyphs[name];
  return I ? <I strokeWidth={2} {...props} /> : null;
}
