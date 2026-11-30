import { initial, departments, fits } from "./layout.js";

export const storageKey = "bos-map-v8";
// Earlier layouts are no longer wanted; clear them from browsers that still hold them.
try {
  for (const n of [1, 2, 3, 4, 5, 6, 7])
    localStorage.removeItem("bos-map-v" + n);
} catch {}
// A saved layout remembers the starter it grew from; once the starter changes, the saved copy is dropped.
export const seed = [...JSON.stringify(initial)].reduce(
  (h, c) => (h * 31 + c.codePointAt(0)) | 0,
  0,
);
export const starter = () => ({ ...initial, seed });
export function load(key = storageKey) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    if (
      v?.seed === seed &&
      v.shape &&
      Array.isArray(v.fixtures) &&
      v.fixtures.every((f) => departments[f.category] && fits(v.shape, f))
    )
      return v;
  } catch {}
  return null;
}
