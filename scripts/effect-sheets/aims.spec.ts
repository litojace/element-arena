/**
 * Basics and skills cast every way round (README.md, "Aims"): whether each
 * leaves the champion where it should, clear of the face, from the front, the
 * side and the back. Writes OUT/<champion>-<move>__<way>__<seconds>.png, for
 * sheet.py. ONLY=<champion:move,…>, COURT, SKIN, WAYS=<way,…>.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  cast,
  castSeats,
  clearLane,
  FPS,
  moveDistance,
  onPage,
  openMatch,
  seat,
  step,
  type Slot,
} from "./stage";

const OUT = resolve(process.env.OUT ?? "effect-aims");
const COURT = process.env.COURT ?? "classic";
/** Each way to aim, as (x, y) on the floor. */
const ALL_WAYS: Record<string, [number, number]> = {
  right: [1, 0],
  "down right": [1, 1],
  down: [0, 1],
  "down left": [-1, 1],
  left: [-1, 0],
  "up left": [-1, -1],
  up: [0, -1],
  "up right": [1, -1],
};
const WAYS = process.env.WAYS?.split(",") ?? Object.keys(ALL_WAYS);
/** Frames after the cast that are kept: the start of a move, close together. */
const FRAMES = [1, 2, 3, 4, 6, 8, 10, 13, 16, 20];
/** What is kept round the fighter's feet, in page pixels. */
const VIEW = { left: 85, up: 105, width: 170, height: 150 };

const MOVES = (
  process.env.ONLY?.split(",") ??
  Object.entries(CHARACTERS).flatMap(([id, c]) =>
    ["basic", ...c.skills.map((_, i) => i)].map((move) => `${id}:${move}`),
  )
).map((piece): [CharacterId, Slot] => {
  const [id, move] = piece.split(":");
  return [id as CharacterId, move === "basic" ? move : Number(move)];
});

mkdirSync(OUT, { recursive: true });
for (const [id, slot] of MOVES)
  test(`aims: ${id} ${slot} on ${COURT}`, async ({ browser }) => {
    const page = await openMatch(browser),
      far = moveDistance(id, slot),
      at = clearLane(COURT, 0);
    for (const way of WAYS) {
      const [x, y] = ALL_WAYS[way]!,
        reach = far / Math.hypot(x, y),
        [caster, target] = castSeats(id, x * reach, { skin: process.env.SKIN });
      await seat(page, [caster!, { ...target!, dy: y * reach }], {
        court: COURT,
        at,
      });
      await cast(page, slot);
      for (let frame = 1; frame <= FRAMES.at(-1)!; frame++) {
        await step(page);
        if (!FRAMES.includes(frame)) continue;
        const feet = await onPage(page, "me"),
          name = `${id}-${slot}__${way}__${(frame / FPS).toFixed(2)}.png`;
        await page.screenshot({
          path: join(OUT, name),
          animations: "allow",
          clip: {
            x: feet.x - VIEW.left,
            y: feet.y - VIEW.up,
            width: VIEW.width,
            height: VIEW.height,
          },
        });
      }
    }
    await page.context().close();
  });
