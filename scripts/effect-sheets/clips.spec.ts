/**
 * One effect filmed frame by frame in a match (README.md, "Clips"), for
 * clip.py to join: PIECE=entrance:<id>, victory:<id>, ultimate:<champion> or
 * aura:<id> (on one who stands and one who walks).
 * Writes OUT/frames/0000.png on, OUT/round.json (its snapshots, for
 * scripts/pvp-video/audio.spec.ts to render the game's sound from) and
 * OUT/places.json (where the fighter stands on the page, frame by frame: the
 * camera glides as a round starts and ends).
 */
import { test } from "@playwright/test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  cast,
  castUltimate,
  clearLane,
  drawnFacings,
  FPS,
  onPage,
  openMatch,
  seat,
  startPhase,
  step,
  type Seat,
} from "./stage";
import { expectSteadyFacing } from "./facing-check";

const OUT = resolve(process.env.OUT ?? "effect-clip");
const [KIND, ID] = (process.env.PIECE ?? "entrance:rainbow-entrance").split(
  ":",
);
const COURT = process.env.COURT ?? "classic";
const CHAMPION = process.env.CHAMPION ?? "voltkit";
/** Seconds filmed, from half a second before the effect starts. */
const SECONDS = Number(process.env.FILM_SECONDS) || 3.6;
const LEAD_IN = 0.5;
/** A skill cast just before the ultimate (Lumoth's Kindle is 2). */
const PRIME = process.env.PRIME ? Number(process.env.PRIME) : undefined;
/** Others beside the first, each wearing the piece: "dx,dy;dx,dy". */
const BESIDE = (process.env.BESIDE ?? "").split(";").filter(Boolean);
/** The first fighter's own spot, in place of the clearest: "x,y". */
const AT = process.env.AT?.split(",").map(Number) as
  [number, number] | undefined;

const ultimate = KIND === "ultimate";
const aura = KIND === "aura";
const TARGET_DX = 215;

function seats(): Seat[] {
  if (ultimate)
    return [
      { id: "me", champion: ID, dx: 0, dy: 0 },
      {
        id: "Target",
        champion: ID === "voltkit" ? "cindrake" : "voltkit",
        dx: TARGET_DX,
        dy: 0,
        team: 1,
      },
    ];
  const look = { [KIND]: ID };
  if (aura)
    return [
      { id: "me", champion: CHAMPION, dx: 0, dy: 0, facing: "front", look },
      { id: "f1", champion: CHAMPION, dx: -210, dy: 25, stroll: 0.6, look },
    ];
  return ["0,0", ...BESIDE].map((spot, i) => {
    const [dx, dy] = spot.split(",").map(Number);
    return {
      id: i ? `f${i}` : "me",
      champion: CHAMPION,
      dx,
      dy,
      facing: "front",
      look,
    };
  });
}

test(`clip: ${KIND} ${ID} on ${COURT}`, async ({ browser }) => {
  const page = await openMatch(browser);
  await seat(page, seats(), {
    court: COURT,
    at: AT ?? clearLane(COURT, ultimate ? TARGET_DX : 0),
  });
  if (PRIME !== undefined) {
    await cast(page, PRIME);
    await step(page, Math.round(0.8 * FPS));
  }
  const frames = join(OUT, "frames");
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames, { recursive: true });
  const places: unknown[] = [];
  const snaps: unknown[] = [];
  const facings: Record<string, (string | undefined)[]> = {};
  const start = Math.round(LEAD_IN * FPS);
  for (let f = 0; f < SECONDS * FPS; f++) {
    // An aura is there all along: nothing starts it.
    if (f === start && !aura)
      await (ultimate
        ? castUltimate(page)
        : startPhase(page, KIND === "entrance" ? "countdown" : "intermission"));
    await step(page);
    snaps.push(await page.evaluate(() => (window as any).__arena.snapshot()));
    places.push(await onPage(page, "me"));
    for (const [id, way] of Object.entries(await drawnFacings(page)))
      (facings[id] ??= []).push(way);
    await page.screenshot({
      path: join(frames, `${String(f).padStart(4, "0")}.png`),
      animations: "allow",
    });
  }
  writeFileSync(join(OUT, "places.json"), JSON.stringify(places));
  writeFileSync(join(OUT, "round.json"), JSON.stringify({ tick: FPS, snaps }));
  writeFileSync(join(OUT, "facings.json"), JSON.stringify(facings));
  await page.context().close();
  // Who casts may turn to its target and back; anyone else stands steady.
  if (KIND !== "ultimate") expectSteadyFacing(facings, FPS);
});
