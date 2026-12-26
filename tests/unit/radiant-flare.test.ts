import { expect, it } from "vitest";
import {
  blankInput,
  CHARACTERS,
  COMBOS,
  packSnapshot,
  RULES,
  ULT_SLOT,
  unpackSnapshot,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation.js";
import {
  drawWindup,
  drawZone,
  playImpact,
} from "../../apps/client/src/skill-effects";
import { windupArea } from "../../apps/client/src/battle/windup-area";
import { fakeScene } from "./ultimate-scene";

const FLARE = CHARACTERS.lumoth.skills.find((a) => a.id === "radiant-flare")!;
const KINDLE = CHARACTERS.lumoth.skills.find((a) => a.id === "kindle")!;

/** What a phone is told of a flare: while it winds up, and once it hangs. */
function snapshots(kindled: boolean) {
  const a = new Arena("FLARE", "duel");
  const me = a.add("me", "Me", "lumoth");
  a.add("them", "Them", "terradon");
  a.start();
  a.phase = "playing";
  a.deadline = 999;
  Object.assign(me, { x: 200, y: 150, ult: RULES.ultMax });
  me.lastInput = { ...blankInput(), aimX: 700, aimY: 150 };
  if (kindled) a.cast(me, KINDLE);
  me.lastInput = { ...me.lastInput, skill: ULT_SLOT };
  const told = () => unpackSnapshot(packSnapshot(a.snapshot()));
  a.tick();
  const winding = told().players.find((p) => p.id === me.id)!;
  for (let i = 0; i < RULES.tick / 2; i++) a.tick();
  const zone = told().zones.find((z) => z.ability.id === FLARE.id)!;
  return { winding, zone };
}
/** How far it will pull (the wind-up), and the burst's edge: warned of, and drawn. */
function burstWidths(kindled: boolean) {
  const { scene, graphics, widths, ellipses } = fakeScene();
  const { winding, zone } = snapshots(kindled);
  expect(winding.charge).toBeTruthy();
  const area = windupArea(winding, FLARE);
  drawWindup(graphics(), area, 200, 150, 0, 700, 150, 0x86f0c0, 0.5, 1000);
  const windup = Math.max(...ellipses.map(([, , wide]) => wide));
  widths.length = 0;
  drawZone(graphics(), zone, 1, 1000, false);
  const warned = Math.max(...widths);
  widths.length = 0;
  // The event names the ability only, at its usual size.
  playImpact(scene, FLARE, zone.x, zone.y, 0x86f0c0, false);
  return { windup, warned, burst: Math.max(...widths) };
}

it("warns of and bursts over the floor it hits: 25% wider when Kindled", () => {
  for (const [kindled, wide] of [
    [false, 1],
    [true, COMBOS.lumoth.radius!],
  ] as const) {
    const { windup, warned, burst } = burstWidths(kindled);
    // The wind-up shows how far it will pull.
    expect(windup).toBeCloseTo(2 * FLARE.radius * wide, 0);
    expect(warned).toBeCloseTo(2 * FLARE.explosion! * wide, 0);
    expect(burst).toBeCloseTo(2 * FLARE.explosion! * wide, 0);
  }
});

it("widens a wind-up only for the move and the time its mark lasts", () => {
  const { winding } = snapshots(true);
  expect(windupArea(winding, KINDLE)).toBe(KINDLE);
  // The mark runs out before the wind-up ends: the server casts it plain.
  const late = structuredClone(winding);
  for (const s of late.statuses) if (s.kind === "mark") s.until = 0;
  expect(windupArea(late, FLARE)).toBe(FLARE);
});
