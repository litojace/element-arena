// Prints the length of each ready-to-paste field in a listing (the fenced
// blocks named name, subtitle, promo, description, keywords, whatsnew, notes,
// and Google Play's short) against the store's limit, and exits 1 if one is
// over. The App Store's listing by default:
//   node scripts/app-store/listing-lengths.mjs [docs/store/google-play/store-page.md]
import { readFileSync } from "node:fs";
const LIMITS = {
  name: 30,
  subtitle: 30,
  short: 80,
  promo: 170,
  description: 4000,
  keywords: 100,
  whatsnew: 4000,
  notes: 4000,
};
const doc = readFileSync(
  process.argv[2] ?? "docs/app-store-listing.md",
  "utf8",
);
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
