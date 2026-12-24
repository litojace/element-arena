import { WORLD_ART } from "../../packages/shared/src/world-art";
import { describe, expect, it } from "vitest";
import { CHARACTERS, type Ability, type Zone } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { terradonFx } from "../../apps/client/src/skill-fx/terradon";
import { SQ, type Pt } from "../../apps/client/src/ultimate-fx/solids";
import { fakeScene } from "./ultimate-scene";

/**
 * Terradon's redrawn moves show the floor the server hits: no more and no
 * less of it, on every graphics level.
 */
const AT: Pt = { x: 640, y: 360 };
const { basic, skills } = CHARACTERS.terradon;
const move = (id: string): Ability =>
  [basic, ...skills].find((a) => a.id === id)!;
const LOOKS = {
  "every effect": {},
  "Low graphics": { density: 0.35 },
  "Reduce motion": { reduced: true },
};
/** How far out of the caster on the floor, from the height it is drawn at. */
const away = (p: Pt, foot = 0) =>
  Math.hypot(p.x - AT.x, (p.y - AT.y - foot) / SQ);
/** Runs a shot at the moments given, as the scene's tweens would. */
const shotAt =
  (...moments: number[]) =>
  (_ms: number, draw: (k: number) => void) =>
    moments.forEach((k) => draw(k));

