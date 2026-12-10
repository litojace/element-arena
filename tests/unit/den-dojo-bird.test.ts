import { describe, expect, it } from "vitest";
import dojo, {
  DOJO_BIRD,
  DOJO_BIRD_AT,
  DOJO_LANTERN,
  DOJO_PERCH,
  lanternRoofAt,
} from "../../apps/client/src/lobby-dens/dens/dojo";

// The Dojo's garden bird stands on the stone lantern's roof (owner, 9 Dec:
// it stood floating off the lantern). It is placed from the lantern's own
// numbers, so it stays on it wherever the lantern goes.

// The painted bird (scenery.ts perched): its legs at x 0 to 3 of its own
// units, ending at y 9; its beak's tip at x -17.5; its body from x -17.5
// to 27 and y -12.2 to 9.
const LEGS = { x0: 0, x1: 3, foot: 9 };
const BODY = { x0: -17.5, x1: 27, y0: -12.2, y1: 9 };
const at = (x: number, y: number) => ({
  x: DOJO_BIRD_AT.x + x * DOJO_BIRD_AT.s,
  y: DOJO_BIRD_AT.y + y * DOJO_BIRD_AT.s,
});

describe("the dojo's garden bird", () => {
  it("stands with both feet on the lantern's roof, in its ink", () => {
    for (const x of [LEGS.x0, LEGS.x1]) {
      const foot = at(x, LEGS.foot);
      const roof = lanternRoofAt(foot.x);
      // On the roof's slope, inside its eaves.
      expect(Math.abs(foot.x)).toBeLessThan(DOJO_LANTERN.half - 2);
      // The roof's ink is 3 wide about its line: the foot ends in it,
      // never in the air above it or down in the stone.
      expect(
        foot.y - roof,
        `a foot ends at y ${foot.y.toFixed(1)}, the roof's line at ${roof.toFixed(1)}`,
      ).toBeGreaterThanOrEqual(-1.5);
      expect(foot.y - roof).toBeLessThanOrEqual(1.5);
    }
    // The legs' middle is the perch.
    const mid = at((LEGS.x0 + LEGS.x1) / 2, LEGS.foot);
    // (Rounded to a tenth, as the den's numbers are.)
    expect(Math.abs(mid.x - DOJO_PERCH.x)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(mid.y - DOJO_PERCH.y)).toBeLessThanOrEqual(0.1);
  });

  it("keeps its beak clear of the finial", () => {
    // The finial: a ball of radius 4 (ink 2) on the apex.
    expect(at(BODY.x0, 0).x).toBeGreaterThan(5);
  });

  it("is painted whole inside its picture", () => {
    const tl = at(BODY.x0, BODY.y0),
      br = at(BODY.x1, BODY.y1);
    expect(tl.x).toBeGreaterThanOrEqual(DOJO_BIRD.x);
    expect(tl.y).toBeGreaterThanOrEqual(DOJO_BIRD.y);
    expect(br.x).toBeLessThanOrEqual(DOJO_BIRD.x + DOJO_BIRD.w);
    expect(br.y + 1).toBeLessThanOrEqual(DOJO_BIRD.y + DOJO_BIRD.h);
  });

  it("is drawn in the lantern's own group, on the roof drawn from the same numbers", () => {
    const L = DOJO_LANTERN;
    const markup = dojo();
    const group = markup.indexOf(`<g transform="translate(${L.x} ${L.y})">`);
    expect(group).toBeGreaterThan(-1);
    const roof = markup.indexOf(
      `<path d="M${-L.half} ${L.eave}L0 ${L.apex}L${L.half} ${L.eave}Z"`,
      group,
    );
    const bird = markup.indexOf(`data-paint="bird"`, group);
    expect(roof).toBeGreaterThan(group);
    expect(bird).toBeGreaterThan(roof);
    // Nothing closes the lantern's group between its roof and the bird.
    const between = markup.slice(group, bird);
    const opens = (between.match(/<g[\s>]/g) ?? []).length;
    const closes = (between.match(/<\/g>/g) ?? []).length;
    expect(opens - closes).toBeGreaterThanOrEqual(1);
    expect(markup).toContain(
      `x="${DOJO_BIRD.x}" y="${DOJO_BIRD.y}" width="${DOJO_BIRD.w}" height="${DOJO_BIRD.h}"`,
    );
  });
});
