import { describe, expect, it } from "vitest";
import tree from "../../apps/client/src/lobby-dens/dens/tree";
import {
  at,
  BEAM,
  BEAM_BOTTOM,
  BEAM_FOOT,
  BEAM_TOP,
  EYE,
  LIGHT_HOOKS,
  OPENING,
  RAFTER,
  RAFTERS,
  ROOF,
  trunkTop,
} from "../../apps/client/src/lobby-dens/tree-roof/geometry";

// The Treehouse's roof is seen from the floor's own eye (owner, 26 Dec: the
// ceiling wasn't beautiful; its lines ran to a point of their own, far under
// the floor). docs/lobby-dens.md, "The Treehouse's roof".

/** The floor's seams, as the den draws them: each a line to y 720. */
const floorSeams = () =>
  [...tree().matchAll(/M(-?[\d.]+) 460L(-?[\d.]+) 720/g)].map((m) => [
    Number(m[1]),
    Number(m[2]),
  ]);

describe("the Treehouse's roof", () => {
  it("runs to the same point as the floor's boards", () => {
    const seams = floorSeams();
    expect(seams.length).toBeGreaterThan(20);
    for (const [far, near] of seams) {
      if (far === EYE.x) continue;
      // Where the seam, drawn on, crosses the room's middle.
      const y = 460 - (260 * (far - EYE.x)) / (near - far);
      expect(Math.abs(y - EYE.y)).toBeLessThan(1);
    }
    for (const X of RAFTERS) {
      const [x1, y1] = at(X, RAFTER.bottom, 0.95),
        [x2, y2] = at(X, RAFTER.bottom, 0.5);
      // The same slope from the eye, near and far.
      expect((x1 - EYE.x) * (y2 - EYE.y)).toBeCloseTo(
        (x2 - EYE.x) * (y1 - EYE.y),
        6,
      );
    }
  });

  it("rests its rafters on the wall's top beam", () => {
    expect(RAFTER.bottom).toBe(BEAM.top);
    expect(at(0, RAFTER.bottom, BEAM.z)[1]).toBe(BEAM_TOP);
    expect(BEAM_TOP).toBeLessThan(BEAM_BOTTOM);
    expect(BEAM_BOTTOM).toBeLessThan(BEAM_FOOT);
  });

  it("lets the trunk out whole, between two rafters", () => {
    const { under } = OPENING;
    // The trunk's sides at the roof (dens/tree.ts trunkD), clear of the edge.
    for (const x of [1352, 1498]) {
      expect(Math.abs(x - under.cx)).toBeLessThan(under.rx - 10);
      expect(trunkTop(x)).toBeLessThan(under.cy);
    }
    // The hole lies in one bay: no rafter's foot on the roof covers more
    // than a hair (3 of its 192) of it, all the way round.
    for (let a = 0; a < Math.PI * 2; a += 0.1) {
      const x = under.cx + Math.cos(a) * under.rx,
        y = under.cy + Math.sin(a) * under.ry,
        X = (x - EYE.x) * (ROOF / (EYE.y - y));
      for (const rafter of RAFTERS)
        expect(Math.abs(X - rafter)).toBeGreaterThan(RAFTER.half - 3);
    }
  });

  it("hangs the string lights from under the beam", () => {
    const art = tree();
    for (const x of LIGHT_HOOKS) {
      const plate = art.match(
        new RegExp(`<ellipse cx="${x}" cy="([\\d.]+)" rx="6" ry="2.6"`),
      );
      expect(plate, `the hook at x ${x}`).toBeTruthy();
      const y = Number(plate![1]);
      expect(y).toBeGreaterThan(BEAM_BOTTOM);
      expect(y).toBeLessThan(BEAM_FOOT);
    }
  });
});
