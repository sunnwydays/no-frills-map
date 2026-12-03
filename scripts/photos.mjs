// Find store photos by what their notes say: `npm run photos -- limes` or `npm run photos -- fish sauce`.
// Searches the photo notes (store-images/walk-2/inventory.md and store-images/photo-descriptions.md)
// and prints each photo whose notes mention every word, with the matching lines.
import { readFileSync } from "node:fs";

const words = process.argv.slice(2).map((w) => w.toLowerCase());
if (!words.length) {
  console.log("Usage: npm run photos -- <words>");
  process.exit(1);
}

const sources = [
  ["store-images/walk-2/inventory.md", "walk-2/"],
  ["store-images/photo-descriptions.md", ""],
];
// A word matches its plural too: "lime" finds "limes".
const hits = (line) => words.every((w) => line.toLowerCase().includes(w));

let found = 0;
for (const [file, prefix] of sources) {
  let photo = null,
    lines = [];
  const flush = () => {
    if (photo && lines.length && hits(lines.join(" "))) {
      found++;
      console.log("\n" + photo);
      for (const l of lines) if (words.some((w) => l.toLowerCase().includes(w))) console.log("  " + l.trim());
    }
  };
  for (const line of readFileSync(new URL("../" + file, import.meta.url), "utf8").split("\n")) {
    const head = line.match(/^#{2,3} .*?([\w./-]+\.(jpg|webp|png))/i);
    if (head) {
      flush();
      photo = "store-images/" + prefix + head[1];
      lines = [];
    } else if (/^#/.test(line)) {
      flush();
      photo = null;
      lines = [];
    } else if (photo) lines.push(line);
  }
  flush();
}
if (!found) console.log("No photo notes mention: " + words.join(" "));
