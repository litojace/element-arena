import { afterEach, describe, expect, it } from "vitest";
import { TIDELOTL_A } from "../../apps/client/src/boss-redesign/tidelotl/design-a";
import { cropAt } from "../../apps/client/src/boss-redesign/tidelotl/waterline";
import {
  bossRedesignOf,
  useBossRedesign,
} from "../../apps/client/src/boss-redesign/registry";
import {
  tidelotlPlacements,
  tidelotlPose,
  type LotlCue,
} from "../../apps/client/src/boss-tidelotl";
import {
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/tidelotl-moves";
import {
  GILLS,
  byGill,
} from "../../apps/client/src/boss-redesign/tidelotl/gills";
import {
  HEAD,
  HEAD_VIEWS,
} from "../../apps/client/src/boss-redesign/tidelotl/shape";
import { rim } from "../../apps/client/src/boss-redesign/kit/mass";
import {
  LIP,
  UNDER_LIP,
} from "../../apps/client/src/boss-redesign/tidelotl/gill";

/** Tidelotl as the redesign places it at a moment, its temper settled. */
function frame(
  asked: Partial<LotlCue> & { gilded?: boolean },
  facing = 1,
  { wet = true, look = "raid" as "raid" | "ascendant" } = {},
) {
  const cue: LotlCue = { ...AT_REST, lavish: true, ...asked },
    pose = tidelotlPose(cue);
  TIDELOTL_A.build.temper?.settle(pose, cue);
  const layout = tidelotlPlacements(
    pose,
    facing,
    cue.phase,
    wet,
    false,
    look,
    TIDELOTL_A.build,
  );
  return { pose, ...layout };
}
const pieces = (placements: { piece: string }[]) =>
  placements.map((p) => p.piece);

/** Is (x, y) inside this closed outline? */
const within = (edge: { x: number; y: number }[], x: number, y: number) =>
  edge.filter((a, i) => {
    const b = edge[(i + 1) % edge.length];
    return (
      a.y > y !== b.y > y && x < a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x)
    );
  }).length %
    2 ===
  1;

