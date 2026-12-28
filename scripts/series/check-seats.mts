/**
 * Holds whoever sits to how a sitting body is built (HANDOVER.md, "Sitting"):
 *   npx tsx scripts/series/check-seats.mts [folder for the pictures]
 * Each of the three sits alone, seen from both sides and from the front. Fails
 * if a hip is over the torso's lowest quarter or under its bottom, if that
 * bottom is off the ground its feet stood on, if the near thigh or its heel is
 * off the line the bottom rests on, or if a leg is longer than the game's may
 * be. With a folder, it saves each one as it is
 * drawn, and with its construction lines.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type * as Measure from "./engine/measure-seats";
import { moduleUrl, withFilmPage, withServer } from "./page";

/** How high a hip may be, as a share of the torso. */
const LOWEST_QUARTER = 0.25;
/** How far off the bottom's ground line a thigh or a heel may be, rig units. */
const OFF_GROUND = 1;
const LONGEST = 1.1;

const { seen, pictures } = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(async (module) => {
      const { measureSeats } = (await import(
        /* @vite-ignore */ module
      )) as typeof Measure;
      return measureSeats();
    }, moduleUrl("scripts/series/engine/measure-seats.ts")),
  ),
);
const folder = process.argv[2];
if (folder) {
  mkdirSync(folder, { recursive: true });
  seen.forEach(({ who, facing }, i) =>
    writeFileSync(
      join(folder, `${facing}-${who}.png`),
      Buffer.from(pictures[i].split(",")[1], "base64"),
    ),
  );
}
let wrong = 0;
const tell = (good: boolean, what: string) => {
  if (!good) wrong++;
  console.log(`${good ? "ok   " : "WRONG"} ${what}`);
};
for (const { who, facing, torso, bottom, ground, legs, under } of seen) {
  const it = `${who}, ${facing}`;
  tell(
    Math.abs(bottom - ground) <= OFF_GROUND,
    `${it}: its bottom is ${(bottom - ground).toFixed(1)} under the ground`,
  );
  if (legs.length !== 2) tell(false, `${it}: ${legs.length} legs`);
  for (const { part, hip, long } of legs) {
    const up = (torso.bottom.y - hip.y) / torso.high;
    tell(
      up >= 0 && up <= LOWEST_QUARTER,
      `${it}: ${part}'s hip is ${(up * 100).toFixed(0)}% up the torso`,
    );
    tell(long <= LONGEST, `${it}: ${part} is ${long.toFixed(2)}x the game's`);
  }
  for (const [what, y] of Object.entries(under))
    tell(
      Math.abs(y - bottom) <= OFF_GROUND,
      `${it}: its ${what} is ${(y - bottom).toFixed(1)} under its bottom`,
    );
}
console.log(`${wrong} wrong`);
if (wrong) process.exitCode = 1;
