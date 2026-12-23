import { describe, expect, it, vi } from "vitest";
import {
  ASCENDANT_SNOOZAKU,
  quietZoneAt,
  SOMNARA,
  somnaraPads,
  type RaidWarning,
} from "../../packages/shared/src/raid";
import {
  TIDE_AWAKE_COLOR,
  tideBand,
} from "../../apps/client/src/ascendant-snoozaku-art";
import type { Landing } from "../../apps/client/src/boss-skills/kit/landings";
import { pictureOf } from "../../apps/client/src/boss-skills/kit/sheets";
import { LYING, type Stage } from "../../apps/client/src/boss-skills/kit/stage";
import {
  drawDream,
  Dreams,
} from "../../apps/client/src/boss-skills/snoozaku/dreams";
import { drawRings } from "../../apps/client/src/boss-skills/snoozaku/lullaby";
import { drawSlam } from "../../apps/client/src/boss-skills/snoozaku/slam";
import { snoreWarning } from "../../apps/client/src/boss-skills/snoozaku/snore";
import { drawStar } from "../../apps/client/src/boss-skills/snoozaku/stars";
import { isLent } from "../../apps/client/src/boss-lent-parts";
import {
  SNOOZAKU_TIP_LIGHT,
  SNOOZAKU_TRUNK,
} from "../../apps/client/src/boss-snoozaku-rig";
import { DREAM } from "../../apps/client/src/boss-skills/snoozaku/palette";
import {
  billowPicture,
  HIGH,
  LENGTHS,
} from "../../apps/client/src/boss-skills/snoozaku/billow-form";
import SHEET from "../../apps/client/src/boss-skills/sheets/snoozaku.json";
import { drawTrunk } from "../../apps/client/src/boss-skills/snoozaku/trunk";
import { paintFurryTrunk } from "../../apps/client/src/boss-skills/snoozaku/trunk-fur";
import {
  NODES,
  ON_TODAY,
  trunkLine,
} from "../../apps/client/src/boss-skills/snoozaku/trunk-line";
import {
  drawTide,
  tideWarning,
} from "../../apps/client/src/boss-skills/snoozaku/tide";
import {
  type Billow,
  drawTideFront,
  drawTideSheet,
  thinned,
  tideComes,
  tideFold,
  tideHides,
  tideFront,
} from "../../apps/client/src/boss-skills/snoozaku/tide-sheet";
import { bossSkillsOf } from "../../apps/client/src/boss-skills/switch";
import type { PicturePlace } from "../../apps/client/src/battle/fx-pictures";
import { drawGloom } from "../../apps/client/src/boss-skills/snoozaku/clouds";
import { cast, type Flat, pictured, state } from "./boss-skills-stage";

/*
 * Snoozaku's redrawn attacks (apps/client/src/boss-skills/snoozaku): each fills
 * just the area that hits, and the storm never leans into the Quiet Zone.
 */
const boss = "somnara" as const;
const landing = (
  kind: Parameters<typeof cast>[0],
  age: number,
  more: object = {},
) =>
  ({
    age,
    landed: 10 - age,
    kept: {},
    cast: cast(kind, more),
  }) as unknown as Landing;
const warning = (kind: string, more: object) =>
  ({ id: 3, kind, x: 800, y: 450, tx: 800, ty: 450, ...more }) as RaidWarning;
const named = (placed: PicturePlace[], name: string) =>
  placed.filter((p) => p.frame.startsWith(`${name}-`));
const nothing = (): Flat => ({ circles: [], boxes: [] });

it("is off until its version ships", () => {
  expect(bossSkillsOf(boss)).toBe(false);
});

it("has every picture its attacks ask for", () => {
  const names = {
    puff: 3,
    poof: 5,
    head: 3,
    note: 2,
    zee: 2,
    star: 6,
    dream: 3,
    sheep: 2,
    down: 2,
  };
  for (const [name, count] of Object.entries(names))
    for (let i = 0; i < count; i++)
      expect(pictureOf(boss, `${name}-${i}`).cell).toHaveLength(7);
});

