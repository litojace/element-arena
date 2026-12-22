// Prints the length of each ready-to-paste field in docs/app-store-listing.md
// (the fenced blocks named name, subtitle, promo, description, keywords,
// whatsnew, notes) against Apple's limit, and exits 1 if one is over.
//   node scripts/app-store/listing-lengths.mjs
import { readFileSync } from "node:fs";
const LIMITS = {
  name: 30,
  subtitle: 30,
  promo: 170,
  description: 4000,
  keywords: 100,
  whatsnew: 4000,
  notes: 4000,
};
const doc = readFileSync("docs/app-store-listing.md", "utf8");
let over = false;
for (const [, field, body] of doc.matchAll(/```(\w+)\n([\s\S]*?)\n```/g)) {
  if (!(field in LIMITS)) continue;
  // Keywords count in bytes; the rest in characters.
  const n = field === "keywords" ? Buffer.byteLength(body) : [...body].length;
  if (n > LIMITS[field]) over = true;
  console.log(
    `${field.padEnd(12)} ${String(n).padStart(5)} / ${LIMITS[field]}${n > LIMITS[field] ? "  OVER" : ""}`,
  );
}
process.exit(over ? 1 : 0);
