// What a raid's textures take in memory at each graphics level, with today's
// attacks and with the new ones: the most it came to in a recorded fight.
//   npx tsx scripts/boss-skills/memory.ts <recording.json>…
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { FPS, RaidPlayer, type Level, type Recording } from "./raid-player";

const LEVELS: Level[] = ["high", "medium", "low"];
const SIZE = { width: 844, height: 390, scale: 1 };

/** Between the moments it looks at (s): what a fight draws it draws for longer. */
const GLANCE = 0.25;

/** The most the fight's textures came to, looked at once an attack (MB). */
async function most(recording: Recording, level: Level, redrawn: boolean) {
  let mb = 0;
  await RaidPlayer.open(recording, level, SIZE, true, redrawn, async (raid) => {
    for (const { from, to } of recording.skills) {
      await raid.settle(Math.round(from * FPS));
      for (let at = from; at < to; at += GLANCE)
        await raid.step(Math.round(at * FPS));
      mb = Math.max(mb, await raid.textures());
    }
  });
  return mb.toFixed(1);
}
for (const file of process.argv.slice(2)) {
  const recording = JSON.parse(readFileSync(file, "utf8")) as Recording,
    line = [];
  for (const level of LEVELS)
    line.push(
      `${level} ${await most(recording, level, false)} -> ${await most(recording, level, true)}`,
    );
  console.log(
    `${basename(file, ".json")} (MB, today -> new): ${line.join(", ")}`,
  );
}
