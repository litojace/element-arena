import { describe, expect, it } from "vitest";
import { bearingSpot } from "../../apps/client/src/battle/hud-layout";
import {
  RAID_ATTACKS,
  offScreenAnswer,
  raidAnswerSpots,
  type RaidAttack,
  type RaidState,
  type RaidWarning,
} from "../../packages/shared/src/raid";
import {
  ANSWER_APART,
  ANSWER_FADE_MS,
  answerFade,
  ANSWER_ORBIT,
  ANSWER_ORBIT_CLEAR,
  ANSWER_PULSE_MS,
  ANSWER_PULSE_SCALE,
  ANSWER_REACH,
  answerPulse,
  answerOrbit,
  answerTarget,
} from "../../apps/client/src/battle/answer-bearing";

const warning = (kind: RaidAttack, more: Partial<RaidWarning> = {}) =>
  ({
    id: 1,
    kind,
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    radius: 0,
    at: 10,
    ...more,
  }) as RaidWarning;
const raid = (more: Partial<RaidState>) =>
  ({ warnings: [], ...more }) as unknown as RaidState;

/*
 * The court-wide attacks (`view: "court"`) with no piece of the court to
 * reach: a cone or line to leave, a body or raider to find (the raider has
 * the ally arrow), or a dream (the phone shows the whole court for those).
 * A new court-wide attack is either given an `answer` or added here.
 */
const NO_PIECE: RaidAttack[] = [
  "fan-display",
  "breaker",
  "geyser",
  "pounce",
  "share",
  "split",
  "falling-stars",
  "dream-sequence",
  "twin-dream",
  "dream-tide",
  "eclipse",
  "mirror-charge",
  "short-circuit",
];

