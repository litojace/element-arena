import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { fakeRig } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));
const IDS = Object.keys(CHARACTERS) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

const START = 50_000;
const ARMS = ["armL", "armR"] as const;
const FACING = { front: Math.PI / 2, back: -Math.PI / 2 };
const CASTS = ["basic", "skill0", "skill1", "skill2", "skill3"] as const;
/** What a lean or a breath may move a shoulder besides (rig pixels). */
const GIVE = 1;
/** How far a thrust may move a shoulder that a ruff hides (Redesign.strikeOut). */
const UNDER_RUFF = 5;

/** The furthest a shoulder goes from its rest during a move. */
function shoulderTravel(
  id: CharacterId,
  move: (typeof CASTS)[number],
  angle: number,
) {
  const { rig, frame, start } = fakeRig(id);
  const { images } = rig as unknown as {
    images: Map<string, { x: number }>;
  };
  const shoulders = () => ARMS.map((arm) => images.get(arm)!.x);
  for (const now of [START - 1000, START - 16]) frame(now, { angle });
  const rest = shoulders();
  start(move, START);
  let most = 0;
  for (let at = 0; at < 60; at++) {
    frame(START + at * 16, { angle });
    shoulders().forEach((x, arm) => {
      most = Math.max(most, Math.abs(x - rest[arm]!));
    });
  }
  return most;
}

// Tidefin's first skill still moved its shoulder out as version 1's did, on
// top of the redesigned arm's own reach: the whole arm hung in the air beside
// the body, from the front and from behind (25 Dec 2026).
describe("a redesigned champion's shoulder as it casts", () => {
  it.each(IDS)("goes no further than its arm's reach: %s", (id) => {
    const design = POLISHED[id]!;
    useRedesign(id, design);
    const reach =
      (design.armReach?.slide ?? 0) +
      GIVE +
      (design.strikeOut ? UNDER_RUFF : 0);
    for (const [side, angle] of Object.entries(FACING))
      for (const move of CASTS)
        expect(
          shoulderTravel(id, move, angle),
          `${move} from the ${side}`,
        ).toBeLessThanOrEqual(reach);
  });
});
