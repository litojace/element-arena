// Nobody behind a fighter looks worn (docs/den-keepers.md, "Between the
// fighters"): LEAD, 23 Dec, on the eight clips: a nightcap on the player's
// head, the lantern on a friend's antennae, a face on another's brow.
import { describe, expect, it } from "vitest";
import { ROOMS } from "../../apps/client/src/story/den-keepers/rooms";
import { bodyBox } from "../../apps/client/src/story/den-keepers/rooms/fits";
import { slotsOf } from "../../apps/client/src/story/den-keepers/rooms/slots";
import type { Box } from "../../apps/client/src/story/den-keepers/rooms/types";
import { shapesIn } from "../../apps/client/src/story/den-keepers/shapes";
import {
  behindFighters,
  grown,
  type Figure,
  type Sight,
} from "../../apps/client/src/story/den-keepers/sight";
import { looksWorn } from "../../apps/client/src/story/den-keepers/worn";
import type { BodyId } from "../../apps/client/src/story/den-keepers/who";

import { DENS, SIGHTS, STAGES, worldIn, type Den } from "./helpers/den-lives";
import { givesLivesTime } from "./helpers/den-suites/time";

givesLivesTime();

const PARTY = SIGHTS["667x375/4"];
const topOf = ({ parts }: Figure) => Math.min(...parts.map((p) => p[1]));
/** What stands behind the shortest shows over its head. */
const [short] = [...PARTY.fighters].sort((a, b) => topOf(b) - topOf(a));
const friend = PARTY.fighters[3];
/** The place on the walkers' lane nearest to right behind this fighter. */
const rightBehind = (den: Den, id: BodyId, { x }: { x: number }) =>
  slotsOf(id, ROOMS[den])
    .filter((s) => s.surface.kind === "floor")
    .reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));

describe("what LEAD saw worn", () => {
  it.each([
    ["Snoozaku's nightcap in the Treehouse", "tree", "somnara"],
    ["Snoozaku's nightcap on the Beach", "beach", "somnara"],
    ["Snoozaku's nightcap in the Cabin", "cabin", "somnara"],
    ["Tidelotl on the Roof", "roof", "tidewyrm"],
    ["Inkpurr's face in Space", "space", "gloomshade"],
  ] as const)("%s", (_, den, id) => {
    expect(looksWorn(PARTY, rightBehind(den, id, short).box)).toBe(true);
  });

  it("the lantern on a friend's antennae: a gap above them, or beside them", () => {
    const air = ROOMS.roof.surfaces.find((s) => s.kind === "air")!,
      top = topOf(friend),
      side = Math.max(...friend.parts.map((p) => p[2])),
      at = (x: number, y: number) =>
        looksWorn(PARTY, bodyBox("emberwing", air, x, y));
    expect(at(friend.x, top)).toBe(true);
    expect(at(friend.x, top - 8)).toBe(true);
    expect(at(friend.x, top - 40)).toBe(false);
    expect(at(side + 80, top)).toBe(false);
  });
});

it("Inkpurr behind a curtain is where its peep is drawn, round its place", () => {
  const peeps = slotsOf("gloomshade", ROOMS.club).filter(
    (s) => s.surface.kind === "inside",
  );
  expect(peeps.length).toBeGreaterThan(0);
  // Drawn over 255 to 341 where its place is at 290 (the page, 23 Dec).
  for (const { y, box } of peeps) {
    expect(box[1]).toBeLessThan(y - 30);
    expect(box[3]).toBeGreaterThan(y + 30);
  }
});

it("someone low behind a body, or beside it, isn't a hat", () => {
  const sight: Sight = {
      view: [0, 0, 1000, 700],
      fighters: [{ x: 500, parts: [[400, 200, 600, 600]] }],
      controls: [],
      signs: [],
      berth: 10,
    },
    worn = (box: Box) => looksWorn(sight, box);
  expect(worn([450, 150, 550, 250])).toBe(true);
  expect(worn([450, 420, 550, 560])).toBe(false);
  expect(worn([560, 380, 660, 480])).toBe(false);
});

it("the grid has a fighter where its drawing is", () => {
  const sight: Sight = {
    view: [0, 0, 1000, 700],
    fighters: [{ x: 500, parts: [[400, 200, 600, 600]] }],
    controls: [],
    signs: [],
    berth: 10,
  };
  const { at, each } = shapesIn(sight);
  expect(at(500, 210)).toBe(true);
  expect(at(405, 205)).toBe(false);
  expect(at(610, 400)).toBe(false);
  expect(each[0].topAt(500)).toBeCloseTo(200, 0);
  expect(each[0].topAt(700)).toBe(Infinity);
  expect(behindFighters(sight, [450, 300, 550, 400])).toBe(1);
});

it.each(DENS)("%s: the lantern's flame is clear of everybody", (den) => {
  for (const stage of STAGES)
    for (const seed of [1, 2, 3]) {
      const places = worldIn(den, stage, seed).places(),
        lamp = places.find((p) => p.id === "emberwing");
      for (const { id, at } of places) {
        if (!lamp || id === "emberwing") continue;
        const [x0, y0, x1, y1] = grown(at.takes, 23),
          [a0, b0, a1, b1] = lamp.at.takes;
        expect(
          a0 < x1 && x0 < a1 && b0 < y1 && y0 < b1,
          `${id} at ${at.id}, ${stage}, seed ${seed}`,
        ).toBe(false);
      }
    }
});