describe("court-wide raid attacks and their answers", () => {
  it("every court-wide attack names its answer, or has none to reach", () => {
    for (const [kind, attack] of Object.entries(RAID_ATTACKS)) {
      if (attack.answer) expect(attack.view, kind).toBe("court");
      if (attack.view === "court")
        expect(
          !!attack.answer || NO_PIECE.includes(kind as RaidAttack),
          kind,
        ).toBe(true);
    }
  });

  it("finds each answer's pieces where they stand now", () => {
    const islands = [
      { x: 100, y: 100, radius: 60, cracks: 0, sunk: false },
      { x: 900, y: 500, radius: 60, cracks: 0, sunk: true },
      { x: 1400, y: 300, radius: 60, cracks: 0, sunk: false, gone: true },
    ];
    expect(
      raidAnswerSpots(raid({ islands }), warning("hightide"), "islands", 5),
    ).toEqual([{ x: 100, y: 100 }]);
    // A low wave is jumped: no island to reach.
    expect(
      raidAnswerSpots(raid({ islands }), warning("wave"), "high-islands", 5),
    ).toEqual([]);
    expect(
      raidAnswerSpots(
        raid({ islands }),
        warning("wave", { high: true }),
        "high-islands",
        5,
      ),
    ).toEqual([{ x: 100, y: 100 }]);
    const braziers = [
      { x: 200, y: 200, progress: 0, litUntil: 9 },
      { x: 800, y: 200, progress: 0, litUntil: 0 },
      { x: 1400, y: 200, progress: 0, litUntil: 0 },
    ];
    expect(
      raidAnswerSpots(
        raid({ braziers }),
        warning("brazier-lighting"),
        "unlit-braziers",
        5,
      ),
    ).toEqual([
      { x: 800, y: 200 },
      { x: 1400, y: 200 },
    ]);
    expect(
      raidAnswerSpots(
        raid({ braziers }),
        warning("bound-wicks", { braziers: [0, 2] }),
        "warned-braziers",
        5,
      ),
    ).toEqual([
      { x: 200, y: 200 },
      { x: 1400, y: 200 },
    ]);
    expect(
      raidAnswerSpots(
        raid({ braziers }),
        warning("snuff-gale", { brazier: 1 }),
        "warned-braziers",
        5,
      ),
    ).toEqual([{ x: 800, y: 200 }]);
    expect(
      raidAnswerSpots(
        raid({
          lanterns: [
            { x: 300, y: 300, lit: true, hits: 0 },
            { x: 600, y: 300, lit: false, hits: 0 },
          ],
        }),
        warning("nightfall", { pools: [{ x: 700, y: 700, radius: 80 }] }),
        "light",
        5,
      ),
    ).toEqual([
      { x: 300, y: 300 },
      { x: 700, y: 700 },
    ]);
    const quietZone = { x: 500, y: 450, radius: 90, startedAt: 0, until: 8 };
    expect(
      raidAnswerSpots(
        raid({ quietZone }),
        warning("whale-song"),
        "quiet-zone",
        5,
      ),
    ).toEqual([{ x: 500, y: 450 }]);
    expect(
      raidAnswerSpots(
        raid({ quietZone }),
        warning("whale-song"),
        "quiet-zone",
        9,
      ),
    ).toEqual([]);
  });

  it("points at the nearest piece only while none is in sight", () => {
    const islands = [
      { x: 100, y: 100, radius: 60, cracks: 0, sunk: false },
      { x: 1500, y: 800, radius: 60, cracks: 0, sunk: false },
    ];
    const r = raid({ islands, warnings: [warning("hightide", { at: 10 })] });
    const from = { x: 1300, y: 700 };
    expect(offScreenAnswer(r, 5, from, () => false)).toEqual({
      x: 1500,
      y: 800,
    });
    // One island in sight: nothing to point at.
    expect(offScreenAnswer(r, 5, from, (s) => s.x === 100)).toBeUndefined();
    // The tide has come in: the warning has landed.
    expect(offScreenAnswer(r, 11, from, () => false)).toBeUndefined();
    // An attack with no answer to reach.
    const cone = raid({ islands, warnings: [warning("fan-display")] });
    expect(offScreenAnswer(cone, 5, from, () => false)).toBeUndefined();
  });

  it("counts a piece under the raid HUD or the touch controls as out of sight", () => {
    // A 844 × 390 phone at game zoom 1, the view centred on (800, 450).
    const v = {
      view: { x: 800, y: 450, zoomX: 1, zoomY: 1, fighterX: 0, fighterY: 0 },
      width: 844,
      height: 390,
      hudBottom: 60,
      sides: { left: 150, right: 200 },
    };
    const at = (x: number, y: number) =>
      answerTarget(
        raid({
          quietZone: { x, y, radius: 90, startedAt: 0, until: 8 },
          warnings: [warning("whale-song")],
        }),
        5,
        { x: 800, y: 450 },
        v,
      );
    // In the open middle: in sight, nothing to point at.
    expect(at(800, 450)).toBeUndefined();
    // Under the HUD (screen y 40), the joystick (screen x 50) or the skill
    // buttons (screen x 800): pointed at.
    expect(at(800, 295)).toEqual({ x: 800, y: 295 });
    expect(at(428, 450)).toEqual({ x: 428, y: 450 });
    expect(at(1178, 450)).toEqual({ x: 1178, y: 450 });
  });

  it("circles your raider toward the answer, and round from the enemy arrow when they would point the same way", () => {
    const centre = { x: 400, y: 200 };
    const deg = (d: number) => (d * Math.PI) / 180;
    const on = (a: number, r = ANSWER_ORBIT) => ({
      x: 400 + Math.cos(a) * r,
      y: 200 + Math.sin(a) * r,
    });
    // The answer straight to the right: on the line toward it.
    expect(answerOrbit(centre, { x: 900, y: 200 })).toEqual({
      ...on(0),
      angle: 0,
    });
    // The enemy arrow points the other way: still on the line.
    expect(answerOrbit(centre, { x: 900, y: 200 }, Math.PI)).toMatchObject(
      on(0),
    );
    // The enemy arrow 20° below it: the answer's arrow sits ANSWER_APART round from
    // it, on the answer's side (above), still pointing at the answer.
    const near = answerOrbit(centre, { x: 900, y: 200 }, deg(20));
    expect(near.x).toBeCloseTo(on(deg(20) - ANSWER_APART).x, 6);
    expect(near.y).toBeCloseTo(on(deg(20) - ANSWER_APART).y, 6);
    expect(near.angle).toBe(0);
    // Angles wrap round: an enemy arrow at 350° is 10° above it.
    const wrap = answerOrbit(centre, { x: 900, y: 200 }, deg(350));
    expect(wrap.y).toBeCloseTo(on(deg(350) + ANSWER_APART).y, 6);
    // The inner ring touches your plate: the outer ring, on the same line.
    expect(
      answerOrbit(centre, { x: 900, y: 200 }, undefined, true),
    ).toMatchObject(on(0, ANSWER_ORBIT + ANSWER_ORBIT_CLEAR));
  });

  it("fades in and out over ANSWER_FADE_MS, never popping", () => {
    const frame = 1000 / 60;
    let o = 0;
    const seen: number[] = [];
    for (let t = 0; t < ANSWER_FADE_MS + 2 * frame; t += frame) {
      o = answerFade(o, true, frame);
      seen.push(o);
    }
    // Several frames on the way, each a small step, ending fully shown.
    expect(seen.filter((v) => v > 0 && v < 1).length).toBeGreaterThanOrEqual(
      Math.floor(ANSWER_FADE_MS / frame) - 1,
    );
    expect(Math.max(...seen.slice(1).map((v, i) => v - seen[i]))).toBeLessThan(
      0.2,
    );
    expect(o).toBe(1);
    // And out the same way.
    o = answerFade(o, false, frame);
    expect(o).toBeGreaterThan(0.8);
    expect(answerFade(o, false, ANSWER_FADE_MS)).toBe(0);
    // A first frame (no time passed) changes nothing.
    expect(answerFade(0, true, 0)).toBe(0);
  });
});

