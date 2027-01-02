import { describe, expect, it, vi } from "vitest";
import { alongSpine } from "../../apps/client/src/champion-redesign/kit";
import { UNIT } from "../../scripts/series/episodes/ep3/cast/the-box";
import {
  PER_CM,
  type CoilTail,
  type Stuck,
} from "../../scripts/series/episodes/ep3/props/coil-tail";
import {
  CAUGHT,
  CURIOUS,
} from "../../scripts/series/episodes/ep3/props/long-tail";
import { BUCKET_DEEP } from "../../scripts/series/episodes/ep3/props/metal-things";
import {
  CALLS,
  HELD,
  HOLDS,
} from "../../scripts/series/episodes/ep3/props/pulling-tail";
import {
  BUCKET_BY_BOX,
  BUCKET_ON_IT,
  HOLDS_BOX,
  LOOP,
} from "../../scripts/series/episodes/ep3/shots/tail-at-rest";

/** (The studio itself needs a browser: only its two measures are asked for.) */
const MEASURES = vi.hoisted(() => ({ BODY_ART_IN_RIG: 0.43, RIG_TALL: 85 }));
vi.mock("../../scripts/series/engine/studio", () => MEASURES);
vi.mock("phaser", () => ({ default: {} }));

const DEEP = BUCKET_DEEP * UNIT * PER_CM,
  ALL = 40;
type Hung = Omit<Stuck, "art">;
/** How far the bucket's bottom is under the lowest edge of the tail before it. */
function under({ spine }: CoilTail, { along, off = [0, 0], turn }: Hung) {
  const [at] = alongSpine(spine, 1, [along, along]),
    bottom = at!.y + off[1] + DEEP * Math.cos((turn * Math.PI) / 180),
    edges = alongSpine(spine, ALL, [0, 1]).map(({ y, half }) => y + half);
  return bottom - Math.max(...edges);
}

describe("episode 3: the bucket behind Coilemur's tail", () => {
  const caught = CAUGHT.find(({ thing }) => thing === "bucket")!;
  // (Lower than the tail's edge, it would stand nearer to us than the tail that
  // covers it: the council on shot 1, 2 Jan.)
  it.each([
    ["long and curious", CURIOUS, caught],
    ["as it calls", CALLS, HELD.bucket],
    ["as it holds somebody", HOLDS, HELD.bucket],
    ["with the box in it", HOLDS_BOX, BUCKET_BY_BOX],
    ["limp behind its back", LOOP, BUCKET_ON_IT],
  ] as const)("ends above the tail's lower edge, %s", (_, tail, hung) => {
    expect(under(tail, hung)).toBeLessThanOrEqual(-1);
  });
});
