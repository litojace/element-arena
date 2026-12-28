import { afterEach, describe, expect, it } from "vitest";
import {
  prismellPlacements,
  prismellPose,
  type PrismellCue,
} from "../../apps/client/src/boss-prismell";
import {
  bossRedesignOf,
  useBossRedesign,
} from "../../apps/client/src/boss-redesign/registry";
import { PRISMELL_A } from "../../apps/client/src/boss-redesign/prismell/design-a";
import {
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/prismell-moves";

import { PRISMELL_DISCO } from "../../apps/client/src/boss-redesign/prismell-disco/design";
import type { PrismellDesign } from "../../apps/client/src/boss-redesign/prismell/design";

const STILL = { ...AT_REST, clock: 1 };
/** Prismell as a design places it at a moment, its temper settled. */
const frameOf =
  ({ build }: PrismellDesign) =>
  (asked: Partial<PrismellCue> & { gilded?: boolean }, facing = 1) => {
    const cue: PrismellCue = { ...STILL, lavish: true, ...asked },
      pose = prismellPose(cue);
    build.temper?.settle(pose, cue);
    return { pose, ...prismellPlacements(pose, facing, cue.phase, build) };
  };
const frame = frameOf(PRISMELL_A);
const pieces = ({ images }: ReturnType<typeof frame>) =>
  images.map((p) => p.piece);
const alphaOf = (piece: string, of: ReturnType<typeof frame>) =>
  of.images.find((p) => p.piece === piece)?.alpha ?? 0;
/** How big its crest of crystals stands. */
const sizeOf = (of: ReturnType<typeof frame>) =>
  of.images.find((p) => p.piece === "crest_1")?.sx ?? 0;

describe("Prismell's redesign", () => {
  afterEach(() => useBossRedesign("prismatail", null));

  it("is what the game draws Prismell in", () => {
    expect(bossRedesignOf("prismatail")).toBe(PRISMELL_DISCO);
  });

  it("moves its feelers as a pair, each the mirror of the other", () => {
    for (const [name, move] of Object.entries(MOVES))
      for (const phase of [1, 2, 3])
        for (let t = 0; t < move.seconds; t += 0.17) {
          const { pose } = frame({ ...move.cue(t), clock: t, phase });
          expect(pose.antL, `${name}, phase ${phase}`).toBeCloseTo(-pose.antR);
        }
  });
});

describe.each([PRISMELL_A, PRISMELL_DISCO])(
  "Prismell drawn as $name",
  (design) => {
    const frame = frameOf(design);

    it("paints every piece it moves with", () => {
      const painted = new Set(design.pieces().map((p) => p.name)),
        missing = new Set<string>();
      for (const [name, move] of Object.entries(MOVES))
        for (const phase of [1, 2, 3])
          for (let facing = 0; facing < 8; facing++)
            for (const gilded of [false, true])
              for (let t = 0; t < move.seconds; t += 0.17) {
                const cue = { ...move.cue(t), clock: t, phase, gilded },
                  { images, glows } = frame(cue, facing);
                for (const { piece } of [...images, ...glows])
                  if (!painted.has(piece)) missing.add(`${name}: ${piece}`);
              }
      expect([...missing]).toEqual([]);
    });

    it("keeps its heart, shell and head where they are today", () => {
      for (const exposed of [false, true])
        for (let facing = 0; facing < 8; facing++) {
          const today = prismellPlacements(
              prismellPose({ ...STILL, exposed }),
              facing,
              1,
            ),
            now = frame({ exposed }, facing);
          for (const at of ["heart", "shell", "shellTop", "head"] as const)
            expect(
              Math.hypot(now[at].x - today[at].x, now[at].y - today[at].y),
              `${at}, facing ${facing}`,
            ).toBeLessThan(1);
        }
    });

    it("lies on its own shade, which stays flat on the floor as it leans", () => {
      const grounds = (asked: Partial<PrismellCue>) =>
        frame(asked).images.filter((p) => p.piece.startsWith("ground_"));
      for (const asked of [
        {},
        { stagger: true },
        { dead: true, deadAge: 1.9 },
      ]) {
        const [shade, ...more] = grounds(asked);
        expect(more).toEqual([]);
        expect(frame(asked).images[0]).toEqual(shade);
        expect([shade.x, shade.y, shade.rot]).toEqual([0, 0, 0]);
      }
      // Today's is the ellipse the raid's art draws.
      const today = prismellPlacements(prismellPose(STILL), 1, 1);
      expect(today.images.some((p) => p.piece.startsWith("ground_"))).toBe(
        false,
      );
    });

    it("goes gray under its own lit outline when its light goes", () => {
      const out = frame({ dead: true, deadAge: 1.9 });
      expect(alphaOf("shellD_1", out)).toBe(1);
      expect(alphaOf("bodyD_1", out)).toBe(1);
      expect(alphaOf("shell_1_calm", out)).toBeLessThan(0.01);
      const box = (name: string) =>
        design.pieces().find((p) => p.name === name)!;
      for (const [lit, dim] of [
        ["shell_1_calm", "shellD_1"],
        ["body_1", "bodyD_1"],
      ])
        expect([box(dim).box, box(dim).outline]).toEqual([
          box(lit).box,
          box(lit).outline,
        ]);
    });
  },
);

describe("Prismell's tells", () => {
  it("fills the shell with the striking slice's color in every chapter", () => {
    for (const phase of [1, 2, 3]) {
      const cue = { phase, windKind: "fan-display", windup: 1 },
        out = frame({ ...cue, prismHot: 2 }),
        veil = out.images.find((p) => p.piece === "clear_1");
      expect(veil?.alpha).toBeCloseTo(0.85);
      expect(veil?.tint).toBeDefined();
      expect(veil?.tint).not.toBe(
        frame({ ...cue, prismHot: 4 }).images.find((p) => p.piece === "clear_1")
          ?.tint,
      );
      expect(pieces(out)).not.toContain("seams_1");
    }
    expect(pieces(frame({}))).not.toContain("clear_1");
  });

  it("shows its heart shut behind the shield, or open without it", () => {
    const [shut, open] = [frame({}), frame({ exposed: true })].map(pieces);
    // The shield is in the shut heart's own picture: one image, not two.
    expect(shut).toContain("heart_shut");
    expect(shut).not.toContain("shield");
    expect(open).toContain("heart_open");
    expect(open).not.toContain("heart_shut");
  });

  it("keeps the ring round its shut shell off its face", () => {
    for (const facing of [0, 1, 2, 3, 4, 5, 6, 7]) {
      const { images, ringZ, mirrored, view } = frame({ phase: 3 }, facing);
      const z = (key: string) => images.find((p) => p.key === key)!.z;
      const where = `view ${view}${mirrored ? " mirrored" : ""}`;
      expect(ringZ, where).toBeGreaterThan(z("shell"));
      expect(ringZ, where).toBeGreaterThan(z("heart"));
      // From the front its neck and head are nearer than the shell.
      if (view < 3)
        for (const key of ["neck", "head", "eyes", "mouth", "ant0", "ant1"])
          expect(ringZ, `${key}, ${where}`).toBeLessThan(z(key));
    }
  });

  it("lays its crest down while it glares, for the rays to show", () => {
    const glaring = frame({ phase: 3, windKind: "glare", windup: 1 });
    expect(alphaOf("crest_1", glaring)).toBeLessThan(0.3);
    expect(alphaOf("crest_1", frame({ phase: 3 }))).toBe(1);
  });
});

describe("Prismell's anger", () => {
  it("is put out, then beside itself", () => {
    const [calm, annoyed, furious] = [1, 2, 3].map((phase) => frame({ phase }));
    expect(pieces(calm)).not.toContain("crest_1");
    expect(pieces(calm)).toEqual(
      expect.arrayContaining(["eyes_1_idle", "mouth_1_smile", "shell_1_calm"]),
    );
    expect(pieces(calm)).not.toContain("seams_1");
    expect(pieces(annoyed)).toEqual(
      expect.arrayContaining(["eyes_1_annoyed", "mouth_1_pout", "seams_1"]),
    );
    // Its crystals bud, then stand on end.
    expect(sizeOf(annoyed)).toBeLessThan(sizeOf(furious) * 0.95);
    expect(pieces(furious)).toEqual(
      expect.arrayContaining([
        "eyes_1_furious",
        "mouth_1_snarl",
        "seams_1",
        "crest_1",
        "shell_1_blazing",
      ]),
    );
    expect(pieces(furious)).not.toContain("shell_1_calm");
  });

  it("comes on as it roars, without a jump", () => {
    const shown = (roarAge: number) =>
      alphaOf("crest_1", frame({ phase: 2, roarAge }));
    expect(shown(0)).toBe(0);
    expect(shown(3)).toBe(1);
    for (let t = 0; t < 1; t += 1 / 60)
      expect(Math.abs(shown(t + 1 / 60) - shown(t))).toBeLessThan(0.1);
    // Into the last chapter its buds are there already, and grow.
    for (const t of [0, 0.3, 3])
      expect(alphaOf("crest_1", frame({ phase: 3, roarAge: t }))).toBe(1);
    expect(sizeOf(frame({ phase: 3, roarAge: 0 }))).toBeCloseTo(
      sizeOf(frame({ phase: 2 })),
      1,
    );
  });

  it("lets its seams swell and fade, under twice a second, and hold still under Reduce motion and on Low", () => {
    const at = (clock: number, more: Partial<PrismellCue> = {}) =>
      alphaOf("seams_1", frame({ phase: 3, clock, ...more }));
    let peaks = 0;
    for (let t = 0; t < 6; t += 1 / 60) {
      const [a, b, c] = [at(t), at(t + 1 / 60), at(t + 2 / 60)];
      expect(Math.abs(b - a)).toBeLessThan(0.1);
      if (b > a && b >= c) peaks++;
      for (const still of [{ reduced: true }, { lavish: false }])
        expect(at(t, still)).toBeCloseTo(at(0, still));
    }
    expect(peaks / 6).toBeLessThan(2);
  });

  it("leaves an attack's own pose alone once it winds up", () => {
    const cue = { phase: 3, windKind: "halo-crush", windup: 1 },
      today = prismellPose({ ...STILL, ...cue }),
      { pose } = frame(cue);
    expect(pose.mouth).toBe(today.mouth);
    for (const part of ["sy", "srot"] as const)
      expect(pose[part]).toBeCloseTo(today[part]);
    // Mirrored, its feelers still open just as wide.
    expect(pose.antR - pose.antL).toBeCloseTo(today.antR - today.antL);
  });
});
