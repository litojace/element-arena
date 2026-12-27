// The Storm Twins as a plug and its outlet (boss-redesign/twins-plug/).
import { describe, expect, it } from "vitest";
import {
  twinPlacements,
  twinPose,
  type TwinCue,
} from "../../apps/client/src/boss-vector-twins";
import { bossRedesignOf } from "../../apps/client/src/boss-redesign/registry";
import { TWINS_PLUG } from "../../apps/client/src/boss-redesign/twins-plug/design-plug";
import { FINALE } from "../../apps/client/src/boss-redesign/twins-plug/finale";
import { AT_REST, MOVES } from "../../scripts/boss-redesign/page/twins-moves";

const { build } = TWINS_PLUG;
const TWINS = [
  { twin: 0, pre: "fz", name: "Fizz" },
  { twin: 1, pre: "ck", name: "Crackle" },
] as const;
type Asked = Partial<TwinCue> & { gilded?: boolean };
/** A twin as it is placed at a moment, its temper settled. */
function frame(asked: Asked, yaw = 0) {
  const cue: TwinCue = {
      ...AT_REST,
      clock: 1,
      lavish: true,
      yaw,
      ...asked,
    },
    pose = twinPose(cue);
  build.temper!.settle(pose, cue);
  return { pose, ...twinPlacements(pose, yaw, cue.twin, undefined, build) };
}
const names = (asked: Asked, yaw = 0) =>
  frame(asked, yaw).placements.map((p) => p.piece);
/** Beaten this long, the other this far to its side. */
const beaten = (twin: 0 | 1, deadAge: number, more: Asked = {}): Asked => ({
  twin,
  dead: true,
  deadAge,
  clock: deadAge,
  partner: { x: twin ? -190 : 190, y: 0 },
  ...more,
});

describe("the twins as a plug and its outlet", () => {
  it("is what the game draws the twins in", () => {
    expect(bossRedesignOf("storm-twins")).toBe(TWINS_PLUG);
  });

  it("paints every piece they move with, plugged in or not", () => {
    const painted = new Set(TWINS_PLUG.pieces().map((p) => p.name)),
      missing = new Set<string>();
    for (const [name, move] of Object.entries(MOVES))
      for (const { twin } of TWINS)
        for (const phase of [1, 2, 3])
          for (let facing = 0; facing < 8; facing++)
            for (const gilded of [false, true])
              for (let t = 0; t < move.seconds; t += 0.17) {
                const cue = {
                  ...move.cue(t),
                  twin,
                  clock: t,
                  phase,
                  gilded,
                  partner: { x: twin ? -190 : 190, y: 0 },
                };
                for (const piece of names(cue, (facing * Math.PI) / 4))
                  if (!painted.has(piece)) missing.add(`${name}: ${piece}`);
              }
    expect([...missing]).toEqual([]);
  });

  it.each(TWINS)("draws $name in its own pieces only, from all sides", (it) => {
    for (let facing = 0; facing < 8; facing++)
      expect(
        names({ twin: it.twin }, (facing * Math.PI) / 4).every((piece) =>
          piece.startsWith(`${it.pre}_`),
        ),
      ).toBe(true);
  });

  it.each(TWINS)("changes $name's face and body with each chapter", (it) => {
    const looks = [1, 2, 3].map((phase) =>
      names({ twin: it.twin, phase }).filter((n) => /_(eyes|bell)_/.test(n)),
    );
    expect(new Set(looks.map((l) => l.join())).size).toBe(3);
  });

  it("starts its current at the cap, over the bell, on the side it turns to", () => {
    for (const { twin, name } of TWINS)
      for (let facing = 0; facing < 8; facing++) {
        const yaw = (facing * Math.PI) / 4,
          at = build.plug!(twin, yaw),
          other = build.plug!(twin, -yaw);
        expect(at.y, `${name} ${facing}`).toBeLessThan(-30);
        expect(other.x + at.x, `${name} ${facing}`).toBeCloseTo(0);
      }
  });
});

describe("beaten, the twins fit together", () => {
  it("brings Fizz to Crackle, who stays", () => {
    const at = { x: 100, y: 50 },
      cue = (twin: 0 | 1, age: number) =>
        ({ ...AT_REST, ...at, ...beaten(twin, age) }) as TwinCue;
    expect(build.stands!(cue(0, 0))).toMatchObject(at);
    expect(build.stands!(cue(0, FINALE.clicks)).x).toBeCloseTo(290);
    expect(build.stands!(cue(1, FINALE.clicks))).toMatchObject(at);
  });

  it("shows only the plug's collar once it is in, and never without the other", () => {
    expect(names(beaten(0, 3))).toContain("fz_collar");
    expect(names(beaten(0, 3, { gilded: true }))).toContain("fz_collar_gilt");
    expect(names(beaten(0, FINALE.leaps))).not.toContain("fz_collar");
    expect(names(beaten(0, 3, { partner: undefined }))).not.toContain(
      "fz_collar",
    );
  });

  it("tips them over, Fizz straight out of the outlet all the way", () => {
    const rollOf = (twin: 0 | 1, deadAge: number) =>
      frame(beaten(twin, deadAge)).pose.roll;
    for (const at of [FINALE.clicks, 1.7, FINALE.lies, 3])
      expect(rollOf(0, at) - rollOf(1, at), `${at} s`).toBeCloseTo(Math.PI);
    expect(Math.abs(rollOf(1, FINALE.clicks))).toBeLessThan(0.5);
    expect(Math.abs(rollOf(1, 3))).toBeGreaterThan(1.2);
  });

  it("is in place at once under Reduce motion, and holds still", () => {
    const early = frame(beaten(0, 0.05, { reduced: true, clock: 2 })),
      late = frame(beaten(0, 5, { reduced: true, clock: 2 }));
    // Its light goes out as it falls asleep; nothing moves.
    const places = ({ placements }: typeof early) =>
      placements.map(({ key, x, y, rot }) => ({ key, x, y, rot }));
    expect(places(early)).toEqual(places(late));
    expect(early.placements.map((p) => p.piece)).toContain("fz_collar");
  });

  it("moves without a jump", () => {
    const STEP = 1 / 60;
    for (const { twin, name } of TWINS)
      for (let t = 0; t < 4; t += STEP) {
        const cue = (age: number) =>
            ({ ...AT_REST, x: 0, y: 0, ...beaten(twin, age) }) as TwinCue,
          head = (age: number) => {
            const { head } = frame(beaten(twin, age)),
              { x, y } = build.stands!(cue(age));
            return { x: head.x + x, y: head.y + y };
          },
          [a, b] = [head(t), head(t + STEP)];
        expect(
          Math.hypot(a.x - b.x, a.y - b.y),
          `${name} at ${t.toFixed(2)} s`,
        ).toBeLessThan(16);
      }
  });
});