describe("the answer arrow keeps clear of your name plate", () => {
  // A plate 60 px wide and 24 tall, its bottom at y 200, round x 400.
  const plate = { x: 400, bottom: 200, w: 60, h: 24, above: 40 };
  it("by its whole reach, not the enemy arrow's 24 px box", () => {
    // 13 px below the plate's bottom: clear of a 24 px box, not of the
    // pulsing 16 px triangle's 13.6 px reach.
    expect(bearingSpot(400, 213, plate)).toEqual({ x: 400, y: 213 });
    const spot = bearingSpot(400, 213, plate, ANSWER_REACH);
    expect(spot.y).toBeLessThanOrEqual(200 - 24 - ANSWER_REACH / 2);
  });
});

describe("the answer arrow's pulse", () => {
  it("swells from 1 to ANSWER_PULSE_SCALE and back, smoothly, and is still under Reduce motion", () => {
    expect(answerPulse(0, false)).toBe(1);
    expect(answerPulse(ANSWER_PULSE_MS / 2, false)).toBeCloseTo(
      ANSWER_PULSE_SCALE,
      6,
    );
    expect(answerPulse(ANSWER_PULSE_MS, false)).toBeCloseTo(1, 6);
    // Under 1 Hz, and never a jump: at most a small step a 60 fps frame.
    expect(ANSWER_PULSE_MS).toBeGreaterThanOrEqual(1000);
    for (let t = 0; t < 3 * ANSWER_PULSE_MS; t += 16)
      expect(
        Math.abs(answerPulse(t + 16, false) - answerPulse(t, false)),
      ).toBeLessThan(0.01);
    for (const t of [0, 300, 600, 900]) expect(answerPulse(t, true)).toBe(1);
  });
});