describe.each(Object.entries(LOOKS))("Terradon with %s", (name, look) => {
  const stage = () => {
    const made = fakeScene({ held: true });
    Object.assign(fxFor(made.scene), look);
    return made;
  };

  it("breaks the floor to Aftershock's edge and not past it", () => {
    const { graphics, widths, rings, triangles } = stage(),
      a = move("aftershock"),
      zone = {
        id: 7,
        owner: "me",
        ability: a,
        ...AT,
        radius: a.radius,
        color: 0xc79a5b,
      } as unknown as Zone;
    for (const progress of [0.3, 0.5, 0.52, 0.6, 1])
      terradonFx.aftershock.zone!(graphics(), zone, progress, 0);
    expect(widths).toContain(a.radius * 2);
    // Its last beat hurts as it ends: its edge (its ink, then
    // its line, each time) is as strong then as before.
    expect(rings.slice(-2)).toEqual(rings.slice(0, 2));
    const far = triangles.flatMap(([x1, y1, x2, y2, x3, y3]) => [
      away({ x: x1, y: y1 }),
      away({ x: x2, y: y2 }),
      away({ x: x3, y: y3 }),
    ]);
    // Two to a crack.
    expect(triangles.length).toBeGreaterThan(400);
    // A crack's lit lip is 3 px under it, a thrown plate 14 px over it.
    expect(Math.max(...far)).toBeLessThan(a.radius + 18);
    expect(Math.max(...far)).toBeGreaterThan(a.radius * 0.95);
  });

  it("paints a thrown plate's broken side once: stone, then the dark under it", () => {
    const { graphics, outlines } = stage(),
      a = move("aftershock"),
      zone = {
        id: 8,
        owner: "me",
        ability: a,
        ...AT,
        radius: a.radius,
        color: 0xc79a5b,
      } as unknown as Zone;
    terradonFx.aftershock.zone!(graphics(), zone, 0.52, 0);
    const sides = outlines.filter((o) => o.length === 4);
    // A calm floor throws no plate.
    if ("reduced" in look) return expect(sides).toEqual([]);
    expect(sides.length).toBeGreaterThan(10);
    for (let i = 0; i < sides.length; i += 2) {
      const [, , right, left] = sides[i],
        [top, across] = sides[i + 1];
      expect([top, across]).toEqual([left, right]);
    }
  });

  it("draws a crack and its lip, and a rim and its ink, as one line each", () => {
    const { graphics, triangles, lines, outlines } = stage(),
      a = move("aftershock"),
      zone = {
        id: 10,
        owner: "me",
        ability: a,
        ...AT,
        radius: a.radius,
        color: 0xc79a5b,
      } as unknown as Zone;
    // Just before the third beat: cracks alone, none of them a plain line.
    terradonFx.aftershock.zone!(graphics(), zone, 0.499, 0);
    const cracks = triangles.length;
    expect(cracks).toBeGreaterThan(200);
    expect(lines).toEqual([]);
    // As its jolt is halfway out: a rim more for each stone side.
    outlines.length = 0;
    terradonFx.aftershock.zone!(graphics(), zone, 0.55, 0);
    const sides = outlines.filter((o) => o.length === 4).length,
      rims = (triangles.length - cracks * 2) / 2;
    if ("reduced" in look) return expect([sides, rims]).toEqual([0, 0]);
    expect(rims).toBeGreaterThan(20);
    // One band of stone to each, and one of dark where it is up high enough.
    expect(sides).toBeGreaterThanOrEqual(rims);
    expect(sides).toBeLessThanOrEqual(rims * 2);
  });

  it("lights the tops of the plates it throws, but on Low", () => {
    const { graphics, outlines } = stage(),
      a = move("aftershock"),
      zone = {
        id: 9,
        owner: "me",
        ability: a,
        ...AT,
        radius: a.radius,
        color: 0xc79a5b,
      } as unknown as Zone;
    terradonFx.aftershock.zone!(graphics(), zone, 0.52, 0);
    const tops = outlines.filter((o) => o.length === 6);
    if (name === "every effect") expect(tops).not.toEqual([]);
    else expect(tops).toEqual([]);
  });

  it("ploughs the whole half circle Boulder Swipe hits, inside its reach", () => {
    const { scene, outlines } = stage(),
      a = move("boulder-swipe");
    terradonFx["boulder-swipe"].cast!(
      scene,
      a,
      AT.x,
      AT.y,
      0,
      0xc79a5b,
      shotAt(0, 0.1, 0.2, 0.3),
      () => AT,
    );
    // The furrow is the longest outline drawn.
    const furrow = outlines.reduce((p, q) => (q.length > p.length ? q : p)),
      foot = 13,
      ways = furrow.map((p) =>
        Math.atan2((p.y - AT.y - foot) / SQ, p.x - AT.x),
      );
    expect(Math.min(...ways)).toBeCloseTo(-Math.PI / 2, 1);
    expect(Math.max(...ways)).toBeCloseTo(Math.PI / 2, 1);
    for (const p of furrow) expect(away(p, foot)).toBeLessThan(a.range);
  });

  it("keeps Terradon's own shell in sight over Shell Up's front stones", () => {
    const { scene, outlines } = stage();
    terradonFx["shell-up"].cast!(
      scene,
      move("shell-up"),
      AT.x,
      AT.y,
      0,
      0xc79a5b,
      shotAt(0.3),
      () => AT,
    );
    const front = outlines.filter((o) =>
      o.some((p) => p.y > AT.y + WORLD_ART.fighterFeet + 2),
    );
    expect(front.length).toBeGreaterThanOrEqual(6);
    // The shell it pulls into is over its middle, 20 px to its foot.
    for (const p of front.flat()) expect(p.y).toBeGreaterThan(AT.y + 8);
  });

  it("throws Shell Up's scutes out to the edge of its burst", () => {
    const { scene, ellipses, widths } = stage(),
      a = move("shell-up");
    terradonFx["shell-up"].impact!(
      scene,
      a,
      AT.x,
      AT.y,
      0xc79a5b,
      shotAt(0.2, 0.45),
    );
    expect(widths).toContain(a.burst!.radius * 2);
    // Each scute's shade, 28 px wide, lies under it.
    const out = ellipses
      .filter(([, , w]) => w < 60)
      .map(([x, y]) => away({ x, y }, 11));
    expect(Math.max(...out)).toBeLessThan(a.burst!.radius);
    expect(Math.max(...out)).toBeGreaterThan(a.burst!.radius * 0.8);
  });
});