describe("Trunk Slam", () => {
  const lane = { x: 600, y: 450, tx: 940, ty: 450, radius: 62 };
  const face = { x: 640, y: 380 },
    line = (grown: number, fallen: number) =>
      trunkLine(face, lane, grown, fallen);
  it("is one trunk: as wide as its muzzle on its face, and thinner all the way", () => {
    for (const fallen of [0, 1]) {
      const nodes = line(1, fallen);
      expect(nodes[0].r).toBeGreaterThan(26);
      // On its face it is face: no line and no shade of its own there.
      expect(nodes[0].out).toBe(0);
      expect(nodes[nodes.length - 1].out).toBe(1);
      nodes.slice(1).forEach((n, i) => {
        expect(n.r).toBeLessThan(nodes[i].r);
        // No gap in it: each place reaches well into the next.
        expect(Math.hypot(n.x - nodes[i].x, n.y - nodes[i].y)).toBeLessThan(
          n.r * 2,
        );
      });
      expect(nodes[nodes.length - 1].r).toBeLessThan(nodes[0].r * 0.7);
    }
  });
  it("leaves its eyes clear: it widens downward, over its mouth", () => {
    const root = line(1, 1)[0];
    expect(root.y - root.r).toBeGreaterThan(face.y - 22);
  });
  it("grows as its body says: thinner, lower and furry on the redrawn one", () => {
    const grows = { root: 20, tip: 15, lower: 29, furry: true },
      // From the front, where it could cover both.
      front = { ...face, faces: Math.PI / 2 },
      [today] = trunkLine(front, lane, 1, 1),
      nodes = trunkLine(front, lane, 1, 1, 0, grows);
    expect(nodes[0].r).toBe(20);
    expect(nodes[nodes.length - 1].r).toBe(15);
    // Its top edge is under both eyes, which are level with its root.
    expect(nodes[0].y - nodes[0].r).toBeGreaterThan(face.y + 8);
    expect(nodes[0].y - nodes[0].r).toBeGreaterThan(today.y - today.r);
    // Its fur comes up out of the face's shade: no end of it to see there.
    const alphas: number[] = [],
      pen: object = new Proxy(
        {},
        {
          get: (_, name) =>
            name === "fillGradientStyle"
              ? (...at: number[]) => (alphas.push(at[4]), pen)
              : () => pen,
        },
      );
    paintFurryTrunk(pen as never, nodes, false);
    expect(alphas[0]).toBe(0);
    expect(Math.max(...alphas)).toBe(1);
  });
  it("closes its underside where it hangs past the chin in profile", () => {
    const grows = { root: 20, tip: 15, lower: 29, furry: true },
      /** How solid its ink is, at its root: under it, and over it. */
      inked = (faces: number, tx: number, ty: number) => {
        const nodes = trunkLine(
            { ...face, faces },
            { ...lane, tx, ty },
            1,
            1,
            0,
            grows,
          ),
          [root] = nodes,
          seen = { under: [] as number[], over: [] as number[] },
          asked: { color: number[]; alpha: number[] } = {
            color: [],
            alpha: [],
          },
          pen: object = new Proxy(
            {},
            {
              get:
                (_t, name) =>
                (...a: number[]) => {
                  if (name === "fillGradientStyle") {
                    asked.color = a.slice(0, 4);
                    asked.alpha = a.slice(4);
                  }
                  if (name === "fillTriangle" && asked.color.length)
                    [0, 1, 2].forEach((k) => {
                      const [x, y] = [a[2 * k], a[2 * k + 1]];
                      // Only what lies behind its first node: inside the face.
                      if (
                        asked.color[k] === DREAM.line &&
                        (x - root.x) * Math.cos(faces) +
                          (y - root.y) * Math.sin(faces) <
                          -4
                      )
                        seen[y > root.y ? "under" : "over"].push(
                          asked.alpha[k],
                        );
                    });
                  if (name === "fillStyle") asked.color = [];
                  return pen;
                },
            },
          );
        paintFurryTrunk(pen as never, nodes, false);
        return seen;
      };
    for (const [faces, tx] of [
      [0, 940],
      [Math.PI, 260],
    ]) {
      const { under, over } = inked(faces, tx, 450);
      expect(Math.min(...under)).toBeGreaterThan(0.8);
      expect(Math.max(...over)).toBeLessThan(0.05);
    }
    // From the front both its sides melt into the cheeks.
    const { under, over } = inked(Math.PI / 2, 600, 800);
    expect(Math.max(0, ...under, ...over)).toBeLessThan(0.3);
  });
  describe.each([
    ["today's", ON_TODAY],
    ["the redrawn", { root: 20, tip: 15, lower: 29, furry: true }],
  ])("on %s body, whichever way it faces", (_, grows) => {
    const middle = { x: 600, y: 390 },
      /** How far its face is ahead of its head's middle, and half its head (px). */
      [ahead, head] = [40, 46],
      ways = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((facing) =>
        [-0.45, 0, 0.45].map((off) => [facing * 45, off] as const),
      ),
      limb = (deg: number, off: number, grown: number, fallen: number) => {
        const faces = (deg * Math.PI) / 180,
          to = faces + off,
          root = {
            x: middle.x + Math.cos(faces) * ahead,
            y: middle.y,
            faces,
          },
          aim = {
            x: 600,
            y: 450,
            tx: 600 + Math.cos(to) * 340,
            ty: 450 + Math.sin(to) * 340,
            radius: 57.5,
          };
        return { aim, nodes: trunkLine(root, aim, grown, fallen, 0, grows) };
      };
    it.each(ways)(
      "bends, and never folds over itself (%i°, %f)",
      (deg, off) => {
        for (const grown of [0.12, 0.3, 0.6, 1])
          for (const fallen of [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1]) {
            const { nodes } = limb(deg, off, grown, fallen);
            for (let i = 1; i < nodes.length - 1; i++) {
              const [a, b, c] = nodes.slice(i - 1),
                turn = Math.abs(
                  Math.atan2(
                    (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x),
                    (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y),
                  ),
                ),
                round = Math.hypot(c.x - b.x, c.y - b.y) / Math.max(turn, 1e-6);
              // The inside of a bend tighter than its half width crosses itself.
              expect(round / b.r, `${grown} ${fallen} ${i}`).toBeGreaterThan(
                1.15,
              );
            }
          }
      },
    );
    it.each(ways)(
      "lies to the very end of its lane, in it (%i°, %f)",
      (deg, off) => {
        const { aim, nodes } = limb(deg, off, 1, 1),
          [ux, uy] = [(aim.tx - aim.x) / 340, (aim.ty - aim.y) / 340],
          place = nodes.map((n) => ({
            r: n.r,
            along: (n.x - aim.x) * ux + (n.y - aim.y) * uy,
            off: Math.abs((n.y - aim.y) * ux - (n.x - aim.x) * uy),
          }));
        expect(Math.abs(place[NODES - 1].along - 340)).toBeLessThan(3);
        for (const n of place.filter((n) => n.along > 170))
          expect(n.off + n.r).toBeLessThanOrEqual(aim.radius + 2);
      },
    );
    // Its face is seen from the front and the sides (0° right, 90° toward us).
    it.each(ways.filter(([deg]) => deg <= 180))(
      "rears up beside its head, not over its eyes (%i°, %f)",
      (deg, off) => {
        for (const grown of [0.4, 0.6, 0.8, 1])
          for (const n of limb(deg, off, grown, 0).nodes)
            if (n.y < middle.y - 6 && n.y > middle.y - 60)
              expect(Math.abs(n.x - middle.x) - n.r).toBeGreaterThan(head);
      },
    );
  });
  it("is still a trunk, not a wire, when it is as short as the everyday one", () => {
    const nodes = line(0.13, 1);
    expect(Math.max(...nodes.map((n) => n.r))).toBeGreaterThan(6);
  });
  it("stands clear of its lane until it is slapped down along it", () => {
    const top = Math.min(...line(1, 0).map((n) => n.y));
    expect(top).toBeLessThan(face.y - 100);
    // Fallen, all of it past its face is inside what hits, to the very end.
    const lies = line(1, 1),
      end = lies[lies.length - 1];
    for (const n of lies.filter((n) => n.x > lane.x + 100))
      expect(Math.abs(n.y - lane.y) + n.r).toBeLessThanOrEqual(lane.radius);
    expect(end.x).toBeCloseTo(lane.tx, 0);
  });
  it("takes the place of its everyday trunk, which comes back after", () => {
    const at = (age: number, frame: number) => {
      let scene!: Parameters<typeof isLent>[0];
      pictured(false, { boss }, (stage) => {
        scene = stage.fx.scene;
        scene.game.loop.frame = frame;
        drawSlam(stage, landing("tail-splash", age, lane));
      });
      return [SNOOZAKU_TRUNK, SNOOZAKU_TIP_LIGHT].map((p) => isLent(scene, p));
    };
    expect(at(0.1, 5)).toEqual([true, true]);
    expect(at(0.9, 90)).toEqual([false, false]);
  });
  it("is drawn until its everyday trunk is back: never a frame without one", () => {
    // Frame by frame as it draws back into its face. The rig draws first, by
    // what the frame before said.
    let own = 0,
      everyday = 0;
    pictured(false, { boss }, (stage) => {
      const { scene } = stage.fx,
        stand = vi.spyOn(stage, "stand");
      for (let frame = 1; frame < 60; frame++) {
        scene.game.loop.frame = frame;
        const back = !isLent(scene, SNOOZAKU_TRUNK);
        stand.mockClear();
        drawSlam(stage, landing("tail-splash", 0.18 + frame / 60, lane));
        const grown = stand.mock.calls.length > 0;
        expect(back || grown, `frame ${frame}`).toBe(true);
        own += grown ? 1 : 0;
        everyday += back ? 1 : 0;
      }
    });
    expect(own).toBeGreaterThan(5);
    expect(everyday).toBeGreaterThan(20);
  });
  it("is never seen twice while the long one fades with Reduce motion", () => {
    // What a trunk that is all drawn back puts up, just after a long one did.
    const stubs = (calm: boolean) => {
      const flat: Flat = { circles: [], boxes: [], shapes: [], triangles: [] };
      pictured(false, { boss, flat, calm }, (stage) => {
        drawTrunk(stage, lane, 1, 1);
        flat.circles = flat.shapes = flat.triangles = [];
        drawTrunk(stage, lane, 0, 1);
      });
      return flat.circles.length + flat.shapes!.length + flat.triangles!.length;
    };
    expect(stubs(false)).toBeGreaterThan(0);
    expect(stubs(true)).toBe(0);
  });
  it("lights its whole lane, with its cushion of cloud inside it", () => {
    const flat = nothing(),
      placed = pictured(false, { boss, flat }, (stage) =>
        drawSlam(stage, landing("tail-splash", 0.2, lane)),
      );
    expect(flat.circles.slice(0, 2)).toEqual([
      { x: 600, y: 450, r: 62 },
      { x: 940, y: 450, r: 62 },
    ]);
    const cloud = named(placed, "puff");
    expect(cloud.length).toBeGreaterThan(6);
    for (const p of cloud)
      expect(Math.abs(p.y - 12 - lane.y)).toBeLessThan(lane.radius);
  });
});

