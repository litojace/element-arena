import { afterEach, describe, expect, it } from "vitest";
import {
  cragmuffPlacements,
  cragmuffPose,
} from "../../apps/client/src/boss-cragmuff";
import { inkPlacements, inkPose } from "../../apps/client/src/boss-inkpurr";
import { CRAGMUFF_A } from "../../apps/client/src/boss-redesign/cragmuff/design-a";
import { INKPURR_A } from "../../apps/client/src/boss-redesign/inkpurr/design-a";
import { risen } from "../../apps/client/src/boss-redesign/kit/riser";
import {
  bossRedesignOf,
  useBossRedesign,
} from "../../apps/client/src/boss-redesign/registry";

import {
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/cragmuff-moves";

const FACINGS = [0, 1, 2, 3, 4, 5, 6, 7];
/** From the front no horn is behind the head, from the back none before it. */
const EMPTY = /^horns(Bd?_0|Fd?_4)_/;
const inkCue = {
  clock: 0.6,
  phase: 1,
  reduced: false,
  windup: 0,
  castAge: 99,
  stagger: false,
  exposed: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
  roarAge: 99,
  flicker: true,
};

describe("the bosses' redesign", () => {
  afterEach(() => useBossRedesign("gloomshade", null));

  it("is off: every boss is drawn as today until a design is chosen", () => {
    expect(bossRedesignOf("grumblecrag")).toBeUndefined();
    expect(bossRedesignOf("gloomshade")).toBeUndefined();
    useBossRedesign("gloomshade", INKPURR_A);
    expect(bossRedesignOf("gloomshade")).toBe(INKPURR_A);
    expect(bossRedesignOf("grumblecrag")).toBeUndefined();
    useBossRedesign("gloomshade", null);
    expect(bossRedesignOf("gloomshade")).toBeUndefined();
  });

  it("paints every piece Inkpurr is placed with, calm, casting or hurt", () => {
    const design = INKPURR_A;
    const painted = new Set(design.pieces().map((p) => p.name));
    const cues = [
      inkCue,
      { ...inkCue, stagger: true },
      { ...inkCue, exposed: true, phase: 2 },
      { ...inkCue, hurt: 1, phase: 3 },
      ...["lunge", "hands", "snuff", "curse", "split", "pulse"].map(
        (windKind) => ({ ...inkCue, windKind, windup: 0.8 }),
      ),
    ];
    const missing = new Set<string>();
    for (const cue of cues)
      for (const facing of FACINGS)
        for (const p of inkPlacements(
          inkPose(cue),
          { facing, phase: cue.phase, clock: cue.clock },
          design.build,
        ).placements)
          // Staggered stars come with its motion (step 3).
          if (!painted.has(p.piece) && p.piece !== "star") missing.add(p.piece);
    expect([...missing]).toEqual([]);
  });

  it.each(["raid", "ascendant"] as const)(
    "paints every piece Cragmuff A moves with, in every chapter (%s)",
    (look) => {
      const painted = new Set(CRAGMUFF_A.pieces(look).map((p) => p.name));
      const missing = new Set<string>();
      for (const [name, move] of Object.entries(MOVES))
        for (const phase of [1, 2, 3] as const)
          // It falls only in the last chapter.
          for (let t = 0; t < move.seconds; t += 0.1) {
            if (name === "defeat" && phase < 3) continue;
            const cue = {
                ...AT_REST,
                exposed: phase === 3,
                ...move.cue(t),
                time: 1 + t,
                phase,
                lavish: true,
              },
              pose = cragmuffPose(cue);
            CRAGMUFF_A.build.temper?.settle(pose, cue);
            for (const facing of FACINGS) {
              const { images, glows } = cragmuffPlacements(
                pose,
                facing,
                phase,
                1 + t,
                false,
                look,
                CRAGMUFF_A.build,
              );
              for (const { piece } of [...images, ...glows])
                if (!painted.has(piece) && !EMPTY.test(piece))
                  missing.add(`${name}: ${piece}`);
            }
          }
      expect([...missing]).toEqual([]);
    },
  );
});

describe("Cragmuff's anger", () => {
  const { temper } = CRAGMUFF_A.build;
  /** Everything placed at rest over a few seconds, seen from three-quarters. */
  const atRest = (phase: 1 | 2 | 3, asked: object = {}) =>
    Array.from({ length: 40 }, (_, i) => {
      const cue = {
          ...AT_REST,
          lavish: true,
          reduced: false,
          ...asked,
          phase,
          time: i * 0.1,
        },
        pose = cragmuffPose(cue);
      temper!.settle(pose, cue);
      const { images, glows } = cragmuffPlacements(
        pose,
        1,
        phase,
        cue.time,
        cue.reduced,
        "raid",
        CRAGMUFF_A.build,
      );
      return { pose, pieces: [...images, ...glows].map((p) => p.piece) };
    });
  const drawn = (frames: ReturnType<typeof atRest>) =>
    new Set(frames.flatMap((f) => f.pieces));
  const faces = (frames: ReturnType<typeof atRest>) =>
    new Set(frames.map((f) => f.pose.expr));

  it("shows in the face and off the body, more in each chapter", () => {
    expect(faces(atRest(1))).toContain("idle");
    expect(faces(atRest(2))).toContain("annoyed");
    expect(faces(atRest(3))).toContain("fierce");
    expect(drawn(atRest(1))).not.toContain("steam");
    expect(drawn(atRest(2))).toContain("steam");
    expect(drawn(atRest(2))).not.toContain("ember");
    expect(drawn(atRest(3))).toContain("ember");
  });

  it.each([
    ["Reduce motion", { reduced: true }],
    ["Low", { lavish: false }],
  ])("keeps the face but drops the moving extras (%s)", (_, asked) => {
    const frames = atRest(3, asked);
    expect(faces(frames)).toContain("fierce");
    expect(drawn(frames)).toContain("over_1_3");
    expect(drawn(frames)).not.toContain("steam");
    expect(drawn(frames)).not.toContain("ember");
  });

  it("leaves an attack's own pose alone once it winds up", () => {
    const cue = { ...AT_REST, phase: 3 as const, slam: 0.6, time: 1 },
      asDrawn = cragmuffPose(cue),
      settled = cragmuffPose(cue);
    temper!.settle(settled, cue);
    for (const key of ["head", "sx", "sy"] as const)
      expect(settled[key]).toBeCloseTo(asDrawn[key], 6);
  });
});

describe("what leaves an angry boss", () => {
  it("fades in and out, never blinks", () => {
    const puff = {
      key: "puff",
      piece: "steam",
      from: { x: 0, y: 0 },
      drift: { x: 30, y: 0 },
      size: [0.4, 1.2] as [number, number],
      strong: 0.9,
      every: 2,
      lasts: 1.2,
      late: 0.3,
    };
    let before = risen(puff, 0)?.alpha ?? 0;
    for (let clock = 1 / 60; clock < 6; clock += 1 / 60) {
      const now = risen(puff, clock)?.alpha ?? 0;
      expect(Math.abs(now - before)).toBeLessThan(0.12);
      before = now;
    }
  });
});
