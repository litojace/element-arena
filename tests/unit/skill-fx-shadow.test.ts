import type { Projectile, Zone } from "@arena/shared";
import { describe, expect, it, vi } from "vitest";
import { fxFor } from "../../apps/client/src/fx-engine";
import { duskveilFx } from "../../apps/client/src/skill-fx/duskveil";
import { coldOf } from "../../apps/client/src/skill-fx/duskveil/cold-flame";
import { shadopusFx } from "../../apps/client/src/skill-fx/shadopus";
import { drawLetGo } from "../../apps/client/src/ultimate-fx/held";
import type { Pt } from "../../apps/client/src/ultimate-fx/solids";
import { WRAITH } from "../../apps/client/src/ultimate-fx/wraith-figure";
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
    const { scene, graphics, ellipses } = stage(),
      fx = fxFor(scene),
      behind = graphics(),
      infront = stage(),
      before = infront.graphics(),
      lasts: number[] = [];
    // Behind the fighter it hides nothing: only what stands in front counts.
    vi.spyOn(fx, "stand").mockImplementation((depth) =>
      depth < AT.y ? behind : before,
    );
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
    // Three fingers and the thumb in front, on both sides of the feet.
    expect(infront.ellipses.length).toBeGreaterThanOrEqual(4 * 3);
    // A face ends about 8 px over the middle; the pool is drawn first.
    for (const [, y, , high] of [...ellipses.slice(0, 2), ...infront.ellipses])
      expect(y - high / 2).toBeGreaterThan(AT.y - 4);
    const across = infront.ellipses.map(([x]) => x - AT.x);
    expect(Math.min(...across)).toBeLessThan(-15);
    expect(Math.max(...across)).toBeGreaterThan(15);
  });

  /** How large an outline is: its width and height together. */
  const size = (pts: Pt[]) => {
    const ys = pts.map((p) => p.y),
      xs = pts.map((p) => p.x);
    return (
      Math.max(...ys) - Math.min(...ys) + Math.max(...xs) - Math.min(...xs)
    );
  };

  it("sinks Shade Crawl's hand at its full size", () => {
    const hand = (k: number) => {
      const { scene, outlines } = stage();
      duskveilFx["shade-crawl"].impact!(
        scene,
        move("duskveil", "shade-crawl"),
        AT.x,
        AT.y,
        colorOf("duskveil"),
        shotAt(k),
      );
      return size(outlines[0]);
    };
    expect(hand(0.9)).toBeCloseTo(hand(0));
  });

  // "lantern-out" plays on the first snapshot without the zone (skill-sounds).
  it("puts Haunted Lantern's flame out as the lantern is taken, however soon, then fades it at its full size", () => {
    const a = move("duskveil", "haunted-lantern"),
      zone = {
        ...{ id: 4, owner: "me", ...AT, radius: a.radius, until: 99 },
        ...{ ability: a, color: colorOf("duskveil") },
      } as unknown as Zone,
      { flame, light } = coldOf(colorOf("duskveil"));
    for (const ends of [a.duration, 1.5]) {
      const made = stage(),
        fx = fxFor(made.scene),
        began = fx.time,
        /** What is drawn `s` seconds after it was hung. */
        at = (s: number) => {
          const paint = made.paints.length,
            outline = made.outlines.length;
          fx.time = began + s * 1000;
          if (s < ends)
            duskveilFx[a.id].zone!(
              made.graphics(),
              zone,
              s / a.duration,
              fx.time,
            );
          drawLetGo(made.scene);
          const strongest = (...colours: number[]) =>
              made.strengths
                .slice(paint)
                .filter((_, i) => colours.includes(made.paints[paint + i]))
                .reduce((most, one) => Math.max(most, one), 0),
            post = made.outlines[outline];
          return {
            flame: strongest(flame, light),
            iron: strongest(WRAITH.ink),
            post: post ? size(post) : 0,
          };
        },
        standing = at(ends - 0.5);
      expect(standing.flame).toBeGreaterThan(0.9);
      expect(at(ends - 0.1).flame).toBeGreaterThan(0.8);
      // The last frame that has it, and the second without.
      expect(at(ends - 0.001).flame).toBeGreaterThan(0.45);
      const out = at(ends + 0.04);
      expect(out.flame).toBe(0);
      expect(out.iron).toBeGreaterThan(0.8);
      const fading = at(ends + 0.12);
      expect(fading.iron).toBeLessThan(0.6);
      expect(fading.post).toBeCloseTo(standing.post);
      expect(at(ends + 0.25).post).toBe(0);
    }
  });

  it("lets the three ghosts go one behind the other, then to where they are", () => {
    const a = move("duskveil", "ghostfire"),
      ghosts = (flown: number) => {
        const { scene, graphics, outlines } = stage(),
          g = graphics();
        expect(scene).toBeDefined();
        return [0, 1, 2].map((i) => {
          const from = outlines.length,
            angle = (i - 1) * 0.11,
            at = {
              x: AT.x + Math.cos(angle) * (30 + flown),
              y: AT.y + Math.sin(angle) * (30 + flown),
            };
          duskveilFx.ghostfire.projectile!(
            g,
            {
              ...{ id: 20 + i, owner: "me", ...at, ability: a },
              ...{ remaining: a.range - flown, color: colorOf("duskveil") },
              ...{ vx: Math.cos(angle) * a.speed },
              ...{ vy: Math.sin(angle) * a.speed },
            } as unknown as Projectile,
            0,
          );
          // Its sheet and its shade come last; the sheet is the wider.
          const xs = outlines
            .slice(from)
            .at(-2)!
            .map((p) => p.x);
          return { nose: Math.max(...xs) - at.x };
        });
      };
    const early = ghosts(50).map((p) => p.nose),
      late = ghosts(260).map((p) => p.nose);
    expect(early[0] - early[1]).toBeGreaterThan(12);
    expect(early[1] - early[2]).toBeGreaterThan(12);
    expect(Math.abs(late[0] - late[2])).toBeLessThan(2);
  });

  it("streams back from the wisp, round a bright core", () => {
    const { outlines, circles, a } = shot(
        duskveilFx,
        "duskveil",
        "lantern-wisp",
      ),
      [flame] = outlines,
      xs = flame.map((p) => p.x - AT.x);
    expect(outlines).toHaveLength(1);
    expect(Math.min(...xs)).toBeLessThan(-a.radius * 2.5);
    expect(Math.max(...xs)).toBeLessThan(a.radius * 2);
    // What hits is where it is brightest.
    for (const [x, y] of circles) {
      expect(Math.hypot(x - AT.x, y - AT.y)).toBeLessThan(2);
    }
    expect(circles).toHaveLength(2);
  });

  it("keeps Ink Cloud's two eyes where it was cast, on the floor", () => {
    const a = move("shadopus", "ink-cloud"),
      eyes = (k: number) => {
        const { scene, ellipses, paints, strengths } = stage();
        shadopusFx["ink-cloud"].cast!(
          scene,
          a,
          AT.x,
          AT.y,
          0,
          colorOf("shadopus"),
          shotAt(k),
          // The caster has walked off: the eyes must not.
          () => ({ x: AT.x + 200, y: AT.y }),
        );
        // The bright middle of each eye is drawn last.
        return paints.at(-1) === 0xffffff
          ? { at: ellipses.slice(-1).concat([ellipses.at(-5)!]), strengths }
          : undefined;
      };
    const open = eyes(0.3)!;
    const [right, left] = open.at;
    expect(left[0]).toBeCloseTo(AT.x - (right[0] - AT.x));
    expect(left[1]).toBe(right[1]);
    // In front of its feet (18 under its middle): its own player and allies
    // see Shadopus there, thin, and behind it they glowed through its cheeks.
    expect(left[1] - left[3] / 2).toBeGreaterThan(AT.y + 18);
    // They fade in and out: faint first and last, shut before the cloud goes.
    expect(eyes(0.03)!.strengths.at(-1)).toBeLessThan(0.75);
    expect(eyes(0.6)!.strengths.at(-1)).toBeLessThan(0.5);
    expect(eyes(0.64)).toBeUndefined();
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

  it.each(["tentacle-lash", "ink-strike"])(
    "never draws an arm of %s over its face, whichever way it aims",
    (ability) => {
      // Its feet are 18 under its middle; what stands as near is over it.
      const near = AT.y + 18 - 8,
        // Half its mask's width, and its mouth: 9.5 over its middle on screen.
        face = { half: 14, mouth: AT.y - 9.5 },
        over: Pt[] = [];
      for (let way = 0; way < 16; way++)
        for (const k of [0.02, 0.2, 0.4, 0.6]) {
          const { scene, graphics } = stage(),
            front = stage(),
            [behind, before] = [graphics(), front.graphics()];
          vi.spyOn(fxFor(scene), "stand").mockImplementation((depth) =>
            depth < near ? behind : before,
          );
          shadopusFx[ability].cast!(
            scene,
            move("shadopus", ability),
            AT.x,
            AT.y,
            (way * Math.PI) / 8,
            colorOf("shadopus"),
            shotAt(k),
            () => AT,
          );
          over.push(...front.outlines.flat());
        }
      expect(over.length).toBeGreaterThan(100);
      expect(
        over.filter(
          (p) => Math.abs(p.x - AT.x) < face.half && p.y < face.mouth,
        ),
      ).toEqual([]);
    },
  );

  it("rounds off the end of an arm where it leaves the body", () => {
    const { scene, outlines } = stage();
    shadopusFx["tentacle-lash"].cast!(
      scene,
      move("shadopus", "tentacle-lash"),
      AT.x,
      AT.y,
      Math.PI / 2,
      colorOf("shadopus"),
      shotAt(0.2),
      () => AT,
    );
    // The dark edge of its silhouette comes first, then its body inside it.
    const [, body] = outlines,
      across = body.slice(0, body.length / 2).map((p, i) => {
        const q = body[body.length - 1 - i];
        return Math.hypot(p.x - q.x, p.y - q.y);
      });
    expect(across[0]).toBeLessThan(Math.max(...across) * 0.3);
  });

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