it("lights the whole circle of a falling star", () => {
  const flat = nothing();
  pictured(false, { boss, flat }, (stage) =>
    drawStar(
      stage,
      landing("falling-stars", 0.02, { x: 500, y: 300, radius: 64 }) as never,
    ),
  );
  expect(flat.circles[0]).toEqual({ x: 500, y: 300, r: 64 });
});

it("keeps a lullaby's notes on the ring that hits", () => {
  const ring = { id: 4, x: 800, y: 450, radius: 300, startedAt: 8.75 };
  const placed = pictured(
    false,
    { boss, raid: { dreamRings: [ring] } },
    drawRings,
  );
  const notes = named(placed, "note");
  expect(notes.length).toBeGreaterThan(5);
  for (const n of notes) {
    // (It hops: up to 13 px over its place, which is 4 px lower.)
    const r = Math.hypot(n.x - ring.x, n.y - ring.y);
    expect(Math.abs(r - ring.radius)).toBeLessThan(SOMNARA.lullaby.width);
  }
});

describe("Thunder Snore", () => {
  it("rolls round the Quiet Zone, never into it, for as long as it hurts", () => {
    for (let t = 0.2; t < SOMNARA.song.seconds; t += 0.23) {
      const startedAt = 10 - t,
        song = warning("whale-song", {
          x: 500,
          y: 500,
          radius: SOMNARA.song.radius[1],
          startedAt,
          at: startedAt + SOMNARA.song.seconds,
        }),
        eye = quietZoneAt({ x: 500, y: 500, startedAt }, 10),
        placed = pictured(false, { boss }, (stage) =>
          snoreWarning(stage, song),
        );
      expect(named(placed, "puff").length).toBeGreaterThan(10);
      for (const p of [...named(placed, "puff"), ...named(placed, "head")])
        expect(Math.hypot(p.x - eye.x, p.y - eye.y)).toBeGreaterThan(
          song.radius,
        );
    }
  });
});

