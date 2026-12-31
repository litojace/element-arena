/** Voltkit leaps up to the pole in the dark: the head that leaves the stump is
 *  the head that hangs there, with no jump on its way
 *  (scripts/series/episodes/ep1/leap-to-the-pole.ts). */
import { expect, it, vi } from "vitest";
import { placeOf } from "../../scripts/series/engine/arms";
import { FPS } from "../../scripts/series/engine/scene";
import type { Placed } from "../../scripts/series/engine/stage";
import { RIG_TALL } from "../../scripts/series/engine/rig-size";
import type { Studio } from "../../scripts/series/engine/studio";
import {
  LEAP,
  leaping,
  leaps,
} from "../../scripts/series/episodes/ep1/leap-to-the-pole";
import { CLINGS, neckOfHanging } from "../../scripts/series/props/cling";

vi.mock("../../scripts/series/engine/figures", () => ({}));
// (Its props draw with it as they load.)
vi.hoisted(() => vi.stubGlobal("Path2D", class {}));

const studio = { sizeOf: (p: Placed) => p.tall / RIG_TALL } as Studio,
  STANDS: Placed = {
    ...{ id: "voltkit", x: 600, y: 480, tall: 110 },
    ...{ before: false, shadow: false },
  },
  HANGS = { ...STANDS, x: 712, y: 230, clings: CLINGS },
  /** Where the rig has his neck, in rig units, and how far his head leans there
   *  just before he gets hold (`film.joints`, 65.77 s). */
  NECK = { x: 0, y: -37.8 },
  LEANS = -0.045;
const neckAt = (t: number) => {
  const p = leaps(t) ? { ...STANDS, ...leaping(STANDS, HANGS, t) } : STANDS;
  return { ...placeOf(studio, p, NECK), turn: (p.turn ?? 0) + LEANS };
};
const FRAME = 1 / FPS;

it("his head gets to the very place and turn it hangs at", () => {
  const last = neckAt(LEAP.to - 1e-6),
    hangs = neckOfHanging(HANGS, CLINGS);
  expect(last.x).toBeCloseTo(hangs.x, 1);
  expect(last.y).toBeCloseTo(hangs.y, 1);
  expect(last.turn).toBeCloseTo(hangs.turn, 2);
});
it("he goes there up and to the right, never past it, with no jump", () => {
  let was = neckAt(LEAP.from - FRAME);
  const top = neckOfHanging(HANGS, CLINGS).y;
  for (let t = LEAP.from; t < LEAP.to; t += FRAME) {
    const is = neckAt(t);
    expect(is.y).toBeLessThanOrEqual(was.y + 0.01);
    expect(is.y).toBeGreaterThan(top - 1);
    expect(is.x).toBeGreaterThanOrEqual(was.x - 0.01);
    // (A tenth of all the way in one picture would be one.)
    expect(was.y - is.y).toBeLessThan(0.12 * (neckAt(0).y - top));
    expect(Math.abs(is.turn - was.turn)).toBeLessThan(0.2);
    was = is;
  }
});
