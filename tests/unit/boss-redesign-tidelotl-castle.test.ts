// Tidelotl as the crab king in a sandcastle (boss-redesign/tidelotl-castle/).
import { describe, expect, it } from "vitest";
import {
  tidelotlPlacements,
  tidelotlPose,
  type LotlCue,
} from "../../apps/client/src/boss-tidelotl";
import { bossRedesignOf } from "../../apps/client/src/boss-redesign/registry";
import { vec } from "../../apps/client/src/boss-redesign/kit/view";
import { jointsOf } from "../../apps/client/src/boss-redesign/tidelotl-castle/arms";
import { bonesOf } from "../../apps/client/src/boss-redesign/tidelotl-castle/build";
import {
  BLOWN,
  BURSTS,
} from "../../apps/client/src/boss-redesign/tidelotl-castle/dome";
import { TIDELOTL_CASTLE } from "../../apps/client/src/boss-redesign/tidelotl-castle/design-castle";
import {
  GAZES,
  type Gaze,
} from "../../apps/client/src/boss-redesign/tidelotl-castle/face";
import { MOAT } from "../../apps/client/src/boss-redesign/tidelotl-castle/moat";
import {
  FACED,
  FORE,
  LEG_NAMES,
  SIDES,
  UNIT,
  UPPER,
  footOf,
  onSide,
  standsLower,
} from "../../apps/client/src/boss-redesign/tidelotl-castle/shape";
import {
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/tidelotl-moves";

import { WORLD_ART } from "../../packages/shared/src/world-art";

const FACINGS = [0, 1, 2, 3, 4, 5, 6, 7],
  CHAPTERS = [1, 2, 3];
type Asked = Partial<LotlCue> & { gilded?: boolean };
/** The crab as it is placed at a moment, its temper settled. */
function frame(asked: Asked, facing = 0) {
  const cue: LotlCue = { ...AT_REST, clock: 1, lavish: true, ...asked },
    pose = tidelotlPose(cue);
  TIDELOTL_CASTLE.build.temper!.settle(pose, cue);
  const layout = tidelotlPlacements(
    pose,
    facing,
    cue.phase,
    !cue.stranded,
    false,
    "raid",
    TIDELOTL_CASTLE.build,
  );
  return { pose, ...layout };
}
/** Every move, sampled through, in every chapter. */
function* moments(step = 0.13) {
  for (const [name, move] of Object.entries(MOVES))
    for (const phase of CHAPTERS)
      for (let t = 0; t < move.seconds; t += step)
        yield { name, phase, asked: { ...move.cue(t), clock: t, phase } };
}
/** What only comes and goes: sand, water and foam. */
const PASSING = /^(crumb|grain|run|dry|splash|whirl|froth)/;
const bodyOf = (layout: ReturnType<typeof frame>) =>
  layout.placements.filter((p) => !PASSING.test(p.key));

describe("Tidelotl, the crab king in a sandcastle", () => {
  it("is what the game draws Tidelotl in", () => {
    expect(bossRedesignOf("tidewyrm")).toBe(TIDELOTL_CASTLE);
  });

  it.each(["raid", "ascendant"] as const)(
    "paints every piece it moves with (%s)",
    (look) => {
      const painted = new Set(TIDELOTL_CASTLE.pieces(look).map((p) => p.name)),
        missing = new Set<string>();
      for (const { name, asked } of moments())
        for (const facing of FACINGS)
          // An Ascendant one is never gilded.
          for (const gilded of look === "raid" ? [false, true] : [false])
            for (const { piece } of frame({ ...asked, gilded }, facing)
              .placements)
              if (!painted.has(piece)) missing.add(`${name}: ${piece}`);
      expect([...missing]).toEqual([]);
    },
  );

  it("keeps its burning eyes through its attacks in the last chapter", () => {
    const smug = { 1: 0, 2: 0, 3: 0 };
    for (const { phase, asked } of moments())
      if (frame(asked).pose.expr === "smug") smug[phase as 1 | 2 | 3]++;
    expect(smug[3]).toBe(0);
    expect(smug[1]).toBeGreaterThan(0);
  });

  it("is stern by its brows: no look of its has a slit of a pupil", () => {
    for (const [name, gaze] of Object.entries<Gaze>(GAZES))
      expect(gaze.lit ?? false, name).toBe(false);
    expect(GAZES.furious.brow).toBeGreaterThan(GAZES.idle.brow);
  });

  it("foams at the mouth when furious: two still bubbles where little moves", () => {
    /** Each bubble, from the middle of its mouth. */
    const froth = (asked: Asked) => {
      const { placements } = frame(asked),
        mouth = placements.find((p) => p.key === "mouth")!;
      return placements
        .filter((p) => p.key.startsWith("froth"))
        .map(({ key, alpha, x, y }) => ({
          key,
          alpha,
          x: Math.round((x - mouth.x) * 100),
          y: Math.round((y - mouth.y) * 100),
        }));
    };
    for (const phase of [1, 2]) expect(froth({ phase })).toEqual([]);
    for (const quiet of [{ lavish: false }, { reduced: true }]) {
      const early = froth({ phase: 3, clock: 1, ...quiet });
      expect(early).toHaveLength(2);
      expect(froth({ phase: 3, clock: 1.6, ...quiet })).toEqual(early);
    }
    // One that has popped is blown at its lip again: unseen by then.
    let last = new Map<string, { y: number; alpha: number }>(),
      blown = 0;
    for (let clock = 0; clock < 4.5; clock += 1 / 60) {
      const now = new Map(froth({ phase: 3, clock }).map((p) => [p.key, p]));
      for (const [key, { y, alpha }] of now) {
        const before = last.get(key);
        if (before && y - before.y < 500) continue;
        if (clock) blown++;
        if (clock) expect(alpha).toBeLessThan(0.2);
        if (before) expect(before.alpha).toBeLessThan(0.2);
      }
      last = now;
    }
    expect(blown).toBeGreaterThan(2);
  });

  it("blows a bubble over its castle before it sinks, and bursts it once up", () => {
    const dome = (asked: Asked) => {
      const { placements } = frame(asked),
        at = (key: string) => placements.findIndex((p) => p.key === key),
        [far, near] = [at("dome-far"), at("dome-near")];
      return { far, near, castle: at("castle"), shown: far >= 0 && near >= 0 };
    };
    expect(dome({}).shown).toBe(false);
    for (const reduced of [false, true]) {
      const ready = { underAge: BLOWN, reduced };
      const { far, near, castle, shown } = dome(ready);
      expect(shown).toBe(true);
      expect(far).toBeLessThan(castle);
      expect(near).toBeGreaterThan(castle);
      // Not sinking yet.
      expect(frame(ready).pose.sunk ?? 0).toBe(0);
      expect(dome({ upAge: BURSTS, reduced }).shown).toBe(true);
      expect(dome({ upAge: BURSTS + 0.2, reduced }).shown).toBe(false);
    }
    // On the sand its castle dries only once the bubble is gone.
    const castles = (upAge: number) =>
      frame({ stranded: true, upAge }).placements.filter(
        (p) => p.key === "castle-was" && p.alpha === 1,
      ).length;
    expect(castles(BURSTS)).toBe(1);
    expect(castles(BURSTS + 0.7)).toBe(0);
  });

  it("throws the burst bubble's drops all round, from every side", () => {
    for (let facing = 0; facing < 8; facing++) {
      const drops = frame({ upAge: BURSTS + 0.15 }, facing).placements.filter(
          (p) => p.key.startsWith("pop"),
        ),
        across = drops.map((p) => p.x);
      expect(drops.length).toBeGreaterThan(5);
      expect(Math.max(...across) - Math.min(...across)).toBeGreaterThan(60);
    }
  });

  it("never gets back a tower the waves took, stranded or not", () => {
    const towers = (asked: Asked) =>
      frame(asked)
        .placements.filter((p) => /^tower_\d_(whole|dry)$/.test(p.piece))
        .map((p) => p.key);
    for (const stranded of [false, true]) {
      expect(towers({ phase: 1, stranded }).sort()).toEqual([
        "towerL",
        "towerR",
      ]);
      expect(towers({ phase: 2, stranded })).toEqual(["towerL"]);
      expect(towers({ phase: 3, stranded })).toEqual([]);
    }
  });

  it("keeps its arms' lengths in every move", () => {
    for (const { name, phase, asked } of moments()) {
      const bones = bonesOf(frame(asked).pose, phase);
      for (const { shoulder, elbow, wrist } of [bones.R, bones.L]) {
        const long = (a: typeof elbow, b: typeof elbow) =>
          Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
        expect(long(shoulder, elbow), name).toBeCloseTo(UPPER, 3);
        expect(long(elbow, wrist), name).toBeCloseTo(FORE, 3);
      }
    }
  });

  it("reaches no farther than its arm is long", () => {
    const { shoulder, elbow, wrist } = jointsOf("R", vec(-400, 200, 300));
    for (const [a, b, whole] of [
      [shoulder, elbow, UPPER],
      [elbow, wrist, FORE],
    ] as const)
      expect(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)).toBeCloseTo(whole, 3);
  });

  it("never swaps what is near and far as it moves", () => {
    const first = new Map<string, string>();
    for (const { name, phase, asked } of moments(0.2))
      for (const facing of FACINGS) {
        const keys = bodyOf(frame(asked, facing))
          .map((p) => p.key)
          .filter((key) => /^(body|castle|head|leg|hind|upper)/.test(key));
        for (let i = 0; i < keys.length; i++)
          for (let j = i + 1; j < keys.length; j++) {
            expect(
              first.has(`${facing}: ${keys[j]} under ${keys[i]}`),
              `${name}, chapter ${phase}, facing ${facing}: ${keys[i]} went under ${keys[j]}`,
            ).toBe(false);
            first.set(`${facing}: ${keys[i]} under ${keys[j]}`, name);
          }
      }
  });

  it("goes round at rest without a jump, its crumbs fading in and out", () => {
    const STEP = 1 / 60;
    for (const [phase, round] of [
      [1, 8],
      [2, 5.6],
    ])
      for (let t = 0; t < round * 1.2; t += STEP) {
        const now = frame({ phase, clock: t }).placements,
          next = new Map(
            frame({ phase, clock: t + STEP }).placements.map((p) => [p.key, p]),
          );
        for (const p of now) {
          const after = next.get(p.key),
            at = `chapter ${phase}, ${t.toFixed(2)} s: ${p.key}`;
          if (!after || (PASSING.test(p.key) && after.alpha + p.alpha < 0.4)) {
            expect(p.alpha, at).toBeLessThan(0.25);
            continue;
          }
          expect(Math.hypot(after.x - p.x, after.y - p.y), at).toBeLessThan(5);
          expect(Math.abs(after.alpha - p.alpha), at).toBeLessThan(0.25);
        }
      }
  });

  it("goes under castle last, its flag still out", () => {
    for (const facing of FACINGS) {
      const { placements } = frame({ dive: 0.65 }, facing),
        shown = (key: string) => {
          const p = placements.find((p) => p.key === key)!;
          return (p.cut! + p.fade! - p.y) * p.alpha;
        };
      expect(shown("cloth"), `flag, facing ${facing}`).toBeGreaterThan(0);
      expect(shown("cloth")).toBeGreaterThan(shown("body"));
    }
  });

  it("fires its bubbles from the towers it has left", () => {
    expect(CHAPTERS.map((phase) => frame({ phase }).muzzles!.length)).toEqual([
      2, 1, 1,
    ]);
    // From above its face, never out of it.
    for (const phase of CHAPTERS)
      for (const facing of FACINGS) {
        const { muzzles, mouth } = frame({ phase }, facing);
        for (const { y } of muzzles!) expect(y).toBeLessThan(mouth.y - 30);
      }
  });

  it("throws up the water beyond it behind it, not over its face", () => {
    // Seen from its side, its far claw strikes beyond its body.
    for (const facing of [2, 6]) {
      const { placements } = frame(
          { castKind: "wave", castAge: 0.3, phase: 1 },
          facing,
        ),
        at = (test: (key: string) => boolean) =>
          placements.findIndex((p) => test(p.key)),
        splash = at((key) => key.startsWith("splash"));
      expect(splash).toBeGreaterThan(-1);
      expect(splash).toBeLessThan(at((key) => key === "body"));
    }
  });

  it("is whole on Low and under Reduce motion", () => {
    for (const phase of CHAPTERS)
      for (const facing of FACINGS) {
        const pieces = (asked: Asked) =>
            bodyOf(frame({ phase, clock: 0, ...asked }, facing))
              .map((p) => p.key)
              .sort(),
          full = pieces({});
        expect(pieces({ lavish: false })).toEqual(full);
        expect(pieces({ reduced: true })).toEqual(full);
        // Nothing hangs in the air when it is held still: what it foams with
        // sits at its lip.
        expect(
          frame({ phase, reduced: true }, facing)
            .placements.map((p) => p.key)
            .filter((key) => PASSING.test(key) && !key.startsWith("froth")),
        ).toEqual([]);
      }
  });

  it("changes its outline with each chapter, not only its colors", () => {
    const towers = (phase: number) =>
      frame({ phase }, 0)
        .placements.map((p) => p.piece)
        .filter((piece) => /^(castle|tower|stuck|spade)/.test(piece))
        .join();
    expect(new Set(CHAPTERS.map(towers)).size).toBe(3);
  });
});

