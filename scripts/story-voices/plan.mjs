/**
 * When each line of the demo is said, and how long its page has to stay:
 *
 *   node scripts/story-voices/plan.mjs <takes folder> <plan.json> <scene|casting>
 *
 * A line starts with its bubble. The next bubble waits until it is over
 * and a breath has passed; the page goes once the last line is over.
 */
import { readFileSync, writeFileSync } from "node:fs";

/** From a bubble's first trace to its voice: the bubble is half in. */
export const VOICE_AFTER = 100;
/** Between two speakers, and after a page's last word. */
const BREATH = 380;
const PAGE_AFTER = 650;

/** The scene's pages and their lines, in the order said. */
const SCENE = {
  "holding-it": ["humsWrong", "outOfTune"],
  "kept-away": ["keptAway"],
  "with-your-face": ["withYourFace", "hmph"],
  "did-not-ask": ["whyNot", "doesntAsk"],
  "then-dont": ["meNeither", "thenDont"],
  quiet: ["while"],
  horns: ["horns"],
};
const CASTING = {
  "cast-narrator": ["cast-narrator"],
  "cast-wombolder": ["cast-wombolder"],
  "cast-terradon": ["cast-terradon"],
  "cast-cragmuff": ["cast-cragmuff"],
};

const [takesFolder, file, mode] = process.argv.slice(2);
if (mode !== "scene" && mode !== "casting")
  throw new Error(`plan.mjs: "${mode}" is neither scene nor casting`);
const takes = JSON.parse(readFileSync(`${takesFolder}/takes.json`, "utf8"));
const plan = (pages) =>
  Object.fromEntries(
    Object.entries(pages).map(([page, lines]) => [
      page,
      lines.map((id) => ({
        id,
        ms: Math.round((takes[id].seconds + takes[id].lead) * 1000),
      })),
    ]),
  );
writeFileSync(
  file,
  JSON.stringify(
    {
      mode,
      voiceAfter: VOICE_AFTER,
      breath: BREATH,
      pageAfter: PAGE_AFTER,
      scene: plan(SCENE),
      casting: plan(CASTING),
    },
    null,
    2,
  ) + "\n",
);
