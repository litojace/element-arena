// Where one may be found (docs/den-keepers.md, "Between the fighters"): LEAD,
// 23 Dec, on the first pictures of the seven other dens.
import { describe, expect, it } from "vitest";
import { overAHead } from "../../apps/client/src/story/den-keepers/minds/choices";
import { ROOMS } from "../../apps/client/src/story/den-keepers/rooms";
import { overlap } from "../../apps/client/src/story/den-keepers/rooms/fits";
import {
  slotsOf,
  type Slot,
} from "../../apps/client/src/story/den-keepers/rooms/slots";
import type { Box } from "../../apps/client/src/story/den-keepers/rooms/types";
import {
  behindFighters,
  feetShow,
  mayRest,
  type Sight,
} from "../../apps/client/src/story/den-keepers/sight";
import { BODY_IDS, DENS } from "./helpers/den-lives";

const stage = (more: Partial<Sight> = {}): Sight => ({
  view: [0, 0, 1000, 700],
  fighters: [],
  controls: [],
  signs: [],
  berth: 10,
  ...more,
});
const body: Box = [400, 390, 500, 490];
const fighter = (box: Box) => ({ x: (box[0] + box[2]) / 2, parts: [box] });

describe("behind a fighter", () => {
  it("counts what is drawn, not the corners of its box", () => {
    const at = (box: Box) =>
      behindFighters(stage({ fighters: [fighter(box)] }), [...body]);
    expect(at([300, 300, 600, 600])).toBe(1);
    expect(at([500, 390, 600, 490])).toBe(0);
    // Only the empty corners of the two boxes meet.
    expect(at([485, 290, 585, 405])).toBe(0);
    const half = at([350, 300, 450, 600]);
    expect(half).toBeGreaterThan(0.4);
    expect(half).toBeLessThan(0.55);
  });
});

describe("behind the sign of an open seat", () => {
  const under = (press: Box, words: Box[] = []) =>
    mayRest(stage({ signs: [{ press, words }] }), [...body]);
  it("the empty box round its word may lie over less than half, never the middle", () => {
    expect(under([300, 390, 444, 490])).toBe(true);
    expect(under([300, 390, 448, 490])).toBe(false);
    expect(under([440, 390, 460, 490])).toBe(false);
  });
  it("never under its word", () => {
    expect(under([300, 390, 424, 490], [[405, 400, 420, 420]])).toBe(false);
    expect(under([300, 390, 424, 490], [[330, 400, 380, 420]])).toBe(true);
  });
});

describe("on a raised top", () => {
  const alcove = slotsOf("grumblecrag", ROOMS.dojo).find(
    (s) => s.surface.kind === "top",
  )!;
  it("its feet show, or it is no place", () => {
    const [x0, y0, x1, y1] = alcove.feet!;
    const before = (box: Box) =>
      feetShow(stage({ fighters: [fighter(box)] }), alcove.feet);
    // LEAD: "it reads as standing ON the fighter".
    expect(before([x0 - 20, y0 - 5, x1 + 20, y1 + 300])).toBe(false);
    expect(before([x1 + 5, y0 - 5, x1 + 200, y1 + 300])).toBe(true);
    // On the floor its feet are its own affair.
    expect(feetShow(stage(), undefined)).toBe(true);
  });
  it("nobody is over another's head, whichever came first", () => {
    const floor = slotsOf("tidewyrm", ROOMS.dojo).filter(
      (s) => s.surface.id === "lane",
    );
    const near = (x: number) =>
      floor.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
    const under = near(alcove.x),
      aside: Slot = near(alcove.x + 260);
    expect(overAHead(alcove, under)).toBe(true);
    expect(overAHead(under, alcove)).toBe(true);
    expect(overAHead(alcove, aside)).toBe(false);
    expect(overAHead(under, aside)).toBe(false);
  });
});

describe.each(DENS)("in the %s", (den) => {
  const room = ROOMS[den];
  it("the lantern rests a hand's width clear of cloth and paper", () => {
    const cloth = [
        ...room.objects.filter((o) => o.cloth).map((o) => o.box),
        ...(room.paperWalls ?? []),
      ],
      /** Its flame's lantern, and a hand's width. */
      wide = 30 + 20,
      places = slotsOf("emberwing", room);
    expect(places.length).toBeGreaterThan(0);
    for (const { id, x, box } of places)
      for (const b of cloth)
        expect(
          overlap([x - wide, box[1] - 20, x + wide, box[3] + 20], b),
          `${id} by ${b}`,
        ).toBe(false);
  });
  it("nobody seems to wear what stands behind it", () => {
    for (const o of room.objects.filter((o) => o.worn))
      for (const id of BODY_IDS)
        for (const s of slotsOf(id, room))
          expect(overlap(s.box, o.box), `${id} ${s.id} in ${o.id}`).toBe(false);
  });
});

it("knows the cloth and the backpack LEAD pointed at", () => {
  const named = (den: keyof typeof ROOMS, id: string) =>
    ROOMS[den].objects.find((o) => o.id === id || o.id.startsWith(id));
  expect(named("tree", "backpack")?.worn).toBe(true);
  expect(ROOMS.dojo.paperWalls?.length).toBeGreaterThan(0);
  for (const den of ["club", "cabin"] as const)
    expect(
      ROOMS[den].objects.filter((o) => o.cloth).length,
      den,
    ).toBeGreaterThan(1);
});
