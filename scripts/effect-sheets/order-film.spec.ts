/**
 * One skill over another, filmed frame by frame in a real match (README.md,
 * "Skill over skill"): a nut in the air over ice cast after it, a shot over a
 * puddle, shots past a wall of fire on both of its sides, and a lance thrown
 * through a garden. Writes
 * OUT/<scene>/0000.png on; SCENES=<name,…> films some of them, COURT=<id>
 * with AT=<x,y> on another court.
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import type { ArenaId, CharacterId } from "@arena/shared";
import { FPS, moveOf, openMatch, seat, step, type Seat } from "./stage";

const OUT = resolve(process.env.OUT ?? "order-film");
/** A court, and where on it the first of them stands: no block near, and none
 * whose front edge lies between a shot and the wall. */
const COURT = (process.env.COURT ?? "frostbite-lake") as ArenaId,
  AT = (process.env.AT ?? "240,460").split(",").map(Number);

/** A move, by who casts it, when (s) and at which spot from the first one. */
interface Cast {
  by: string;
  move: string;
  at: number;
  aim: [number, number];
}
interface Scene {
  seats: Seat[];
  casts: Cast[];
  seconds: number;
}
const foe = (dx: number, dy: number): Seat => ({
  ...{ id: "Target", champion: "lumoth", team: 1, dx, dy },
});
/** A lance thrown across Mossloth's garden at somebody in it. */
const throughTheGarden = (from: [number, number], to: [number, number]) => ({
  seats: [
    { id: "me", champion: "mossloth", dx: 0, dy: 110 },
    { id: "Halcyra", champion: "halcyra", dx: from[0], dy: from[1] },
    foe(...to),
  ],
  casts: [
    { by: "me", move: "overgrowth", at: 0, aim: [220, 0] as [number, number] },
    { by: "Halcyra", move: "skyline-lance", at: 1, aim: to },
  ],
  seconds: 2.5,
});
const SCENES: Record<string, Scene> = {
  "high-over-floor-cast-later": {
    seats: [
      { id: "me", champion: "pyranda", dx: 0, dy: 0 },
      { id: "Glacelle", champion: "glacelle", dx: 10, dy: -110 },
      foe(210, -110),
    ],
    casts: [
      { by: "me", move: "chestnut-mortar", at: 0, aim: [180, 0] },
      { by: "Glacelle", move: "black-ice", at: 0.1, aim: [180, 0] },
    ],
    seconds: 2,
  },
  "low-shot-over-puddle": {
    seats: [
      { id: "me", champion: "voltkit", dx: 0, dy: 0 },
      { id: "Glacelle", champion: "glacelle", dx: 60, dy: -130 },
      foe(330, 0),
    ],
    casts: [
      { by: "Glacelle", move: "black-ice", at: 0, aim: [170, 0] },
      { by: "me", move: "static-lance", at: 1, aim: [330, 0] },
    ],
    seconds: 2,
  },
  "shots-behind-and-before-a-wall": {
    seats: [
      { id: "me", champion: "pyranda", dx: 0, dy: -130 },
      { id: "Voltkit", champion: "voltkit", dx: -130, dy: -75 },
      { id: "Halcyra", champion: "halcyra", dx: -130, dy: 35 },
      foe(240, 0),
    ],
    casts: [
      { by: "me", move: "ember-curtain", at: 0, aim: [0, 0] },
      { by: "Voltkit", move: "static-lance", at: 1, aim: [240, -75] },
      { by: "Halcyra", move: "pinning-quill", at: 1, aim: [240, 35] },
    ],
    seconds: 2.2,
  },
  // Both are theirs (a curtain burns up the other side's shots), and it comes
  // at you: its light has to be enough to dodge it by.
  "enemy-shot-behind-a-wall": {
    seats: [
      { id: "me", champion: "lumoth", dx: 240, dy: -75 },
      { id: "Pyranda", champion: "pyranda", dx: 0, dy: -130, team: 1 },
      { id: "Voltkit", champion: "voltkit", dx: -130, dy: -75, team: 1 },
    ],
    casts: [
      { by: "Pyranda", move: "ember-curtain", at: 0, aim: [0, 0] },
      { by: "Voltkit", move: "static-lance", at: 1, aim: [240, -75] },
    ],
    seconds: 1.8,
  },
  "lance-across-the-garden": throughTheGarden([-20, 0], [330, 0]),
  "lance-down-the-garden": throughTheGarden([150, -150], [230, 90]),
};

const castBy = (page: Page, { by, aim }: Cast, slot: number) =>
  page.evaluate(
    async ({ by, slot, aimX, aimY }) => {
      const m = await import("/rooms.ts" as string),
        a = (window as any).__arena,
        p = a.players.find((q: any) => q.id === by);
      if (slot === m.ULT_SLOT) p.ult = 100;
      a.submit(p, {
        ...m.blankInput(),
        seq: p.ack + 1,
        aimX,
        aimY,
        skill: slot,
      });
    },
    { by, slot, aimX: AT[0]! + aim[0], aimY: AT[1]! + aim[1] },
  );

const wanted = process.env.SCENES?.split(",") ?? Object.keys(SCENES);
for (const name of wanted)
  test(`film: ${name}`, async ({ browser }) => {
    const { seats, casts, seconds } = SCENES[name]!,
      page = await openMatch(browser),
      folder = join(OUT, name);
    mkdirSync(folder, { recursive: true });
    await seat(page, seats, { court: COURT, at: AT });
    for (let f = 0; f < seconds * FPS; f++) {
      for (const c of casts)
        if (f === Math.round(c.at * FPS)) {
          const who = seats.find((s) => s.id === c.by)!.champion as CharacterId;
          await castBy(
            page,
            c,
            [0, 1, 2, 3].find((slot) => moveOf(who, slot).id === c.move)!,
          );
        }
      await step(page);
      await page.screenshot({
        path: join(folder, `${String(f).padStart(4, "0")}.png`),
      });
    }
    await page.context().close();
  });