describe("the moat", () => {
  it("lies on the floor as every fighter's ring does", () => {
    expect(MOAT.ry / MOAT.rx).toBeCloseTo(WORLD_ART.groundY, 5);
  });
  it("has all four of its feet in it, from every side", () => {
    for (const view of FACED)
      for (const name of LEG_NAMES)
        for (const side of SIDES) {
          const foot = onSide(footOf(name), side),
            { x, y } = view.at(foot),
            out = Math.hypot(
              (x * UNIT) / MOAT.rx,
              ((y + standsLower(view, foot)) * UNIT) / MOAT.ry,
            );
          expect(out, `${name}${side} in view ${view.index}`).toBeLessThan(1);
        }
  });
  it("is all that makes his feet follow the floor: a comic's crab stands level", () => {
    const cue: LotlCue = { ...AT_REST, clock: 1, lavish: true },
      pose = tidelotlPose(cue);
    TIDELOTL_CASTLE.build.temper!.settle(pose, cue);
    const legs = (wet: boolean) =>
      tidelotlPlacements(pose, 1, 1, wet, false, "raid", TIDELOTL_CASTLE.build)
        .placements.filter((p) =>
          LEG_NAMES.some((n) => p.key === `${n}L` || p.key === `${n}R`),
        )
        .map((p) => ({ key: p.key, long: Math.abs(p.sy) }));
    const [dry, afloat] = [legs(false), legs(true)];
    expect(dry.length).toBeGreaterThan(1);
    expect(dry.map((l) => l.key)).toEqual(afloat.map((l) => l.key));
    expect(dry.some((l, i) => l.long < afloat[i].long - 0.02)).toBe(true);
  });
});
