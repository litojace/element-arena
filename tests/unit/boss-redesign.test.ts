import { afterEach, describe, expect, it } from "vitest";
import {
  cragmuffPlacements,
  cragmuffPose,
} from "../../apps/client/src/boss-cragmuff";
import {
  inkPlacements,
  inkPose,
  type InkCue,
} from "../../apps/client/src/boss-inkpurr";
import { CRAGMUFF_A } from "../../apps/client/src/boss-redesign/cragmuff/design-a";
import { INKPURR_A } from "../../apps/client/src/boss-redesign/inkpurr/design-a";
import { inGold } from "../../apps/client/src/boss-redesign/inkpurr/gilt";
import { InkTrail } from "../../apps/client/src/boss-redesign/inkpurr/trail";
import { risen } from "../../apps/client/src/boss-redesign/kit/riser";
import {
  bossRedesignOf,
  useBossRedesign,
} from "../../apps/client/src/boss-redesign/registry";

import {
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/cragmuff-moves";
import {
  AT_REST as INK_AT_REST,
  MOVES as INK_MOVES,
} from "../../scripts/boss-redesign/page/inkpurr-moves";

const FACINGS = [0, 1, 2, 3, 4, 5, 6, 7];
/** From the front no horn is behind the head, from the back none before it. */
const EMPTY = /^horns(Bd?_0|Fd?_4)_/;
/** Inkpurr as the redesign places him at a moment, his temper settled. */
function inkFrame(
  asked: Partial<InkCue> & { cheap?: boolean; crowd?: boolean },
  facing = 1,
) {
  const cue = { ...INK_AT_REST, lavish: true, ...asked },
    pose = inkPose(cue);
  INKPURR_A.build.temper?.settle(pose, cue);
  const { placements } = inkPlacements(
    pose,
    {
      facing,
      phase: cue.phase,
      clock: cue.clock,
      cheap: asked.cheap,
      crowd: asked.crowd,
      still: asked.reduced,
    },
    INKPURR_A.build,
  );
  return { pose, placements };
}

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

  it("paints every piece Inkpurr moves with, in every chapter", () => {
    const painted = new Set(INKPURR_A.pieces().map((p) => p.name));
    const missing = new Set<string>();
    for (const [name, move] of Object.entries(INK_MOVES))
      for (const phase of [1, 2, 3])
        for (let t = 0; t < move.seconds; t += 0.1)
          for (const facing of FACINGS)
            for (const { piece } of inkFrame(
              { ...move.cue(t), clock: 1 + t, phase },
              facing,
            ).placements)
              for (const worn of [piece, inGold(piece)])
                if (!painted.has(worn)) missing.add(`${name}: ${worn}`);
    expect([...missing]).toEqual([]);
  });

  it("runs gold through a gilded Inkpurr's tail and crest, never his face", () => {
    const gold = inkFrame({ phase: 3 })
      .placements.map((p) => inGold(p.piece))
      .filter((piece) => piece.endsWith("_gilt"));
    for (const part of [/^tail_/, /^boil_/, /^puddle/])
      expect(
        gold.some((piece) => part.test(piece)),
        `${part}`,
      ).toBe(true);
    expect(gold.some((piece) => /^(body|eyes|ear|arm)_/.test(piece))).toBe(
      false,
    );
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

describe("Cragmuff's defeat", () => {
  it("puts out the light in his chest, softly", () => {
    const { seconds, cue } = MOVES.defeat;
    const cold = (facing: number) =>
      Array.from({ length: Math.ceil(seconds * 30) }, (_, i) => {
        const pose = cragmuffPose({
          ...AT_REST,
          ...cue(i / 30),
          time: i / 30,
          phase: 3,
        });
        return (
          cragmuffPlacements(
            pose,
            facing,
            3,
            i / 30,
            false,
            "raid",
            CRAGMUFF_A.build,
          ).images.find((p) => p.key === "cored")?.alpha ?? 0
        );
      });
    for (const facing of [0, 1, 2]) {
      const shown = cold(facing);
      expect(shown[0]).toBe(0);
      expect(shown.at(-1)).toBeGreaterThan(0.99);
      shown.slice(1).forEach((now, i) => {
        expect(Math.abs(now - shown[i])).toBeLessThan(0.12);
      });
    }
  });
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

describe("Inkpurr's anger", () => {
  /** Everything placed at rest over a few seconds. */
  const atRest = (phase: number, asked: Partial<InkCue> = {}) =>
    Array.from({ length: 60 }, (_, i) =>
      inkFrame({ ...asked, phase, clock: i * 0.1 }),
    );
  const drawn = (frames: ReturnType<typeof atRest>) =>
    [
      ...new Set(frames.flatMap((f) => f.placements.map((p) => p.piece))),
    ].sort();
  const boils = (frames: ReturnType<typeof atRest>) =>
    drawn(frames).filter((piece) => piece.startsWith("boil"));

  it("shows in the face, the ears and the boiling ink, more in each chapter", () => {
    const looks = [1, 2, 3].map((phase) => atRest(phase)[0].pose);
    expect(looks.map((p) => p.look)).toEqual(["idle", "annoyed", "feral"]);
    expect(looks.map((p) => p.mouth)).toEqual(["smirk", "sneer", "hiss"]);
    expect(looks.map((p) => p.ears ?? 0)).toEqual([0, 0.5, 1]);
    expect(boils(atRest(1))).toEqual([]);
    expect(boils(atRest(2))).toEqual(["boil_1_2a", "boil_1_2b"]);
    expect(boils(atRest(3))).toEqual(["boil_1_3a", "boil_1_3b"]);
  });

  it.each<[string, Partial<InkCue>]>([
    ["Reduce motion", { reduced: true }],
    ["Low", { lavish: false }],
  ])("keeps the face and one still crest (%s)", (_, asked) => {
    const frames = atRest(3, asked);
    expect(frames[0].pose.look).toBe("feral");
    expect(boils(frames)).toEqual(["boil_1_3a"]);
    expect(drawn(frames)).not.toContain("bead");
  });

  it("is the same on every copy: only his shadow and his moon tell him", () => {
    for (const phase of [2, 3])
      expect(drawn(atRest(phase, { flicker: false }))).toEqual(
        drawn(atRest(phase, { flicker: true })),
      );
    const crest = (cheap: boolean) =>
      inkFrame({ phase: 3, clock: 1, cheap }).placements.filter((p) =>
        /^(boil|bead|eyes|mouth|ear)/.test(p.piece),
      ).length;
    expect(crest(true)).toBe(crest(false));
  });

  it("leaves an attack's own pose alone once it winds up", () => {
    const cue = { ...INK_AT_REST, phase: 3, windKind: "hands", windup: 0.7 },
      asDrawn = inkPose(cue),
      settled = inkPose(cue);
    INKPURR_A.build.temper!.settle(settled, cue);
    for (const key of ["sx", "sy", "tail", "h"] as const)
      expect(settled[key]).toBeCloseTo(asDrawn[key], 6);
  });
});

describe("Inkpurr's running ink", () => {
  const OF_IT = /^(run|recoil|splash)_|^(drop|spot)$/;
  const ink = (asked: Parameters<typeof inkFrame>[0], facing = 0) =>
    inkFrame(asked, facing).placements.filter((p) => OF_IT.test(p.piece));
  const over = (seconds: number, asked: Parameters<typeof ink>[0]) =>
    Array.from({ length: seconds * 60 }, (_, i) =>
      ink({ ...asked, clock: i / 60 }),
    );
  const drops = (asked: Parameters<typeof ink>[0]) => {
    let fallen = 0,
      before = new Set<string>();
    for (const frame of over(12, asked)) {
      const falling = new Set(
        frame.filter((p) => p.piece === "drop").map((p) => p.key),
      );
      for (const key of falling) if (!before.has(key)) fallen++;
      before = falling;
    }
    return fallen;
  };

  it("swells, lets go, falls to the floor and splashes there", () => {
    const of = over(3, { phase: 1 })
      .flat()
      .filter((p) => p.key.startsWith("run0-"));
    const order = of.map((p) => p.key.split("-")[1]);
    for (const stage of ["hang", "recoil", "drop", "splash"])
      expect(order).toContain(stage);
    const falling = of.filter((p) => p.piece === "drop").map((p) => p.y),
      lands = of.find((p) => p.piece.startsWith("splash"))!.y;
    expect(falling.length).toBeGreaterThan(3);
    expect(Math.max(...falling)).toBeGreaterThan(Math.min(...falling) + 5);
    expect(lands).toBeGreaterThanOrEqual(Math.max(...falling) - 4);
  });

  it("runs faster in each chapter", () => {
    const [first, second, last] = [1, 2, 3].map((phase) => drops({ phase }));
    expect(second).toBeGreaterThan(first * 1.8);
    expect(last).toBeGreaterThan(second * 1.8);
  });

  it("hangs still when nothing is to move", () => {
    const frames = over(3, { phase: 3, reduced: true });
    for (const frame of frames) expect(frame).toEqual(frames[0]);
    expect(new Set(frames[0].map((p) => p.piece)).size).toBe(1);
  });

  it("fades as he melts", () => {
    let before = 1;
    for (let deadAge = 0; deadAge < 1.5; deadAge += 1 / 30) {
      const at = Math.max(
        0,
        ...ink({ dead: true, deadAge, clock: 2 }).map((p) => p.alpha),
      );
      expect(before - at).toBeLessThan(0.35);
      before = at;
    }
    expect(before).toBe(0);
  });

  it("is the same on him and on every copy while they are out", () => {
    for (const phase of [1, 2, 3])
      for (let clock = 0; clock < 3; clock += 0.1)
        expect(ink({ phase, clock, crowd: true, cheap: true })).toEqual(
          ink({ phase, clock, crowd: true, cheap: false }),
        );
  });
});

describe("Inkpurr's trail", () => {
  const walk = (leaves: boolean, step: number) => {
    const trail = new InkTrail();
    let shown: ReturnType<InkTrail["step"]> = [];
    for (let i = 0; i < 60; i++)
      shown = trail.step({ x: i * step, y: 0 }, i / 60, leaves);
    return { trail, shown };
  };
  it("lies behind him as he drifts, and dries", () => {
    const { trail, shown } = walk(true, 2.5);
    expect(shown.length).toBeGreaterThan(1);
    for (const spot of shown) expect(spot.x).toBeLessThan(0);
    expect(trail.step({ x: 147.5, y: 0 }, 4, true)).toEqual([]);
  });
  it("dries under everything of his, his tail too", () => {
    const spots = walk(true, 2.5).shown.map((p) => p.z);
    for (const facing of FACINGS)
      for (const { z } of inkFrame({ clock: 1 }, facing).placements)
        expect(Math.max(...spots)).toBeLessThan(z);
  });
  it("is not left among his copies, nor where he is only moved", () => {
    expect(walk(false, 2.5).shown).toEqual([]);
    expect(walk(true, 200).shown).toEqual([]);
  });
});

describe("Inkpurr's ears", () => {
  const { joints } = INKPURR_A.build;
  it("stand behind the skull on the far side of a turned head", () => {
    const [left, right] = joints;
    expect(left.behind).toEqual([false, true, true, true, false]);
    expect(right.behind).toEqual([false, false, false, false, false]);
  });
  it("don't jump from one view to the next", () => {
    for (const { at } of joints)
      for (let v = 1; v < at.length; v++) {
        expect(Math.abs(at[v].y - at[v - 1].y)).toBeLessThan(8);
        expect(Math.abs(at[v].x - at[v - 1].x)).toBeLessThan(40);
      }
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