describe("Tidelotl's redesign", () => {
  afterEach(() => useBossRedesign("tidewyrm", null));

  it("is off until it is chosen", () => {
    expect(bossRedesignOf("tidewyrm")).toBeUndefined();
    useBossRedesign("tidewyrm", TIDELOTL_A);
    expect(bossRedesignOf("tidewyrm")).toBe(TIDELOTL_A);
  });

  it.each(["raid", "ascendant"] as const)(
    "paints every piece it moves with (%s)",
    (look) => {
      const painted = new Set(TIDELOTL_A.pieces(look).map((p) => p.name)),
        missing = new Set<string>();
      for (const [name, move] of Object.entries(MOVES))
        for (const phase of [1, 2, 3])
          for (let facing = 0; facing < 8; facing++)
            for (const gilded of [false, true])
              for (let t = 0; t < move.seconds; t += 0.21) {
                // Only a raid's boss is ever gilded.
                if (gilded && look === "ascendant") continue;
                const { wet, ...cue } = { ...AT_REST, ...move.cue(t) },
                  { placements } = frame(
                    { ...cue, clock: t, phase, gilded },
                    facing,
                    { wet: wet(0, 0), look },
                  );
                for (const { piece } of placements)
                  if (!painted.has(piece)) missing.add(`${name}: ${piece}`);
              }
      expect([...missing]).toEqual([]);
    },
  );

  it("keeps its freckles off the collars its near gills grow from", () => {
    for (const [view, sides] of GILLS.entries())
      for (const [x, y, , , front] of sides.flat())
        if (front) expect(byGill(view, x + 8, y), `view ${view}`).toBe(true);
    // The middle of its brow, and a gill rooted out of sight, are its own skin.
    expect(byGill(0, 0, 0)).toBe(false);
    expect(byGill(0, 72, -38)).toBe(false);
  });

  it("ends its gills at the lip of skin they come out from under, not in a blur", () => {
    for (const { name, fades } of TIDELOTL_A.pieces("raid"))
      if (name.startsWith("gill_")) expect(fades, name).toEqual([UNDER_LIP]);
    // Whole up to a pixel from its end, and no bare skin before the crease.
    expect(UNDER_LIP.core).toBeGreaterThan(0.9);
    expect(UNDER_LIP.r).toBeLessThan(LIP.r);
  });

  it("starts the gills behind its head so deep that no crease shows past it", () => {
    for (const view of [0, 1, 2, 3, 4]) {
      const edge = rim(HEAD, HEAD_VIEWS[view]);
      for (const side of ["L", "R"] as const)
        for (const i of [0, 1, 2] as const) {
          const gill = TIDELOTL_A.build.gill(view, side, i);
          if (!gill || gill.front) continue;
          // Along the crease, as far across as the stalk is thick there.
          const [a, b, c, d] = gill.base;
          for (const turn of [-0.4, 0, 0.4]) {
            const out = LIP.x + LIP.r * Math.cos(turn),
              across = LIP.r * Math.sin(turn),
              x = gill.x + a * out + c * across,
              y = gill.y + b * out + d * across,
              name = `view ${view}, ${side}${i}`;
            expect(within(edge, x, y), name).toBe(true);
          }
        }
    }
  });

  it("carries the gills on its skin along as its head puffs up", () => {
    // From its side its near gills grow from the skin facing us.
    const root = GILLS[2][1][1],
      at = (asked: Partial<LotlCue>) => {
        const { placements, pose } = frame(asked, 2),
          place = (key: string) => placements.find((p) => p.key === key)!,
          head = place("head"),
          gill = place("gillR1"),
          [dx, dy] = [gill.x - head.x, gill.y - head.y],
          [c, s] = [Math.cos(-head.rot), Math.sin(-head.rot)];
        // Where it is on the head's own drawing.
        return {
          puff: pose.puff,
          x: (dx * c - dy * s) / head.sx,
          y: (dx * s + dy * c) / head.sy,
        };
      };
    const blowing = MOVES.bubbles.cue(0.55),
      [calm, puffed] = [at({}), at(blowing)];
    expect(puffed.puff).toBeGreaterThan(0.5);
    expect(Math.abs(calm.x - root[0])).toBeLessThan(0.5);
    expect(Math.abs(puffed.x - calm.x)).toBeLessThan(0.5);
    expect(Math.abs(puffed.y - calm.y)).toBeLessThan(0.5);
  });

  it("stands in the water at the line it stands at today", () => {
    for (let facing = 0; facing < 8; facing++) {
      const pose = tidelotlPose(AT_REST),
        today = tidelotlPlacements(pose, facing, 1, true).water!,
        now = frame({}, facing).water!;
      expect(now.cy).toBeCloseTo(today.cy, 0);
      expect(Math.abs(now.cx - today.cx)).toBeLessThan(6);
    }
  });
});

describe("Tidelotl's anger", () => {
  it("shows in the face, the gills and the skin, more in each chapter", () => {
    const [calm, annoyed, furious] = [1, 2, 3].map((phase) =>
      frame({ phase, clock: 1 }),
    );
    expect(pieces(calm.placements)).toContain("eyes_1_idle");
    expect(pieces(calm.placements)).toContain("gill_0");
    expect(pieces(annoyed.placements)).toEqual(
      expect.arrayContaining(["eyes_1_annoyed", "mouth_1_pout", "gill_0_hot"]),
    );
    expect(pieces(annoyed.placements)).not.toContain("lit_1");
    expect(pieces(furious.placements)).toEqual(
      expect.arrayContaining(["eyes_1_furious", "mouth_1_snarl", "lit_1"]),
    );
    expect(furious.pose.flare).toBeGreaterThan(annoyed.pose.flare);
    expect(annoyed.pose.flare).toBeGreaterThan(calm.pose.flare);
  });

  it("comes on as it roars, without a jump", () => {
    const shown = (roarAge: number) =>
      frame({ phase: 3, roarAge }).placements.find((p) => p.piece === "lit_1")
        ?.alpha ?? 0;
    expect(shown(0)).toBe(0);
    expect(shown(3)).toBeCloseTo(1);
    for (let t = 0; t < 1; t += 1 / 60)
      expect(Math.abs(shown(t + 1 / 60) - shown(t))).toBeLessThan(0.1);
  });

  it("keeps the face and the light, not the drops, under Reduce motion and on Low", () => {
    for (const cue of [{ reduced: true }, { lavish: false }])
      for (let clock = 0; clock < 4; clock += 0.2) {
        const now = pieces(frame({ phase: 3, clock, ...cue }).placements);
        expect(now).not.toContain("drop");
        expect(now).toContain("lit_1");
        expect(now).toContain("eyes_1_furious");
      }
  });

  it("leaves an attack's own pose alone once it winds up", () => {
    const cue = { phase: 3, windKind: "wave", windup: 1 } as const,
      today = tidelotlPose({ ...AT_REST, ...cue }),
      { pose } = frame(cue);
    expect(pose.expr).toBe(today.expr);
    expect(pose.h).toBe(today.h);
    expect(pose.hdy).toBeCloseTo(today.hdy);
  });
});