describe("The dark of a Thunder Snore", () => {
  const eye = { x: 800, y: 450, radius: 170 },
    gloom = (low: boolean, alpha = 0.5) => {
      const flat: Flat = { circles: [], boxes: [], shapes: [] },
        placed = pictured(low, { boss, flat }, (stage) =>
          drawGloom(stage, eye, alpha),
        );
      return { placed, shapes: flat.shapes };
    };
  it("is one picture, clear to the eye's own edge", () => {
    const { placed, shapes } = gloom(false);
    expect(shapes).toHaveLength(0);
    expect(placed).toHaveLength(1);
    const [p] = placed,
      { cell } = pictureOf(boss, "gloom-0");
    expect([p.x, p.y]).toEqual([800, 450]);
    // 100 px of it are clear, as painted.
    expect(100 * p.scaleX! * cell[6]).toBeCloseTo(eye.radius);
    // Under every warning drawn on the floor.
    expect(p.depth).toBeLessThan(0.28);
  });
  it("is not there on Low: a wide wash costs a weak phone most", () => {
    const { placed, shapes } = gloom(true);
    expect([placed.length, shapes!.length]).toEqual([0, 0]);
  });
});

describe("The Quiet Zone of a Thunder Snore", () => {
  const song = warning("whale-song", {
      x: 800,
      y: 450,
      radius: 170,
      at: 14,
      startedAt: 10,
    }),
    drawn = (low: boolean) => {
      const flat: Flat = { circles: [], boxes: [], rings: [] };
      pictured(low, { boss, flat, time: 11, warnings: [song] }, (stage) =>
        snoreWarning(stage, song),
      );
      return flat;
    };
  it("is deeper on Low, to its own edge and no further", () => {
    const { circles, rings } = drawn(true);
    expect(circles.map((c) => c.r)).toEqual([170]);
    // The rim lies past the edge: all inside it is safe.
    expect(rings!.map((c) => c.r)).toEqual([174.5]);
  });
  it("is the court's own where the storm's dark sets it off", () => {
    const { circles, rings } = drawn(false);
    expect([circles.length, rings!.length]).toEqual([0, 0]);
  });
});

