/**
 * The accent clip's pictures: a card a character, version and line.
 *
 *   node scripts/story-voices/accent-cards.mjs <stills folder> <cards folder>
 *
 * The stills (voltkit.png…) are frames of the film. Words for the owner are
 * in Vietnamese, the lines in the film's English.
 */
import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { cardPainter } from "./card-page.mjs";

const VERSIONS = [
  "Bản đang dùng",
  "Cùng giọng, phát âm kiểu Mỹ",
  "Như số 1, ít chỉnh tiếng hơn",
  "Một giọng Mỹ khác",
  "Giọng mới, tạo từ lời mô tả",
];

const [stills, folder] = process.argv.slice(2);
if (!folder)
  throw new Error("accent-cards.mjs: <stills folder> <cards folder>");
mkdirSync(folder, { recursive: true });
const { characters, lines } = JSON.parse(
  readFileSync(new URL("film-voices.json", import.meta.url), "utf8"),
);
const { draw, close } = await cardPainter();
for (const [who, person] of Object.entries(characters)) {
  const still = resolve(stills, `${who}.png`);
  for (const [number, label] of VERSIONS.entries())
    for (const name of person.lines)
      await draw(
        { still, number, who, label, line: lines[name].text },
        join(folder, `${number}-${name}.png`),
      );
}
await close();
