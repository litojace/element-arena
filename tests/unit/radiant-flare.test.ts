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
import { drawZone, playImpact } from "../../apps/client/src/skill-effects";
import { fakeScene } from "./ultimate-scene";

const FLARE = CHARACTERS.lumoth.skills.find((a) => a.id === "radiant-flare")!;
const KINDLE = CHARACTERS.lumoth.skills.find((a) => a.id === "kindle")!;

/** Lumoth's flare hanging, as the server's snapshot brings it to a phone. */
function hangingFlare(kindled: boolean) {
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
  for (let i = 0; i < RULES.tick / 2; i++) a.tick();
  const snapshot = unpackSnapshot(packSnapshot(a.snapshot()));
  return snapshot.zones.find((z) => z.ability.id === FLARE.id)!;
}
/** The burst's edge: the ring that warns of it, and the burst itself. */
function burstWidths(kindled: boolean) {
  const { scene, graphics, widths } = fakeScene();
  const zone = hangingFlare(kindled);
  drawZone(graphics(), zone, 1, 1000, false);
  const warned = Math.max(...widths);
  widths.length = 0;
  // The event names the ability only, at its usual size.
  playImpact(scene, FLARE, zone.x, zone.y, 0x86f0c0, false);
  return { warned, burst: Math.max(...widths) };
}

it("warns of and bursts over the floor it hits: 25% wider when Kindled", () => {
  for (const [kindled, wide] of [
    [false, 1],
    [true, COMBOS.lumoth.radius!],
  ] as const) {
    const { warned, burst } = burstWidths(kindled);
    expect(warned).toBeCloseTo(2 * FLARE.explosion! * wide, 0);
    expect(burst).toBeCloseTo(2 * FLARE.explosion! * wide, 0);
  }
});
