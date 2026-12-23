import type { Zone } from "@arena/shared";
import { describe, expect, it, vi } from "vitest";
import type { Facing } from "../../apps/client/src/animation/controller";
import { fxFor } from "../../apps/client/src/fx-engine";
import type { Follow } from "../../apps/client/src/fx-kits";
import { mosslothFx } from "../../apps/client/src/skill-fx/mossloth";
import { pangroveFx } from "../../apps/client/src/skill-fx/pangrove";
import { swipeHalf } from "../../apps/client/src/skill-fx/pangrove/scale-swipe";
import { SQ, type Pt } from "../../apps/client/src/ultimate-fx/solids";
import {
  AT,
  colorOf,
  FEET,
  LOOKS,
  move,
  shotAt,
  skillStage,
} from "./skill-stage";

/**
 * Pangrove's and Mossloth's redrawn moves show the floor the server hits: no
 * more of it and no less, on every graphics level.
 */
/** How far each point is from the caster, along the floor `drop` below it. */
const fromCaster = (points: Pt[], drop: number) =>
  points.map((p) => Math.hypot(p.x - AT.x, (p.y - AT.y - drop) / SQ));

describe.each(Object.entries(LOOKS))("nature moves with %s", (_name, look) => {
  const { stage, shot, zone } = skillStage(look);

  it("cuts Scale Swipe's floor to the end of its reach, inside its arc", () => {
    const { scene, outlines } = stage(),
      a = move("pangrove", "scale-swipe");
    pangroveFx["scale-swipe"].cast!(
      scene,
      a,
      AT.x,
      AT.y,
      0,
      colorOf("pangrove"),
      shotAt(0.5),
    );
    // Two outlines a cut, then the plate that made it.
    const cuts = outlines.filter((o) => o.length >= 20).flat();
    const far = fromCaster(cuts, FEET - 8);
    expect(Math.max(...far)).toBeGreaterThan(a.range * 0.85);
    expect(Math.max(...far)).toBeLessThanOrEqual(a.range);
    for (const p of cuts)
      expect(
        Math.abs(Math.atan2((p.y - AT.y - FEET + 8) / SQ, p.x - AT.x)),
      ).toBeLessThanOrEqual(swipeHalf(a) + 0.03);
  });

  it("throws Tunnel's sods to the edge of its burst, and marks the edge", () => {
    const { scene, widths, outlines } = stage(),
      a = move("pangrove", "tunnel");
    pangroveFx.tunnel.impact!(
      scene,
      a,
      AT.x,
      AT.y,
      colorOf("pangrove"),
      shotAt(0.45),
    );
    expect(widths).toContain(a.radius * 2);
    const far = Math.max(...fromCaster(outlines.flat(), 0));
    expect(far).toBeGreaterThan(a.radius * 0.9);
    expect(far).toBeLessThan(a.radius * 1.06);
  });

  it("banks Tunnel's near earth against the mound, in front of it", () => {
    const { scene, outlines } = stage(),
      fx = fxFor(scene),
      stood: { y: number; from: number }[] = [],
      stand = fx.stand.bind(fx);
    fx.stand = (y) => {
      stood.push({ y, from: outlines.length });
      return stand(y);
    };
    pangroveFx.tunnel.cast!(
      scene,
      move("pangrove", "tunnel"),
      AT.x,
      AT.y,
      0,
      colorOf("pangrove"),
      shotAt(0.2),
    );
    expect(stood.length).toBeGreaterThan(0);
    for (const { y, from } of stood) {
      expect(y).toBeGreaterThan(AT.y + FEET);
      // The mound's own foot is at Pangrove's: no gap, or it stands on legs.
      const top = Math.min(...outlines[from].map((p) => p.y));
      expect(top).toBeLessThan(AT.y + FEET + 4);
    }
  });

  it("licks as far as the tongue caught, and slurps it back from nothing", () => {
    const a = move("pangrove", "tongue-grapple"),
      tip = (reach: number, k: number) => {
        const { scene, outlines } = stage();
        pangroveFx["tongue-grapple"].beam!(
          scene,
          a,
          AT.x,
          AT.y,
          AT.x + reach,
          AT.y,
          colorOf("pangrove"),
          shotAt(k),
        );
        return Math.max(0, ...outlines.flat().map((p) => p.x - AT.x));
      };
    expect(tip(200, 0.6)).toBeGreaterThan(200);
    expect(tip(200, 0.6)).toBeLessThan(200 + a.radius * 1.5);
    expect(tip(a.range, 0.34)).toBeGreaterThan(a.range * 0.9);
    expect(tip(a.range, 0.8)).toBeLessThan(a.range * 0.3);
  });

  it("licks from the end of the snout, and stays swallowed", () => {
    const { scene, outlines } = stage(),
      a = move("pangrove", "tongue-grapple"),
      asked: number[] = [];
    let x = AT.x;
    // A head seen from the side, 200 across at half size, facing right.
    const at: Follow = Object.assign(() => ({ x, y: AT.y }), {
      part: (_part: string, ax: number, ay: number) => {
        asked.push(ax);
        return { x: x + (100 - ax) / 2, y: AT.y + (ay - 130) / 2 };
      },
    });
    const args = [scene, a, AT.x, AT.y] as const,
      color = colorOf("pangrove");
    pangroveFx["tongue-grapple"].cast!(...args, 0, color, shotAt(), at);
    let licks!: (k: number) => void;
    pangroveFx["tongue-grapple"].beam!(
      ...args,
      AT.x + 200,
      AT.y,
      color,
      (_ms, draw) => void (licks = draw),
    );
    const drawnAt = (k: number, stands: number) => {
      x = AT.x + stands;
      const before = outlines.length;
      licks(k);
      return outlines.slice(before).flat();
    };
    // The tongue itself, over its shade on the floor at its feet.
    const tongue = drawnAt(0.5, 0).filter((p) => p.y < AT.y + FEET - 12),
      root = Math.min(...tongue.map((p) => p.x)) - AT.x;
    expect(Math.max(...asked)).toBeLessThan(70);
    expect(root).toBeGreaterThan(15);
    // Hauled past where it caught, then bounced back off its target.
    expect(drawnAt(0.7, 195)).toEqual([]);
    expect(drawnAt(0.8, 150)).toEqual([]);
  });

  /** The tongue's root and its layer, hauled `step` a frame at 45° down-left. */
  const hauled = (looks: Facing, step: number) => {
    const { scene, outlines, ellipses } = stage(),
      a = move("pangrove", "tongue-grapple"),
      stand = vi.spyOn(fxFor(scene), "stand"),
      where = { ...AT },
      at: Follow = Object.assign(() => ({ ...where }), {
        part: () => ({ x: where.x, y: where.y - 5 }),
        looks: () => looks,
      }),
      args = [scene, a, AT.x, AT.y] as const,
      color = colorOf("pangrove");
    pangroveFx["tongue-grapple"].cast!(...args, 0, color, shotAt(), at);
    let from = 0,
      mouthsFrom = 0,
      first = NaN;
    pangroveFx["tongue-grapple"].beam!(
      ...args,
      AT.x - 141,
      AT.y + 141,
      color,
      (_ms, draw) => {
        // Twice before the turn is seen, as a battle may.
        draw(0.02);
        stand.mockClear();
        draw(0.06);
        first = stand.mock.calls[0][0] - where.y;
        draw(0.3);
        where.x -= step;
        where.y += step;
        from = outlines.length;
        mouthsFrom = ellipses.length;
        stand.mockClear();
        draw(0.4);
      },
    );
    // After its shade on the floor: the tongue, down one side, back up the
    // other, and three points round behind its root.
    const tongue = outlines.slice(from)[1],
      root = [tongue[0], tongue.at(-4)!],
      sides = (tongue.length - 3) / 2,
      wide = Array.from({ length: sides }, (_, i) => {
        const [a, b] = [tongue[i], tongue[2 * sides - 1 - i]];
        return Math.hypot(a.x - b.x, a.y - b.y);
      });
    return {
      wide,
      /** The open mouth, drawn before it. */
      mouths: ellipses.length - mouthsFrom,
      first,
      depth: stand.mock.calls[0][0] - where.y,
      x: (root[0].x + root[1].x) / 2 - where.x,
      y: (root[0].y + root[1].y) / 2 - where.y,
    };
  };

  it("licks from behind a head in profile, however it aims", () => {
    expect(hauled("left", 0).depth).toBeLessThan(0);
    expect(hauled("up", 0).depth).toBeLessThan(0);
    expect(hauled("down", 0).depth).toBeGreaterThan(0);
  });

  it("shows its tongue on the frame it is cast", () => {
    const { scene, outlines } = stage(),
      { x, y } = AT;
    pangroveFx["tongue-grapple"].beam!(
      scene,
      move("pangrove", "tongue-grapple"),
      x,
      y,
      x + 90,
      y,
      colorOf("pangrove"),
      (_ms, draw) => draw(0),
    );
    const out = Math.max(...outlines.flat().map((p) => p.x)) - x;
    expect(out).toBeGreaterThan(40);
    // On its way out, or all of it at once with Reduce motion.
    if (look.reduced) expect(out).toBeGreaterThanOrEqual(90);
    else expect(out).toBeLessThan(90);
  });

  it("starts out facing its aim, whichever way it faced before", () => {
    const aimed = hauled("left", 0).first;
    expect(hauled("up", 0).first).toBe(aimed);
    expect(hauled("down", 0).first).toBe(aimed);
  });

  it("lies over a face it hauls toward the camera, a frame on", () => {
    const { speed } = move("pangrove", "tongue-grapple"),
      { depth } = hauled("down", 0);
    // Not over the one it caught, 141 px down the screen.
    expect(depth).toBeGreaterThanOrEqual(Math.min(speed / 30, 138));
    expect(depth).toBeLessThan(141);
  });

  it("leaves an open mouth narrow and round, then widens", () => {
    const { wide, mouths } = hauled("down", 0);
    expect(wide[0]).toBeLessThan(Math.max(...wide) * 0.4);
    // In profile the snout hides where it starts.
    expect(mouths).toBeGreaterThan(hauled("left", 0).mouths);
  });

  it("keeps the tongue's root at the mouth while it is hauled in", () => {
    // It is drawn before Pangrove is moved on: a step ahead of where it was.
    const still = hauled("left", 0),
      moving = hauled("left", 14);
    expect(moving.x - still.x).toBeCloseTo(-14);
    expect(moving.y - still.y).toBeCloseTo(14);
  });

  it.each([
    [pangroveFx, "pangrove", "scale-shrapnel"],
    [mosslothFx, "mossloth", "seed-spit"],
  ] as const)("keeps a shot about the size that hits", (kit, id, ability) => {
    const { outlines, a } = shot(kit, id, ability),
      far = Math.max(
        ...outlines.flat().map((p) => Math.hypot(p.x - AT.x, p.y - AT.y + 13)),
      );
    expect(far).toBeGreaterThanOrEqual(a.radius * 0.9);
    expect(far).toBeLessThan(a.radius * 1.7);
  });

  it("tells of a seedling what it always told: its trigger and its burst", () => {
    for (const age of [0.5, 2, 6]) {
      const { rings, a } = zone(mosslothFx, "mossloth", "seedling", age);
      expect(rings.map((r) => r.wide)).toEqual([
        (a.seed!.trigger + 24) * 2,
        a.radius * 2,
      ]);
      expect(rings[1].alpha).toBeCloseTo(0.12);
    }
  });

  it("shows how far a seedling's snap reaches", () => {
    const { scene, widths } = stage(),
      a = move("mossloth", "seedling");
    mosslothFx.seedling.impact!(
      scene,
      a,
      AT.x,
      AT.y,
      colorOf("mossloth"),
      shotAt(0.2),
    );
    expect(widths).toContain(a.radius * 2);
  });

  /** The trap's outlines as it holds, with who was hit and who stands near. */
  const holds = (hit?: Pt, near?: Pt) => {
    const { scene, outlines } = stage(),
      color = colorOf("mossloth"),
      draws: ((k: number) => void)[] = [];
    if (near) fxFor(scene).setFighters(new Map([["near", near]]));
    mosslothFx.seedling.impact!(
      scene,
      move("mossloth", "seedling"),
      AT.x,
      AT.y,
      color,
      (_ms, draw) => void draws.push(draw),
    );
    // The hit is told after its snap.
    if (hit) mosslothFx.seedling.hit!(scene, hit.x, hit.y, color, shotAt());
    draws.forEach((draw) => draw(0.3));
    return outlines.flat();
  };

  it("snaps a seedling shut on the side of whom it hit, clear of the face", () => {
    for (const side of [-1, 1]) {
      const hit = { x: AT.x + side * 45, y: AT.y - FEET },
        all = holds(hit),
        jaws = all.filter((p) => (p.x - AT.x) * side > 26);
      // One mound, and nothing on its other side.
      for (const p of all) expect((p.x - AT.x) * side).toBeGreaterThan(-28);
      const bite = Math.max(...jaws.map((p) => (p.x - AT.x) * side));
      expect(bite).toBeGreaterThan(38);
      expect(bite).toBeLessThan(62);
      // Open jaws stand up from the floor, to the hip and no higher.
      expect(Math.min(...jaws.map((p) => p.y))).toBeLessThan(hit.y + 12);
      // Its eyes are about 13 px over its middle, its chin at it.
      for (const p of jaws) expect(p.y).toBeGreaterThan(hit.y - 6);
    }
  });

  it("never turns a seedling to someone it did not hit", () => {
    const near = { x: AT.x + 45, y: AT.y - FEET };
    expect(holds(undefined, near)).toEqual(holds());
  });

  it("tells the time in Sloth Time: twelve hours and two slow hands", () => {
    const { outlines, a } = zone(mosslothFx, "mossloth", "sloth-time", 1),
      // After the rim's three: each hour is an ink leaf and a green one on it.
      hours = outlines.slice(3, 27).map((o) => fromCaster(o, 0));
    for (const far of hours) {
      expect(Math.min(...far)).toBeGreaterThan(a.radius * 0.6);
      expect(Math.max(...far)).toBeLessThan(a.radius * 0.9);
    }
    // The hands start at its middle and end short of the hours.
    const tips = outlines.slice(27, 31).map((o) => fromCaster(o, 0));
    for (const far of tips)
      expect(Math.max(...far)).toBeLessThan(a.radius * 0.7);
  });

  it("lays Sloth Time's rim on its reach, and nothing solid inside it", () => {
    const { outlines, ellipses, a } = zone(
        mosslothFx,
        "mossloth",
        "sloth-time",
        1.5,
      ),
      far = Math.max(...fromCaster(outlines[0], 0));
    expect(far).toBeGreaterThan(a.radius - 2);
    expect(far).toBeLessThan(a.radius + 3);
    // Its floor, then leaves' shades: nothing wider than a leaf after it.
    expect(ellipses[0][2]).toBeCloseTo(a.radius * 2);
    for (const e of ellipses.slice(1)) expect(e[2]).toBeLessThan(20);
  });

  it("keeps Sloth Time's bubble and leaves behind whoever stands on it", () => {
    const { scene, graphics } = stage(),
      fx = fxFor(scene),
      over = vi.spyOn(fx, "solid", "get"),
      stand = vi.spyOn(fx, "stand"),
      a = move("mossloth", "sloth-time");
    mosslothFx["sloth-time"].zone!(
      graphics(),
      {
        id: 4,
        owner: "me",
        ...AT,
        radius: a.radius,
        until: 99,
        ability: a,
        color: colorOf("mossloth"),
      } as unknown as Zone,
      0.3,
      800,
    );
    expect(over).not.toHaveBeenCalled();
    expect(stand).not.toHaveBeenCalled();
  });

  it.each(["sloth-time", "lazy-swap", "seedling"])(
    "sheds what drops off Mossloth for %s from its back, not over its snout",
    (ability) => {
      const { scene } = stage(),
        cast = mosslothFx[ability].cast!,
        stand = vi.spyOn(fxFor(scene), "stand");
      cast(
        scene,
        move("mossloth", ability),
        AT.x,
        AT.y,
        0,
        colorOf("mossloth"),
        shotAt(0.2),
      );
      for (const [depth] of stand.mock.calls) expect(depth).toBeLessThan(AT.y);
    },
  );

  it("opens Lazy Swap's leaves clear of whoever is inside", () => {
    const { scene, outlines } = stage(),
      a = move("mossloth", "lazy-swap");
    mosslothFx["lazy-swap"].impact!(
      scene,
      a,
      AT.x,
      AT.y,
      colorOf("mossloth"),
      shotAt(0.5),
    );
    // The face is about 15 px over the middle, 12 either side.
    // The far leaves are behind them.
    for (const p of outlines.slice(4).flat())
      expect(
        Math.abs(p.x - AT.x) < 12 && p.y < AT.y + 4 && p.y > AT.y - 34,
      ).toBe(false);
  });
});
