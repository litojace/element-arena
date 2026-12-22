import { describe, expect, it, vi } from "vitest";
import { fxFor } from "../../apps/client/src/fx-engine";
import { duskveilFx } from "../../apps/client/src/skill-fx/duskveil";
import { shadopusFx } from "../../apps/client/src/skill-fx/shadopus";
import { AT, colorOf, LOOKS, move, shotAt, skillStage } from "./skill-stage";

/**
 * Duskveil's and Shadopus's redrawn moves reach as far as they hit, and
 * neither shade nor ink ever lies over anyone but Shadopus as it vanishes.
 */
describe.each(Object.entries(LOOKS))("shadow moves with %s", (_name, look) => {
  const { stage, shot, zone } = skillStage(look);

  it.each([
    [duskveilFx, "duskveil", "lantern-wisp", false],
    [duskveilFx, "duskveil", "shade-crawl", false],
    [duskveilFx, "duskveil", "ghostfire", false],
    [duskveilFx, "duskveil", "haunted-lantern", true],
    [shadopusFx, "shadopus", "ink-jet", false],
  ] as const)(
    "keeps the front of a shot about where it hits (%#)",
    (kit, id, ability, turret) => {
      const { outlines, a } = shot(kit, id, ability, turret),
        front = Math.max(...outlines.flat().map((p) => p.x - AT.x));
      expect(front).toBeGreaterThan(a.radius * 0.5);
      expect(front).toBeLessThan(a.radius * 2.6);
    },
  );

  it("marks how far the haunted lantern shoots", () => {
    const { widths, a } = zone(duskveilFx, "duskveil", "haunted-lantern", 2);
    expect(widths).toContain(a.turret!.range * 2);
  });

  it("holds the feet as long as Shade Crawl roots, clear of the face", () => {
    const { scene, ellipses } = stage(),
      lasts: number[] = [];
    duskveilFx["shade-crawl"].hit!(
      scene,
      AT.x,
      AT.y,
      colorOf("duskveil"),
      (ms, draw) => {
        lasts.push(ms);
        draw(0.5);
      },
    );
    const root = move("duskveil", "shade-crawl").statusDuration! * 1000;
    expect(lasts[0]).toBeGreaterThanOrEqual(root);
    expect(lasts[0]).toBeLessThanOrEqual(root + 250);
    expect(ellipses.length).toBeGreaterThan(4);
    // A face ends about 8 px over the middle.
    for (const [, y, , high] of ellipses)
      expect(y - high / 2).toBeGreaterThan(AT.y - 4);
  });

  it.each(["tentacle-lash", "ink-strike"])(
    "reaches with %s about as far as it hits, no further",
    (ability) => {
      const a = move("shadopus", ability),
        far = [0.1, 0.2].flatMap((k) => {
          const { scene, outlines } = stage();
          shadopusFx[ability].cast!(
            scene,
            a,
            AT.x,
            AT.y,
            0,
            colorOf("shadopus"),
            shotAt(k),
            () => AT,
          );
          return outlines.flat().map((p) => p.x - AT.x);
        });
      expect(Math.max(...far)).toBeGreaterThan(a.range * 0.7);
      expect(Math.max(...far)).toBeLessThan(a.range * 1.12);
    },
  );

  it("hides nobody in Ink Cloud but Shadopus, and only as it goes", () => {
    const a = move("shadopus", "ink-cloud"),
      over = (k: number) => {
        const { scene } = stage(),
          fx = fxFor(scene),
          stand = vi.spyOn(fx, "stand");
        shadopusFx["ink-cloud"].cast!(
          scene,
          a,
          AT.x,
          AT.y,
          0,
          colorOf("shadopus"),
          shotAt(k),
        );
        return stand.mock.calls.length;
      };
    expect(over(0.02)).toBeGreaterThan(0);
    // From here on it is all on the floor, under everyone.
    for (const k of [0.5, 0.7, 0.9]) expect(over(k)).toBe(0);
  });
});
