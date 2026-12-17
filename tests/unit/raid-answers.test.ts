import { describe, expect, it } from "vitest";
import {
  RAID_ATTACKS,
  offScreenAnswer,
  raidAnswerSpots,
  type RaidAttack,
  type RaidState,
  type RaidWarning,
} from "../../packages/shared/src/raid";
import { answerMark } from "../../apps/client/src/battle/answer-bearing";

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
      css: 1,
      hudBottom: 60,
      sides: { left: 150, right: 200 },
    };
    const at = (x: number, y: number) =>
      answerMark(
        raid({
          quietZone: { x, y, radius: 90, startedAt: 0, until: 8 },
          warnings: [warning("whale-song")],
        }),
        5,
        { x: 800, y: 450 },
        v,
      );
    // In the open middle: in sight, no arrow.
    expect(at(800, 450)).toBeUndefined();
    // Under the HUD (screen y 40), under the joystick (screen x 50), under
    // the skill buttons (screen x 800): an arrow, at its screen position.
    expect(at(800, 295)).toMatchObject({ id: "answer", x: 422, y: 40 });
    expect(at(428, 450)).toMatchObject({ x: 50, y: 195 });
    expect(at(1178, 450)).toMatchObject({ x: 800, y: 195 });
  });
});
