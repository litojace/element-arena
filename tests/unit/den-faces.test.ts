// A friend may hide a part of a small Keeper, never its face
// (docs/den-keepers.md, "Between the fighters"): LEAD, 23 Dec. In the
// Treehouse Tidelotl bathed with its face behind a friend's wing.
import { describe, expect, it } from "vitest";
import {
  faceHidden,
  faceOf,
  mustLook,
  waysToLook,
} from "../../apps/client/src/story/den-keepers/faces";
import { isSeen } from "../../apps/client/src/story/den-keepers/minds/choices";
import { ROOMS } from "../../apps/client/src/story/den-keepers/rooms";
import {
  slotsOf,
  type Slot,
} from "../../apps/client/src/story/den-keepers/rooms/slots";
import type { Box } from "../../apps/client/src/story/den-keepers/rooms/types";
import type { Sight } from "../../apps/client/src/story/den-keepers/sight";
import type { BodyId } from "../../apps/client/src/story/den-keepers/who";
import { BODY_IDS, DENS, SIGHTS, STAGES, worldIn } from "./helpers/den-lives";
import { givesLivesTime } from "./helpers/den-suites/time";

givesLivesTime();

/** One fighter, over so much of the place from its left or its right side. */
const hiding = ({ box: [x0, y0, x1, y1] }: Slot, part: number): Sight => {
  const w = x1 - x0,
    [from, to] =
      part > 0 ? [x0 - 200, x0 + part * w] : [x1 + part * w, x1 + 200],
    body: Box = [from, y0 - 200, to, y1 + 200];
  return {
    view: [0, 0, 1600, 720],
    fighters: [{ x: (from + to) / 2, parts: [body] }],
    controls: [],
    signs: [],
    berth: 10,
  };
};
const onFloor = (id: BodyId) =>
  slotsOf(id, ROOMS.club).find((s) => s.surface.kind === "floor")!;

describe.each(["grumblecrag", "tidewyrm", "somnara", "prismatail"] as const)(
  "%s beside a friend",
  (id) => {
    const slot = onFloor(id);
    it("looks the other way", () => {
      expect(mustLook(hiding(slot, 0.45), id, slot)).toBe(1);
      expect(mustLook(hiding(slot, -0.45), id, slot)).toBe(-1);
    });
    it("looks where it likes with nobody near", () => {
      const nobody = { ...hiding(slot, 0.45), fighters: [] };
      expect(waysToLook(nobody, id, slot)).toHaveLength(2);
      expect(mustLook(nobody, id, slot)).toBeUndefined();
    });
    it("doesn't rest where it can't turn its face out", () => {
      const sight = hiding(slot, -0.45);
      expect(isSeen(sight, { id }, slot)).toBe(true);
      expect(isSeen(sight, { id, looks: -1 }, slot)).toBe(true);
      expect(isSeen(sight, { id, looks: 1 }, slot)).toBe(false);
    });
  },
);

it("a face is in its picture, and turns with it", () => {
  for (const id of BODY_IDS)
    for (const slot of slotsOf(id, ROOMS.club).slice(0, 5)) {
      const right = faceOf(id, slot, 1),
        left = faceOf(id, slot, -1),
        [x0, y0, x1, y1] = slot.box;
      for (const [a, b, c, d] of [right, left]) {
        expect(a).toBeGreaterThanOrEqual(x0 - 1e-6);
        expect(b).toBeGreaterThanOrEqual(y0);
        expect(c).toBeLessThanOrEqual(x1 + 1e-6);
        expect(d).toBeLessThanOrEqual(y1);
      }
      expect(right[0] - x0).toBeCloseTo(x1 - left[2], 6);
    }
});

// The Dojo's film, 23 Dec: she turned to the right, and for eight seconds
// her face was behind the corner of a friend's wing. Rounded off, that corner
// left it in sight.
it("a wing hides a face with its corner too", () => {
  const sight = SIGHTS["667x375/4"],
    slot = slotsOf("prismatail", ROOMS.dojo).find(
      (s) => s.surface.kind === "floor" && Math.abs(s.x - 1080) < 6,
    )!;
  expect(mustLook(sight, "prismatail", slot)).toBe(-1);
  expect(faceHidden(sight, faceOf("prismatail", slot, 1))).toBeGreaterThan(0.4);
  expect(faceHidden(sight, faceOf("prismatail", slot, -1))).toBeLessThan(0.15);
});

it("in every den, on every stage, a friend's side is told to the stage", () => {
  let turned = 0;
  for (const den of DENS)
    for (const stage of STAGES)
      for (const { id, at, looks } of worldIn(den, stage).places()) {
        const ways = waysToLook(SIGHTS[stage], id, at);
        expect(
          ways.length,
          `${id} at ${at.id}, ${den} ${stage}`,
        ).toBeGreaterThan(0);
        if (ways.length === 1) turned++;
        expect(looks).toBe(ways.length === 1 ? ways[0] : undefined);
      }
  expect(turned).toBeGreaterThan(20);
});
