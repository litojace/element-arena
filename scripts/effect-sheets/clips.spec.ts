/**
 * One effect filmed frame by frame in a match (README.md, "Clips"), for
 * clip.py to join: PIECE=entrance:<id>, victory:<id>, ultimate:<champion>,
 * skill:<champion>:<basic, 0, 1 or 2>, or aura:<id> (on one who stands and
 * one who walks).
 * Writes OUT/frames/0000.png on, OUT/round.json (its snapshots as the
 * game is sent them, for scripts/skill-sfx/play-match.spec.ts to render the
 * game's sound from) and
 * OUT/places.json (where the fighter stands on the page, frame by frame: the
 * camera glides as a round starts and ends).
 */
import { test } from "@playwright/test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  cast,
  castSeats,
  clearLane,
  drawnFacings,
  FPS,
  onPage,
  openMatch,
  seat,
  startPhase,
  step,
  moveDistance,
  targetDistance,
  type Seat,
  type Slot,
} from "./stage";
import { expectSteadyFacing } from "./facing-check";
import { ULT_SLOT, type CharacterId } from "@arena/shared";

const OUT = resolve(process.env.OUT ?? "effect-clip");
const [KIND, ID, MOVE] = (
  process.env.PIECE ?? "entrance:rainbow-entrance"
).split(":");
const COURT = process.env.COURT ?? "classic";
const CHAMPION = process.env.CHAMPION ?? "voltkit";
/** Seconds filmed, from half a second before the effect starts. */
const SECONDS = Number(process.env.FILM_SECONDS) || 3.6;
const LEAD_IN = 0.5;
/** For a quick look: only every so many frames are kept (clip.py needs all). */
const EVERY = Number(process.env.EVERY) || 1;
/** Slow motion: this many pictures of each frame's time. */
const SLOW = Number(process.env.SLOW) || 1;
/** A skill cast just before the ultimate (Lumoth's Kindle is 2). */
const PRIME = process.env.PRIME ? Number(process.env.PRIME) : undefined;
/** Others beside the first, each wearing the piece: "dx,dy;dx,dy". */
const BESIDE = (process.env.BESIDE ?? "").split(";").filter(Boolean);
/** The first fighter's own spot, in place of the clearest: "x,y". */
const AT = process.env.AT?.split(",").map(Number) as
  [number, number] | undefined;

/** Which way the first fighter walks after its cast: "1,0" is right. */
const WALK = process.env.WALK?.split(",").map(Number) as
  [number, number] | undefined;
/** Which way its target walks, the same way (Confuse turns it round). */
const TARGET_WALK = process.env.TARGET_WALK?.split(",").map(Number) as
  [number, number] | undefined;
/** More fighters in a move's film: a JSON list of seats (stage.ts). */
const MORE = JSON.parse(process.env.MORE ?? "[]") as Seat[];
/** Its round upgrades, for an ultimate's wider version: "id,id". */
const RITES = process.env.RITES?.split(",");

/** Runs in the page: this moment as the server sends it (zones by ability id). */
async function wireSnapshot() {
  const m = await import("/rooms.ts" as string);
  return m.packSnapshot((window as any).__arena.snapshot());
}

/** The move filmed; undefined for an entrance or a victory. */
const SLOT: Slot | undefined =
  KIND === "ultimate"
    ? ULT_SLOT
    : KIND !== "skill"
      ? undefined
      : MOVE === "basic"
        ? MOVE
        : Number(MOVE);
/** How far down the screen the target stands (0: level with the caster). */
const TARGET_DY = Number(process.env.TARGET_DY) || 0;
/** How far the target stands; TWO=1 has it cast the same move back. */
const TARGET_DX =
  Number(process.env.TARGET_DX) ||
  (KIND === "skill"
    ? moveDistance(ID as CharacterId, SLOT!)
    : targetDistance(ID as CharacterId));

function seats(): Seat[] {
  if (SLOT !== undefined) {
    const pair = castSeats(ID as CharacterId, TARGET_DX, {
      skin: process.env.SKIN,
      walk: WALK,
      rites: RITES,
    });
    pair[1].walk = TARGET_WALK;
    if (TARGET_DY) pair[1].dy = TARGET_DY;
    if (process.env.TWO) Object.assign(pair[1], { champion: ID, casts: true });
    return [...pair, ...MORE];
  }
  // A skin's own scene plays where its wearer wears none.
  const look: Record<string, string> = ID === "own" ? {} : { [KIND]: ID };
  if (KIND === "aura")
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
      skin: process.env.SKIN,
    };
  });
}

test(`clip: ${KIND} ${ID} ${MOVE ?? ""} on ${COURT}`, async ({ browser }) => {
  const page = await openMatch(browser);
  await seat(page, seats(), {
    court: COURT,
    at: AT ?? clearLane(COURT, SLOT === undefined ? 0 : TARGET_DX),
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
    if (f === start && KIND !== "aura")
      await (SLOT === undefined
        ? startPhase(page, KIND === "entrance" ? "countdown" : "intermission")
        : cast(page, SLOT));
    await step(page, 1, SLOW, async (part) => {
      if (f % EVERY) return;
      snaps.push(await page.evaluate(wireSnapshot));
      places.push(await onPage(page, "me"));
      for (const [id, way] of Object.entries(await drawnFacings(page)))
        (facings[id] ??= []).push(way);
      await page.screenshot({
        path: join(frames, `${String(f * SLOW + part).padStart(4, "0")}.png`),
        animations: "allow",
      });
    });
  }
  writeFileSync(join(OUT, "places.json"), JSON.stringify(places));
  writeFileSync(
    join(OUT, "round.json"),
    JSON.stringify({ tick: FPS * SLOW, snaps }),
  );
  writeFileSync(join(OUT, "facings.json"), JSON.stringify(facings));
  await page.context().close();
  // Who casts may turn to its target and back; anyone else stands steady.
  if (SLOT === undefined) expectSteadyFacing(facings, (FPS * SLOW) / EVERY);
});
