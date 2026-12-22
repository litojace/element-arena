import type { Projectile, Zone } from "@arena/shared";
import { describe, expect, it, vi } from "vitest";
import { fxFor } from "../../apps/client/src/fx-engine";
import { duskveilFx } from "../../apps/client/src/skill-fx/duskveil";
import { shadopusFx } from "../../apps/client/src/skill-fx/shadopus";
import type { Pt } from "../../apps/client/src/ultimate-fx/solids";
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

  it("sees through the haunted lantern to a shown fighter behind it", () => {
    const strongest = (fighter?: Pt, hidden = false) => {
      const made = stage(),
        a = move("duskveil", "haunted-lantern"),
        fx = fxFor(made.scene);
      fx.setFighters(
        new Map(fighter ? [["foe", fighter]] : []),
        undefined,
        new Set(hidden ? ["foe"] : []),
      );
      const before = made.strengths.length;
      duskveilFx["haunted-lantern"].zone!(
        made.graphics(),
        {
          id: 4,
          owner: "me",
          ...AT,
          radius: a.radius,
          until: 99,
          ability: a,
          color: colorOf("duskveil"),
        } as unknown as Zone,
        0.5,
        800,
      );
      // The post and the lantern come last.
      return Math.max(...made.strengths.slice(before).slice(-8));
    };
    const behind = { x: AT.x + 8, y: AT.y - 25 };
    expect(strongest()).toBe(1);
    expect(strongest(behind)).toBeLessThan(0.6);
    expect(strongest({ x: AT.x + 8, y: AT.y + 30 })).toBe(1);
    // One in stealth isn't given away by it.
    expect(strongest(behind, true)).toBe(1);
  });

  it("trails Tentacle Lash's tip behind its root, then flicks it past", () => {
    /** How far round its tip is from the way its root goes, along its sweep. */
    const trail = (scene: ReturnType<typeof stage>, k: number) => {
      const from = scene.outlines.length,
        a = move("shadopus", "tentacle-lash");
      shadopusFx["tentacle-lash"].cast!(
        scene.scene,
        a,
        AT.x,
        AT.y,
        0,
        colorOf("shadopus"),
        shotAt(k),
        () => AT,
      );
      const arm = scene.outlines[from],
        n = arm.length / 2,
        mid = (i: number) => ({
          x: (arm[i].x + arm[2 * n - 1 - i].x) / 2,
          y: (arm[i].y + arm[2 * n - 1 - i].y) / 2,
        }),
        root = mid(0),
        off = (p: Pt) => Math.atan2(p.y - root.y, p.x - root.x);
      return off(mid(n - 1)) - off(mid(2));
    };
    // Reduce motion holds it still, half across.
    if ("reduced" in look) return;
    // A new stage each time: every first lash goes the same way.
    const early = trail(stage(), 0.04),
      late = trail(stage(), 0.55);
    expect(Math.abs(early)).toBeGreaterThan(0.45);
    expect(Math.abs(late)).toBeGreaterThan(0.15);
    expect(early * late).toBeLessThan(0);
  });

  it("keeps Tentacle Lash's suckers on the face it slaps with", () => {
    /** Which side of its middle line its suckers are on, all along it. */
    const sides = (k: number) => {
      const { scene, outlines, ellipses } = stage();
      shadopusFx["tentacle-lash"].cast!(
        scene,
        move("shadopus", "tentacle-lash"),
        AT.x,
        AT.y,
        0,
        colorOf("shadopus"),
        shotAt(k),
        () => AT,
      );
      // The arm's silhouette, down one edge and back up the other.
      const arm = outlines[0],
        n = arm.length / 2;
      return arm.slice(1, n / 2).flatMap((p, i) => {
        const q = arm[2 * n - 2 - i],
          mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 },
          half = Math.hypot(p.x - q.x, p.y - q.y) / 2,
          cup = ellipses.find(
            ([x, y, w, h]) =>
              w === h && Math.hypot(x - mid.x, y - mid.y) < half && w < half,
          );
        return cup
          ? [
              Math.sign(
                (cup[0] - mid.x) * (p.x - q.x) + (cup[1] - mid.y) * (p.y - q.y),
              ),
            ]
          : [];
      });
    };
    const all = [0.04, 0.15, 0.3, 0.45, 0.6].map(sides);
    for (const s of all) expect(s.length).toBeGreaterThan(2);
    expect(new Set(all.flat()).size).toBe(1);
  });

  it("throws Ink Jet's blot onward, flat on the floor", () => {
    for (const way of [0, Math.PI]) {
      const made = stage(),
        a = move("shadopus", "ink-jet"),
        shared = { ability: a, color: colorOf("shadopus"), owner: "me" };
      shadopusFx["ink-jet"].projectile!(
        made.graphics(),
        {
          ...shared,
          ...AT,
          id: 9,
          vx: Math.cos(way) * a.speed,
          vy: 0,
          remaining: 1,
        } as unknown as Projectile,
        500,
      );
      const from = made.outlines.length;
      shadopusFx["ink-jet"].impact!(
        made.scene,
        a,
        AT.x,
        AT.y,
        shared.color,
        shotAt(0.4),
      );
      const blot = made.outlines[from],
        on = (p: Pt) => (p.x - AT.x) * Math.cos(way),
        onward = Math.max(...blot.map(on)),
        back = -Math.min(...blot.map(on)),
        ys = blot.map((p) => p.y);
      expect(onward).toBeGreaterThan(back * 1.6);
      expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(onward + back);
    }
  });

  it("keeps Ink Cloud's curls against each other until it fades", () => {
    const { scene, ellipses } = stage(),
      a = move("shadopus", "ink-cloud");
    shadopusFx["ink-cloud"].cast!(
      scene,
      a,
      AT.x,
      AT.y,
      0,
      colorOf("shadopus"),
      shotAt(0.48),
    );
    // The silhouettes: a curl's ink is drawn first, each a wide oval.
    const curls = ellipses.filter(
      ([, , wide, high]) => wide > 40 && Math.abs(high / wide - 0.82) < 0.02,
    );
    expect(curls.length).toBeGreaterThan(8);
    const reached = new Set([0]);
    for (const i of reached)
      curls.forEach(([x, y, wide], j) => {
        const [px, py, w] = curls[i],
          apart = Math.hypot(x - px, (y - py) / 0.82);
        if (apart > 1 && apart < (wide + w) * 0.44) reached.add(j);
        else if (apart <= 1) reached.add(j);
      });
    expect(reached.size).toBe(curls.length);
  });
});