describe("Dream Tide", () => {
  type Dot = { x: number; y: number };
  const LEVELS = [
    ["Low", true],
    ["High", false],
  ] as const;
  /** The feet of the front's billows: the sheet's edge all the way round. */
  const inside = (front: Billow[], p: Dot) => {
    let within = false;
    for (const { from, to } of front)
      if (
        from.y > p.y !== to.y > p.y &&
        p.x < from.x + ((p.y - from.y) / (to.y - from.y)) * (to.x - from.x)
      )
        within = !within;
    return within;
  };
  it("rolls in as one sheet, its front where today's band has its edge", () => {
    for (const [, low] of LEVELS)
      for (const k of [0.1, 0.5, 1]) {
        const band = tideBand(k),
          front = tideFront(band, 3, low),
          far = ({ x, y }: Dot) => Math.min(x, 1600 - x, y, 900 - y),
          // Along a side: a corner is rounder than the band's.
          sides = front.filter((b) => Math.max(b.nx ** 2, b.ny ** 2) > 0.999);
        expect(sides.length).toBeGreaterThan(front.length / 2);
        const tops = sides.map((b) => far(b.from) + b.out);
        for (const top of tops) expect(Math.abs(top - band)).toBeLessThan(62);
        // About it, not short of it: as much in front as behind.
        const reach = sides.map((b) => far(b.from) + b.out / 2);
        const middle = reach.sort((a, b) => a - b)[reach.length >> 1];
        expect(Math.abs(middle - band)).toBeLessThan(16);
        // Long billows by short ones: equal ones would be beads.
        const long = front.map((b) => b.long).sort((a, b) => a - b);
        expect(long.at(-3)! / long[2]).toBeGreaterThan(2.2);
      }
  });
  it.each(LEVELS)(
    "is whole behind its front on %s: no gap, next to nothing laid twice",
    (_, low) => {
      const side = (p: Dot, a: Dot, b: Dot) =>
        (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
      for (const k of [0, 0.15, 0.4, 0.7, 1]) {
        const inset = tideBand(k),
          boxes: number[][] = [],
          panes: Dot[][] = [];
        let cutUp = 0;
        const pen: object = new Proxy(
          {},
          {
            get:
              (_, name) =>
              (...v: number[]) => {
                if (name === "fillPoints") cutUp++;
                if (name === "fillRect") boxes.push(v);
                if (name === "fillTriangle")
                  panes.push([0, 2, 4].map((i) => ({ x: v[i], y: v[i + 1] })));
                return pen;
              },
          },
        );
        drawTideSheet(pen as never, inset, thinned(1), low);
        // Shapes cost a weak phone: a few plain ones, the front is pictures.
        expect(cutUp).toBe(0);
        expect(boxes.length).toBe(4);
        expect(panes.length).toBeLessThanOrEqual(24);
        const front = tideFront(inset, 3, low);
        let holes = 0,
          spills = 0,
          twice = 0,
          all = 0;
        for (let x = 1.3; x < 1600; x += 7)
          for (let y = 1.7; y < 900; y += 7) {
            const p = { x, y },
              laid =
                boxes.filter(
                  ([l, t, w, h]) => x >= l && x < l + w && y >= t && y < t + h,
                ).length +
                panes.filter(([a, b, c]) => {
                  const s = [side(p, a, b), side(p, b, c), side(p, c, a)];
                  return s.every((v) => v > 0) || s.every((v) => v < 0);
                }).length,
              open = inside(front, p);
            all++;
            if (!open && !laid) holes++;
            if (open && laid) spills++;
            if (laid > 1) twice++;
          }
        expect(holes, `${k}`).toBe(0);
        expect(spills / all).toBeLessThan(0.0002);
        expect(twice / all).toBeLessThan(0.005);
      }
    },
  );
  it.each(LEVELS)(
    "stands a picture on every foot of its front on %s, stretched but a little",
    (_, low) => {
      for (const u of [0.2, 0.6, 1]) {
        const front = tideFront(tideBand(u), 3, low),
          drawn = pictured(low, { boss, time: 3 }, (stage) =>
            drawTideFront(stage, tideBand(u), thinned(1), LYING),
          ).filter((p) => p.alpha === 1);
        expect(drawn.length).toBe(front.length);
        front.forEach(({ from, to, nx, ny, long, out }, i) => {
          const p = drawn[i],
            // Its top, as the picture is turned: out into the court.
            up = { x: Math.sin(p.rotation!), y: -Math.cos(p.rotation!) };
          // On the sheet's edge, its foot just under it.
          const x = p.x - (from.x + to.x) / 2,
            y = p.y - (from.y + to.y) / 2;
          expect(x * ny - y * nx).toBeCloseTo(0);
          expect(x * nx + y * ny).toBeLessThanOrEqual(0);
          expect(x * nx + y * ny).toBeGreaterThan(-3);
          expect(up.x).toBeCloseTo(nx);
          expect(up.y).toBeCloseTo(ny);
          const { length } = billowPicture(long, nx, ny);
          expect(long / length).toBeGreaterThan(0.55);
          expect(long / length).toBeLessThan(1.35);
          expect(Math.abs(out / (HIGH * long) - 1)).toBeLessThan(0.35);
        });
      }
    },
  );
  it("swells out of the court's edge, and only fades in under Reduce motion", () => {
    expect(tideComes(0, false)).toEqual({ alpha: 1, grown: 0 });
    expect(tideComes(0.06, true).grown).toBe(1);
    expect(tideComes(0, true).alpha).toBe(0);
    for (const calm of [true, false])
      expect(tideComes(0.125, calm)).toEqual({ alpha: 1, grown: 1 });
    // Flat, it lies along the edges: no billow cuts across a corner.
    for (const low of [true, false])
      for (const { from, to } of tideFront(tideBand(0), 3, low, 0)) {
        for (const { x, y } of [from, to])
          expect(Math.min(x, 1600 - x, y, 900 - y)).toBeCloseTo(0);
        expect(
          Math.min(Math.abs(from.x - to.x), Math.abs(from.y - to.y)),
        ).toBeCloseTo(0);
      }
  });
  it.each(LEVELS)(
    "turns its corners a little at each billow on %s: no crease sticks out",
    (_, low) => {
      for (const k of [0.4, 0.7, 1]) {
        const front = tideFront(tideBand(k), 3, low);
        front.forEach((b, i) => {
          const next = front[(i + 1) % front.length],
            turn = Math.acos(Math.min(1, b.nx * next.nx + b.ny * next.ny));
          expect((turn * 180) / Math.PI, `billow ${i} at ${k}`).toBeLessThan(
            38,
          );
        });
      }
    },
  );
  it("lays the sheet's corners from the corner each billow turns", () => {
    // One that lies across the middle of a side took the other corner's.
    for (const low of [true, false])
      for (let k = 0.3; k <= 1; k += 0.05) {
        const base = tideHides(tideBand(k));
        const pen: object = new Proxy(
          {},
          {
            get:
              (_, name) =>
              (...v: number[]) => {
                if (name !== "fillTriangle") return pen;
                // Both its feet are within a corner's reach of that corner.
                for (const f of [0, 2])
                  expect(
                    Math.max(Math.abs(v[f] - v[4]), Math.abs(v[f + 1] - v[5])),
                  ).toBeLessThan(400);
                expect([base, 1600 - base]).toContainEqual(v[4]);
                return pen;
              },
          },
        );
        drawTideSheet(pen as never, tideBand(k), thinned(1), low);
      }
  });
  it("keeps the fold behind its front whole, on the sheet", () => {
    for (const k of [0.55, 0.8, 1])
      for (let time = 0; time < 4; time += 0.5) {
        const band = tideBand(k),
          feet = tideFront(band, time, false);
        for (const { from, to, nx, ny, out } of tideFold(band, time)) {
          for (const p of [from, to])
            expect(Math.min(p.x, 1600 - p.x, p.y, 900 - p.y)).toBeGreaterThan(
              0,
            );
          // Its top is still behind the feet of the front.
          const top = {
            x: (from.x + to.x) / 2 + nx * (out + 2),
            y: (from.y + to.y) / 2 + ny * (out + 2),
          };
          expect(inside(feet, top)).toBe(false);
        }
      }
  });
  it("paints each side's billows with the light where that side has it", () => {
    const names = [
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, 0],
    ].map(([x, y]) => billowPicture(80, x, y).name);
    expect(new Set(names).size).toBe(4);
    for (const length of LENGTHS)
      for (const name of [0, 1, 2, 3])
        expect(Object.keys(SHEET)).toContain(
          `billow${LENGTHS.indexOf(length)}-${name}`,
        );
  });
  it("comes in as far under Reduce motion, its billows still", () => {
    const at = (time: number, u: number) =>
      pictured(false, { boss, calm: true, time }, (stage) =>
        tideWarning(
          stage,
          warning("dream-tide", {
            startedAt: time - u * 3,
            at: time + (1 - u) * 3,
            radius: 105,
          }),
        ),
      ).map(({ frame, x, y, scaleY }) => ({ frame, x, y, scaleY }));
    expect(at(8, 0.5)).toEqual(at(9.3, 0.5));
    expect(at(8, 0.5)).not.toEqual(at(8, 0.8));
  });
  it("leaves the warning's own sign clear", () => {
    for (let time = 8; time < 11; time += 0.1)
      for (const low of [true, false])
        for (const p of pictured(low, { boss, time }, (stage) =>
          tideWarning(
            stage,
            warning("dream-tide", { startedAt: 8, at: 11, radius: 0 }),
          ),
        ))
          // Its front goes under the sign; the clouds that ride on it are round.
          if (String(p.frame).startsWith("puff"))
            expect(Math.hypot(p.x - 800, p.y - 830)).toBeGreaterThan(70);
  });
  const events = [
    { id: 1, kind: "heal", color: TIDE_AWAKE_COLOR, x: 520, y: 620 },
  ];
  const withEvents = (stage: Stage) =>
    Object.assign(stage.state, { events }) && stage;
  it("waits for the warning's own dark to be gone before the tide comes", () => {
    const drawn = (warnings: object[]) =>
      pictured(false, { boss, warnings }, (stage) =>
        drawTide(stage, landing("dream-tide", 0.2, { radius: 0 }) as never),
      ).length;
    expect(drawn([warning("dream-tide", { id: 7, at: 10 })])).toBe(0);
    expect(drawn([])).toBeGreaterThan(0);
  });
  it("notes the pad that stayed awake even while it waits", () => {
    const hit = landing("dream-tide", 0.03, { radius: 0 }) as never;
    pictured(
      false,
      { boss, warnings: [warning("dream-tide", { id: 7, at: 10 })] },
      (stage) => drawTide(withEvents(stage), hit),
    );
    expect((hit as { kept: object }).kept).toMatchObject({
      awake: { x: 520, y: 620 },
    });
  });
  it("says nothing of the waking pad while it rolls in", () => {
    const rolling = (told: boolean) =>
      pictured(false, { boss }, (stage) =>
        tideWarning(
          told ? withEvents(stage) : stage,
          warning("dream-tide", { startedAt: 8, at: 11, radius: 0 }),
        ),
      );
    expect(rolling(true)).toEqual(rolling(false));
  });
  it("washes no court with one color: that alone cost most of its strike", () => {
    for (const age of [0.03, 0.3, 0.6]) {
      const flat: Flat = { circles: [], boxes: [], shapes: [], triangles: [] };
      pictured(false, { boss, flat }, (stage) =>
        drawTide(
          withEvents(stage),
          landing("dream-tide", age, { radius: 0 }) as never,
        ),
      );
      const wide = [
        ...flat.shapes!.map(
          (s) =>
            Math.max(...s.map((p) => p.x)) - Math.min(...s.map((p) => p.x)),
        ),
        ...flat.boxes.map((b) => b.w),
        ...flat.circles.map((c) => 2 * c.r),
      ];
      expect(Math.max(0, ...wide)).toBeLessThan(400);
    }
  });
  it.each([0.03, 0.3])("spares the pad that stayed awake, %f s in", (age) => {
    const placed = pictured(false, { boss }, (stage) =>
      drawTide(
        withEvents(stage),
        landing("dream-tide", age, { radius: 0 }) as never,
      ),
    );
    expect(placed.length).toBeGreaterThan(12);
    for (const p of named(placed, "puff"))
      expect(Math.hypot(p.x - 520, p.y - 620)).toBeGreaterThan(
        ASCENDANT_SNOOZAKU.tide.radius,
      );
  });
});

