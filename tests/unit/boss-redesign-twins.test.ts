import { afterEach, describe, expect, it } from "vitest";
import {
  TWIN_FLOAT,
  twinPlacements,
  twinPose,
  type TwinCue,
} from "../../apps/client/src/boss-vector-twins";
import {
  bossRedesignOf,
  useBossRedesign,
} from "../../apps/client/src/boss-redesign/registry";
import {
  bellOf,
  onFace,
} from "../../apps/client/src/boss-redesign/twins/shape";
import {
  EYE,
  MOUTH,
  SPAN,
} from "../../apps/client/src/boss-redesign/twins/face";
import { TWINS_A } from "../../apps/client/src/boss-redesign/twins/design-a";
import { TWIN_HOLD } from "../../apps/client/src/boss-redesign/twins/hold";
import {
  curlAt,
  jointAt,
} from "../../apps/client/src/boss-redesign/twins/tentacle";
import { LEAPS } from "../../apps/client/src/boss-redesign/twins/parts";
import { AT_REST, MOVES } from "../../scripts/boss-redesign/page/twins-moves";

const STILL: TwinCue = { ...AT_REST, clock: 1 };
const TWINS = [
  { twin: 0, pre: "fz", name: "Fizz" },
  { twin: 1, pre: "ck", name: "Crackle" },
] as const;
/** A twin as the redesign places it at a moment, its temper settled. */
function frame(asked: Partial<TwinCue> & { gilded?: boolean }, yaw = 0) {
  const cue: TwinCue = { ...STILL, lavish: true, ...asked },
    pose = twinPose(cue);
  TWINS_A.build.temper?.settle(pose, cue);
  return {
    pose,
    ...twinPlacements(pose, yaw, cue.twin, undefined, TWINS_A.build),
  };
}
const pieces = ({ placements }: ReturnType<typeof frame>) =>
  placements.map((p) => p.piece);

describe("the twins' redesign", () => {
  afterEach(() => useBossRedesign("storm-twins", null));

  it("is off until it is chosen", () => {
    expect(bossRedesignOf("storm-twins")).toBeUndefined();
    useBossRedesign("storm-twins", TWINS_A);
    expect(bossRedesignOf("storm-twins")).toBe(TWINS_A);
  });

  it("paints every piece they move with", () => {
    const painted = new Set(TWINS_A.pieces().map((p) => p.name)),
      missing = new Set<string>();
    for (const [name, move] of Object.entries(MOVES))
      for (const { twin } of TWINS)
        for (const phase of [1, 2, 3])
          for (let facing = 0; facing < 8; facing++)
            for (const gilded of [false, true])
              for (let t = 0; t < move.seconds; t += 0.17) {
                const cue = { ...move.cue(t), twin, clock: t, phase, gilded };
                for (const piece of pieces(frame(cue, (facing * Math.PI) / 4)))
                  if (!painted.has(piece)) missing.add(`${name}: ${piece}`);
              }
    expect([...missing]).toEqual([]);
  });

  it("keeps the whole face on the bell from the side, not over its edge", () => {
    const SIDE = 2;
    for (const { pre, name } of TWINS) {
      const near = -EYE[pre].side,
        { from, half } = SPAN[SIDE];
      for (const [what, round, y] of [
        ["eye", near, EYE[pre].y],
        ["mouth's far end", from + half, MOUTH.y],
        ["mouth's near end", from - half, MOUTH.y],
      ] as const) {
        const { x, facing } = onFace(pre, SIDE, round, y);
        // Past this much of the bell's half width, its rim.
        expect(
          Math.abs(x) / bellOf(pre).radius(y, 0),
          `${name}'s ${what}`,
        ).toBeLessThan(0.97);
        expect(facing, `${name}'s ${what}`).toBeGreaterThan(0.15);
      }
    }
  });

  it("keeps their heads and cores where they are today", () => {
    for (const { twin, name } of TWINS)
      for (const exposed of [false, true]) {
        const today = twinPlacements(
            twinPose({ ...STILL, twin, exposed }),
            0,
            twin,
          ),
          now = frame({ twin, exposed });
        for (const at of ["head", "core"] as const)
          expect(
            Math.hypot(now[at].x - today[at].x, now[at].y - today[at].y),
            `${name}'s ${at}`,
          ).toBeLessThan(1);
      }
  });

  it.each(TWINS)("tells $name by its own shape, face and color", (it) => {
    const own = pieces(frame({ twin: it.twin }));
    expect(own.every((p) => p.startsWith(`${it.pre}_`))).toBe(true);
    expect(own).toEqual(
      expect.arrayContaining([
        `${it.pre}_bell_calm`,
        `${it.pre}_eyes_0_idle`,
        `${it.pre}_mouth_0_smile`,
      ]),
    );
  });
});