describe("what dips into the water", () => {
  /** An image as the crop reads it, 100 × 40, its joint at the left middle. */
  const image = (rotation: number, scaleX = 1) => {
    const crops: number[][] = [];
    return {
      crops,
      frame: { width: 100, height: 40 },
      originX: 0,
      originY: 0.5,
      rotation,
      scaleX,
      scaleY: 1,
      y: 0,
      isCropped: false,
      setCrop: (...at: number[]) => crops.push(at),
      setVisible: () => {},
    };
  };
  it("loses the side that points down, whichever way it lies", () => {
    const down = image(Math.PI / 2),
      up = image(-Math.PI / 2),
      flipped = image(-Math.PI / 2, -1);
    for (const img of [down, up, flipped]) cropAt(img as any, 30);
    expect(down.crops[0].map(Math.round)).toEqual([0, 0, 30, 40]);
    expect(up.crops).toEqual([]);
    expect(flipped.crops[0].map(Math.round)).toEqual([0, 0, 30, 40]);
  });

  it("swirls no water round it, unlike today's", () => {
    const pose = tidelotlPose({ ...AT_REST, phase: 3 }),
      swirls = (build?: typeof TIDELOTL_A.build) =>
        tidelotlPlacements(
          pose,
          1,
          3,
          true,
          false,
          "raid",
          build,
        ).placements.filter((p) => p.key.startsWith("swirl"));
    expect(swirls()).toHaveLength(3);
    expect(swirls(TIDELOTL_A.build)).toHaveLength(0);
  });

  it("leaps with its feet whole: only in the water are they cut", () => {
    const pose = tidelotlPose({
      ...AT_REST,
      windKind: "hightide",
      windup: 0.7,
    });
    expect(pose.h).toBeGreaterThan(36);
    const cuts = (build?: typeof TIDELOTL_A.build) =>
      tidelotlPlacements(pose, 2, 1, true, false, "raid", build)
        .placements.filter((p) => p.key.startsWith("leg"))
        .map((p) => p.cut);
    expect(cuts()).toHaveLength(4);
    expect(cuts().some((cut) => cut !== undefined)).toBe(true);
    expect(cuts(TIDELOTL_A.build).every((cut) => cut === undefined)).toBe(true);
  });

  it("has a whole hip on a leg behind its body: melted, the ground showed through", () => {
    const whole = [0, 1, 2, 3, 4].map((view) =>
      (["F", "B"] as const).flatMap((fb) =>
        (["L", "R"] as const)
          .filter((side) =>
            TIDELOTL_A.build
              .leg(view, side, fb, "stand")
              .piece.endsWith("Behind"),
          )
          .map((side) => fb + side),
      ),
    );
    // By view, from the front round to the back.
    expect(whole).toEqual([
      ["BL", "BR"],
      ["FL", "BL", "BR"],
      ["FL", "BL"],
      ["FL", "FR", "BL"],
      ["FL", "FR"],
    ]);
    const melted = TIDELOTL_A.pieces("raid")
      .filter((piece) => piece.name.startsWith("leg") && piece.fades)
      .map((piece) => piece.name);
    expect(melted).toEqual(["leg", "legSide"]);
  });

  it("hangs its near gills over its near legs: they showed through the hip", () => {
    const { placements } = frame({ stranded: true }, 2, { wet: false }),
      last = (what: RegExp) =>
        placements.findLastIndex((p) => what.test(p.key)),
      near = placements.findIndex((p) => p.key === "gillR0");
    expect(last(/^leg/)).toBeGreaterThan(-1);
    expect(near).toBeGreaterThan(last(/^leg/));
  });
});