describe("The Dream Sequence", () => {
  const at = (raid: object, events: object[]) =>
    ({
      state: state(10, { raid: { seed: 1, ...raid }, events }),
    }) as unknown as Stage;
  const dream = { step: 0, length: 3 };
  it("sends up a star for each right step, once", () => {
    const dreams = new Dreams();
    dreams.follow(at({ dream }, []), 0);
    // The server's mark of a right step: raid-somnara-art.ts, STEP_COLOR.
    const pad = somnaraPads()[0];
    const right = { id: 1, kind: "heal", value: 0, color: 0x99efdd, ...pad };
    dreams.follow(at({ dream }, [right]), 0.03);
    dreams.follow(at({ dream }, [right]), 0.06);
    expect(dreams.stars).toHaveLength(1);
    expect(dreams.length).toBe(3);
  });
  it("ends well or badly by what the server counts", () => {
    for (const [more, how] of [
      [{ dreamsSolved: 1 }, "solved"],
      [{ dreamMistakes: 1 }, "nightmare"],
    ] as const) {
      const dreams = new Dreams();
      dreams.follow(at({ dream }, []), 0);
      dreams.follow(at(more, []), 0.03);
      expect(dreams.ending?.how).toBe(how);
      for (let t = 0.06; t < 2; t += 0.05) dreams.follow(at(more, []), t);
      expect(dreams.ending).toBeUndefined();
    }
  });
  it("never rolls its black cloud over a rune", () => {
    const dreams = new Dreams();
    dreams.length = 3;
    for (let age = 0.05; age < 0.7; age += 0.05) {
      dreams.ending = { how: "nightmare", age, stars: [], length: 3 };
      const placed = pictured(false, { boss }, (stage) =>
        drawDream(stage, dreams),
      ).filter((p) => (p.alpha ?? 1) > 0.02);
      for (const p of placed)
        for (const pad of somnaraPads())
          expect(Math.hypot(p.x - pad.x, p.y - pad.y)).toBeGreaterThan(
            SOMNARA.padRadius,
          );
    }
  });
});
