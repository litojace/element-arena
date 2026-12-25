import { describe, expect, it } from "vitest";
import { CHARACTERS, type Ability, type Projectile } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { wombolderFx } from "../../apps/client/src/skill-fx/wombolder";
import { shoveHalf } from "../../apps/client/src/skill-fx/wombolder/rump-bump";
import { SQ, type Pt } from "../../apps/client/src/ultimate-fx/solids";
import { fakeScene } from "./ultimate-scene";

/**
 * Wombolder's redrawn moves show the floor the server hits: no more of it and
 * no less, on every graphics level.
 */
const AT: Pt = { x: 640, y: 360 };
const COLOR = 0xb08a5a;
const FEET = 21;
const { basic, skills } = CHARACTERS.wombolder;
const move = (id: string): Ability =>
  [basic, ...skills].find((a) => a.id === id)!;
const LOOKS = {
  "every effect": {},
  "Low graphics": { density: 0.35 },
  "Reduce motion": { reduced: true },
};
const shotAt =
  (...moments: number[]) =>
  (_ms: number, draw: (k: number) => void) =>
    moments.forEach((k) => draw(k));

describe.each(Object.entries(LOOKS))("Wombolder with %s", (_name, look) => {
  const stage = () => {
    const made = fakeScene({ held: true });
    Object.assign(fxFor(made.scene), look);
    return made;
  };

  it("shoves Rump Bump's earth to the end of its reach, inside its arc", () => {
    const { scene, outlines } = stage(),
      a = move("rump-bump");
    wombolderFx["rump-bump"].cast!(scene, a, AT.x, AT.y, 0, COLOR, shotAt(0.5));
    // What was scraped lies on the floor: heaps stand up from it.
    const scraped = outlines[0].map((p) => ({
      r: Math.hypot(p.x - AT.x, (p.y - AT.y - 12) / SQ),
      way: Math.abs(Math.atan2((p.y - AT.y - 12) / SQ, p.x - AT.x)),
    }));
    expect(Math.max(...scraped.map((p) => p.r))).toBeGreaterThan(a.range * 0.8);
    for (const { r, way } of scraped) {
      expect(r).toBeLessThanOrEqual(a.range);
      expect(way).toBeLessThanOrEqual(shoveHalf(a) + 0.01);
    }
  });

  it("catches Bush Boomerang low, clear of Wombolder's face", () => {
    const a = move("bush-boomerang"),
      /** The highest point drawn of it, against the middle of its owner. */
      top = (from: number, back: boolean) => {
        const { scene, graphics, outlines } = stage();
        fxFor(scene).setFighters(new Map([["me", AT]]));
        wombolderFx[a.id].projectile!(
          graphics(),
          {
            ...{ id: 5, owner: "me", ability: a, color: COLOR },
            ...{ x: AT.x + from, y: AT.y, vx: a.speed, vy: 0 },
            ...{ remaining: 100, back },
          } as unknown as Projectile,
          500,
        );
        return Math.min(...outlines.flat().map((p) => p.y)) - AT.y;
      };
    // Its chin is about at its middle.
    expect(top(5, true)).toBeGreaterThan(-12);
    expect(top(5, true)).toBeGreaterThan(top(5, false) + 15);
    expect(top(120, true)).toBeCloseTo(top(120, false), 5);
  });

  it("raises Burrow Rush's ridge as far as Wombolder is drawn, no further", () => {
    const { scene, outlines } = stage(),
      a = move("burrow-rush"),
      ran = 150;
    wombolderFx["burrow-rush"].cast!(
      scene,
      a,
      AT.x,
      AT.y,
      0,
      COLOR,
      shotAt(0, 0.12),
      () => ({ x: AT.x + ran, y: AT.y }),
    );
    const far = Math.max(...outlines.flat().map((p) => p.x - AT.x));
    expect(far).toBeGreaterThan(ran - 25);
    expect(far).toBeLessThan(ran + 60);
  });

  it("throws Burrow Rush's stones and dust from the floor", () => {
    const { scene } = stage(),
      a = move("burrow-rush"),
      { cast, impact } = wombolderFx["burrow-rush"],
      thrown = () => (fxFor(scene) as any).particles as { y: number }[];
    cast!(scene, a, AT.x, AT.y, 0, COLOR, shotAt(0.05), () => AT);
    const dug = thrown().length;
    expect(dug).toBeGreaterThan(0);
    impact!(scene, a, AT.x, AT.y, COLOR, shotAt(0.2));
    expect(thrown().length).toBeGreaterThan(dug);
    // Within a heap's width of the floor under its feet, never at its middle.
    for (const { y } of thrown())
      expect(Math.abs(y - AT.y - FEET)).toBeLessThan(9);
  });

  it("shows how far Grudge Thump taunts", () => {
    const { scene, widths, outlines } = stage(),
      a = move("grudge-thump");
    wombolderFx["grudge-thump"].cast!(
      scene,
      a,
      AT.x,
      AT.y,
      0,
      COLOR,
      shotAt(0.2, 0.6),
    );
    expect(widths).toContain(a.radius * 2);
    const far = outlines
      .flat()
      .map((p) => Math.hypot(p.x - AT.x, (p.y - AT.y - FEET) / SQ));
    // A clod is a few pixels wide and hops up to 44.
    for (const r of far) expect(r).toBeLessThan(a.radius + 40);
  });

  it("keeps the boomerang about the size that hits", () => {
    const { graphics, outlines } = stage(),
      a = move("bush-boomerang");
    wombolderFx["bush-boomerang"].projectile!(
      graphics(),
      {
        id: 3,
        owner: "me",
        ...AT,
        vx: 820,
        vy: 0,
        remaining: 300,
        ability: a,
        color: COLOR,
      } as unknown as Projectile,
      500,
    );
    const far = Math.max(
      ...outlines.flat().map((p) => Math.hypot(p.x - AT.x, p.y - AT.y + 14)),
    );
    expect(far).toBeGreaterThan(a.radius);
    expect(far).toBeLessThan(a.radius * 2.4);
  });
});