describe("the twins' anger", () => {
  it.each(TWINS)(
    "wipes $name's calm face, then stands its hair on end",
    (it) => {
      const [calm, annoyed, furious] = [1, 2, 3].map((phase) =>
        pieces(frame({ twin: it.twin, phase })),
      );
      const p = it.pre;
      expect(calm).toContain(`${p}_knot_0_soft_calm`);
      expect(calm.some((piece) => piece.includes("_arc_"))).toBe(false);
      expect(annoyed).toEqual(
        expect.arrayContaining([`${p}_eyes_0_annoyed`, `${p}_mouth_0_pout`]),
      );
      expect(furious).toEqual(
        expect.arrayContaining([
          `${p}_eyes_0_furious`,
          `${p}_mouth_0_snarl`,
          `${p}_bell_storm`,
          `${p}_knot_0_wild_storm`,
        ]),
      );
      expect(furious).not.toContain(`${p}_bell_calm`);
    },
  );

  it("deepens the calm jelly in the second chapter only, from white, and never the face", () => {
    const { tint } = TWINS_A.build.temper!;
    for (const { twin, pre } of TWINS) {
      const bell = `${pre}_bell_calm`;
      expect(tint(bell, twin, 1, 1)).toBe(0xffffff);
      expect(tint(bell, twin, 2, 0)).toBe(0xffffff);
      expect(tint(bell, twin, 2, 1)).not.toBe(0xffffff);
      // Under the storm as it comes, it stays as the second chapter left it.
      expect(tint(bell, twin, 3, 0)).toBe(tint(bell, twin, 2, 1));
      expect(tint(`${pre}_bell_storm`, twin, 3, 1)).toBe(0xffffff);
      expect(tint(`${pre}_eyes_0_annoyed`, twin, 2, 1)).toBe(0xffffff);
    }
  });

  it("fades its lightning in and out, and leaps no more under Reduce motion or on Low", () => {
    const lightning = (clock: number, more: Partial<TwinCue> = {}) =>
      new Map(
        frame({ phase: 3, clock, ...more })
          .placements.filter((p) => /_(arc|veins)_/.test(p.piece))
          // An arc is known by its place, a vein by its drawing: it moves on
          // from "next" to "now" as it brightens.
          .map((p) => [p.key.startsWith("arc") ? p.key : p.piece, p.alpha]),
      );
    const STEP = 1 / 60;
    for (let t = 0.5; t < 6; t += STEP) {
      const [a, b] = [lightning(t), lightning(t + STEP)];
      for (const key of new Set([...a.keys(), ...b.keys()]))
        expect(
          Math.abs((a.get(key) ?? 0) - (b.get(key) ?? 0)),
          `${key} at ${t.toFixed(2)} s`,
        ).toBeLessThan(0.25);
      for (const still of [{ reduced: true }, { lavish: false }])
        expect(
          [...lightning(t, still).keys()].some((k) => k.startsWith("arc")),
        ).toBe(false);
    }
  });

  it("roots each little bolt on the bell's edge and turns it outward", () => {
    for (const { pre } of TWINS)
      for (const { key, from, drift, rot } of LEAPS) {
        const inside = bellOf(pre).radius(-from.y, 1.5) - Math.abs(from.x);
        expect(inside, `${pre} ${key}`).toBeGreaterThan(-2);
        expect(inside, `${pre} ${key}`).toBeLessThan(8);
        expect(Math.cos(rot) * from.x, `${pre} ${key}`).toBeGreaterThan(0);
        expect(drift).toEqual({ x: 0, y: 0 });
        // Beside an eye or the mouth it looks shot from there.
        if (from.x > 0) expect(from.y < -10 || from.y > 20, key).toBe(true);
      }
  });

  it("holds on with one arm, its curl still while the body bobs, in either drawing", () => {
    const TENT_CURL = { x: 13, y: 50 };
    for (const { twin, pre, name } of TWINS)
      for (const holds of [1, -1] as const)
        for (const yaw of [0, holds * 0.8, holds * 1.57])
          for (let clock = 0; clock < 6; clock += 0.31)
            for (const build of [undefined, TWINS_A.build]) {
              const pose = twinPose({ ...STILL, twin, clock }),
                lay = () =>
                  twinPlacements(pose, yaw, twin, undefined, build).placements,
                free = lay().map(({ key }) => key);
              pose.holds = holds;
              const placed = lay(),
                said = `${name} ${build ? "new" : "today"} ${holds} ${clock}`;
              // The same images: one of them only hangs elsewhere.
              expect(placed.map(({ key }) => key).sort()).toEqual(free.sort());
              const curls = placed
                .filter(({ key }) => /^tent\d+(tail)?$/.test(key))
                .map(({ piece, x, y, rot, sx, sy }) => {
                  const joint = jointAt(pre, "long"),
                    tip = curlAt(pre, "long"),
                    own = !build
                      ? TENT_CURL
                      : piece.includes("long")
                        ? { x: tip.x - joint.x, y: tip.y - joint.y }
                        : { x: 0, y: 0 },
                    [a, b] = [own.x * sx, own.y * sy];
                  return Math.hypot(
                    x +
                      a * Math.cos(rot) -
                      b * Math.sin(rot) -
                      holds * TWIN_HOLD.x,
                    y +
                      a * Math.sin(rot) +
                      b * Math.cos(rot) -
                      (TWIN_HOLD.y - TWIN_FLOAT),
                  );
                });
              expect(Math.min(...curls), said).toBeLessThan(0.01);
            }
  });

  it("gives a bolt another shape each time it leaps", () => {
    const shapes = new Map<string, string[]>();
    for (let clock = 1; clock < 7; clock += 1 / 30)
      for (const { key, piece } of frame({ phase: 3, clock }).placements) {
        if (!key.startsWith("arc")) continue;
        const seen = shapes.get(key) ?? [];
        if (seen.at(-1) !== piece) shapes.set(key, [...seen, piece]);
      }
    expect(shapes.size).toBe(LEAPS.length);
    for (const seen of shapes.values())
      expect(new Set(seen).size).toBeGreaterThan(2);
  });

  it("leaves an attack's own pose alone once it winds up", () => {
    for (const { twin } of TWINS) {
      const cue = { twin, phase: 3, windKind: "link-beam", windup: 1 },
        today = twinPose({ ...STILL, ...cue }),
        { pose } = frame(cue);
      for (const part of ["dx", "dy", "roll", "pitch", "squash"] as const)
        expect(pose[part], part).toBeCloseTo(today[part]);
    }
  });
});
