/**
 * The one-voice clip's pictures: a card a line, from one-voice.json.
 *
 *   node scripts/story-voices/one-voice-cards.mjs <stills folder> <cards folder>
 */
import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { cardPainter } from "./card-page.mjs";

const CHOSEN = "Giọng đã chọn";
const TRIAL = "Câu thử, không có trong kịch bản";

const [stills, folder] = process.argv.slice(2);
if (!folder)
  throw new Error("one-voice-cards.mjs: <stills folder> <cards folder>");
mkdirSync(folder, { recursive: true });
const { characters, lines } = JSON.parse(
  readFileSync(new URL("one-voice.json", import.meta.url), "utf8"),
);
const { draw, close } = await cardPainter();
for (const [who, person] of Object.entries(characters)) {
  const still = resolve(stills, `${who}.png`);
  await draw(
    { still, number: "★", who, label: CHOSEN, line: person.reference },
    join(folder, `${who}.png`),
  );
  for (const [n, name] of person.lines.entries()) {
    const { text, shown, label, trial } = lines[name];
    const note = trial ? `${label}<br>${TRIAL}` : label;
    await draw(
      { still, number: n + 1, who, label: note, line: shown ?? text },
      join(folder, `${name}.png`),
    );
  }
}
await close();
