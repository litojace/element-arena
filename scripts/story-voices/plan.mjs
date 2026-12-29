/**
 * When each line of a clip is said, and how long its page has to stay:
 *
 *   node scripts/story-voices/plan.mjs <takes folder> <plan.json> <clip in clips.json>
 *
 * A line starts with its bubble. The next bubble waits until it is over and
 * its speaker has taken a moment to answer; the page goes once the last line
 * is over.
 */
import { readFileSync, writeFileSync } from "node:fs";

/** From a bubble's first trace to its voice: the bubble is half in. */
const VOICE_AFTER = 100;
/** After a page's last word: the next page's own start is the reaction. */
const PAGE_AFTER = 200;

const [takesFolder, file, mode] = process.argv.slice(2);
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const clips = read(new URL("clips.json", import.meta.url));
if (!Array.isArray(clips[mode]))
  throw new Error(`plan.mjs: clips.json has no clip "${mode}"`);
const takes = read(`${takesFolder}/takes.json`);

/** `2-hmph` is a clip's second reading of `hmph`. */
const lineOf = (id) => id.replace(/^\w-/, "");

const line = (id) => {
  const take = takes[id];
  if (!take)
    throw new Error(`plan.mjs: no take "${id}" in ${takesFolder}/takes.json`);
  return {
    id,
    ms: Math.round((take.seconds + take.lead) * 1000),
    db: take.db ?? 0,
    reaction: clips.reaction[lineOf(id)] ?? clips.usual,
  };
};
const pages = clips[mode].map((page) => ({
  ...page,
  lines: page.lines.map(line),
}));
writeFileSync(
  file,
  JSON.stringify(
    { mode, voiceAfter: VOICE_AFTER, pageAfter: PAGE_AFTER, pages },
    null,
    2,
  ) + "\n",
);
