/**
 * Every move cast round a block (README.md, "Cover"): what the block hides
 * and what is drawn over it. Writes, for each champion and way, its worst
 * moments in OUT and a line in OUT/<court>-<champion>.json. COURT=<id>,
 * ONLY=<champion:move,…>, WAYS=<way,…>.
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { CHARACTERS, type ArenaId, type CharacterId } from "@arena/shared";
import { installProbe, probe, type Covered } from "./cover-probe";
import { blockOf, spots, WAYS, type Way } from "./cover-spots";
import {
  aimAtSpot,
  cast,
  castSeats,
  FPS,
  moveOf,
  openMatch,
  seat,
  step,
  type Slot,
} from "./stage";

const OUT = resolve(process.env.OUT ?? "effect-cover");
const COURT = (process.env.COURT ?? "ember-forge") as ArenaId;
const ways = (process.env.WAYS?.split(",") as Way[]) ?? WAYS;
/** A look at every third frame. */
const EVERY = 3;
/** The longest a move is watched for, and how long past its own time (s). */
const WATCH = { most: 2.4, past: 0.9 };

const MOVES = (
  process.env.ONLY?.split(",") ??
  Object.entries(CHARACTERS).flatMap(([id, c]) =>
    ["basic", ...c.skills.map((_, i) => i)].map((move) => `${id}:${move}`),
  )
).map((piece): [CharacterId, Slot] => {
  const [id, move] = piece.split(":");
  return [id as CharacterId, move === "basic" ? move : Number(move)];
});
const champions = [...new Set(MOVES.map(([id]) => id))];

mkdirSync(OUT, { recursive: true });
const png = (data: string) => Buffer.from(data.split(",")[1]!, "base64");

for (const id of champions)
  test(`cover: ${id} on ${COURT}`, async ({ browser }) => {
    test.setTimeout(3_600_000);
    const page = await openMatch(browser),
      block = blockOf(COURT),
      found: object[] = [];
    await installProbe(page);
    for (const slot of MOVES.filter(([c]) => c === id).map(([, s]) => s))
      for (const way of ways) {
        const { from, to } = spots(block, way),
          move = moveOf(id, slot),
          [caster, target] = castSeats(id, 0),
          // Nobody stands in a block: on top of it, only the aim.
          foe = way === "onto" ? { x: to.x, y: block.y - 30 } : to;
        await seat(
          page,
          [caster!, { ...target!, dx: foe.x - from.x, dy: foe.y - from.y }],
          { court: COURT, at: [from.x, from.y] },
        );
        await aimAtSpot(page, to);
        await cast(page, slot);
        const lasts = Math.min(
          WATCH.most,
          move.cast + (move.duration || 0.4) + WATCH.past,
        );
        const worst: Partial<
          Record<"hidden" | "over", Covered & { at: number }>
        > = {};
        for (let frame = 0; frame < lasts * FPS; frame += EVERY) {
          await step(page, EVERY);
          const at = (frame + EVERY) / FPS,
            look = await probe(page, block, true);
          for (const key of ["hidden", "over"] as const)
            if (look[key] > 0.01 && look[key] > (worst[key]?.[key] ?? 0))
              worst[key] = { ...look, at };
        }
        const name = `${COURT}__${id}-${slot}__${way}`;
        for (const [key, look] of Object.entries(worst)) {
          writeFileSync(join(OUT, `${name}__${key}.png`), png(look.shown));
          writeFileSync(join(OUT, `${name}__${key}-bare.png`), png(look.bare));
        }
        found.push({
          court: COURT,
          id,
          slot,
          move: move.id,
          way,
          hidden: worst.hidden?.hidden ?? 0,
          hiddenAt: worst.hidden?.at,
          over: worst.over?.over ?? 0,
          overAt: worst.over?.at,
        });
        writeFileSync(
          join(OUT, `${COURT}-${id}.json`),
          JSON.stringify(found, null, 1),
        );
      }
    await page.context().close();
  });
