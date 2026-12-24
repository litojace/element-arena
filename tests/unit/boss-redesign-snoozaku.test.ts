import { afterEach, describe, expect, it } from "vitest";
import {
  snoozakuPlacements,
  snoozakuPose,
  type Phase,
  type SnoozakuCue,
} from "../../apps/client/src/boss-snoozaku";
import {
  bossRedesignOf,
  useBossRedesign,
} from "../../apps/client/src/boss-redesign/registry";
import { SNOOZAKU_A } from "../../apps/client/src/boss-redesign/snoozaku/design-a";
import { HIP } from "../../apps/client/src/boss-redesign/snoozaku/legs";
import {
  BODY,
  JOINTS,
  LIMB,
  TORSO,
  rooted,
  saddle,
} from "../../apps/client/src/boss-redesign/snoozaku/shape";
import { vec } from "../../apps/client/src/boss-redesign/kit/view";
import {
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/snoozaku-moves";

/** Half its width across the legs and the cheeks, and a cloud's own half. */
const CLEAR = 90;
const STILL = { ...AT_REST, stride: 0, speed: 0, time: 1 };
/** Snoozaku as the redesign places it at a moment, its temper settled. */
function frame(asked: Partial<SnoozakuCue> & { gilded?: boolean }, facing = 1) {
  const cue: SnoozakuCue = { ...STILL, lavish: true, ...asked },
    pose = snoozakuPose(cue);
  SNOOZAKU_A.build.temper?.settle(pose, cue);
  const layout = snoozakuPlacements(
    pose,
    facing,
    cue.phase as Phase,
    cue.time,
    cue.reduced,
    SNOOZAKU_A.build,
  );
  return { pose, ...layout };
}
const pieces = ({ images }: ReturnType<typeof frame>) =>
  images.map((p) => p.piece);
/** How big its hackles stand. */
const sizeOf = ({ images }: ReturnType<typeof frame>) =>
  images.find((p) => p.key === "bristle")?.sx ?? 0;

describe("Snoozaku's redesign", () => {
  afterEach(() => useBossRedesign("somnara", null));

  it("is what the game draws Snoozaku in", () => {
    expect(bossRedesignOf("somnara")).toBe(SNOOZAKU_A);
  });

  it("paints every piece it moves with", () => {
    const painted = new Set(SNOOZAKU_A.pieces().map((p) => p.name)),
      missing = new Set<string>();
    for (const [name, move] of Object.entries(MOVES))
      for (const phase of [1, 2, 3])
        for (let facing = 0; facing < 8; facing++)
          for (const gilded of [false, true])
            for (let t = 0; t < move.seconds; t += 0.17) {
              const speed = move.speed ?? 0,
                cue = { ...move.cue(t), time: t, phase, speed, stride: t * 6 },
                { images, glows } = frame({ ...cue, gilded }, facing);
              for (const { piece } of [...images, ...glows])
                if (!painted.has(piece)) missing.add(`${name}: ${piece}`);
            }
    expect([...missing]).toEqual([]);
  });

  it("opens its star-heart where it opens today", () => {
    for (let facing = 0; facing < 8; facing++) {
      const cue = { ...STILL, exposed: true },
        today = snoozakuPlacements(snoozakuPose(cue), facing, 1, 1).heart,
        now = frame({ exposed: true }, facing).heart;
      expect(Math.hypot(now.x - today.x, now.y - today.y)).toBeLessThan(1);
    }
  });
});

describe("a gilded Snoozaku", () => {
  it("wears its gold cap, pompom and claws in every view, and only then", () => {
    for (let facing = 0; facing < 8; facing++) {
      const gilded = pieces(frame({ gilded: true }, facing));
      for (const worn of [/^cap_\d_gilt$/, /^pom_gilt$/, /^leg_\d_\d_gilt$/])
        expect(
          gilded.some((p) => worn.test(p)),
          `${worn}`,
        ).toBe(true);
      expect(gilded.some((p) => /^(cap_\d|pom|leg_\d_\d)$/.test(p))).toBe(
        false,
      );
      expect(
        pieces(frame({}, facing)).filter((p) => p.includes("gilt")),
      ).toEqual([]);
    }
  });
});

describe("Snoozaku's anger", () => {
  it("wakes one eye, then both, and turns its clouds to storm", () => {
    const [calm, annoyed, furious] = [1, 2, 3].map((phase) => frame({ phase }));
    const storms = (of: string[]) =>
      of.filter((p) => p.startsWith("storm_")).length;
    expect(pieces(calm)).toContain("eyes_1_idle");
    expect(storms(pieces(calm))).toBe(0);
    expect(pieces(annoyed)).toEqual(
      expect.arrayContaining(["eyes_1_annoyed", "mouth_1_pout"]),
    );
    expect(storms(pieces(annoyed))).toBe(1);
    // Its hackles show in short tufts, then stand on end.
    expect(pieces(calm).join()).not.toContain("bristle_");
    expect(pieces(annoyed)).toContain("bristle_1_2");
    expect(pieces(furious)).toEqual(
      expect.arrayContaining([
        "eyes_1_furious",
        "mouth_1_snarl",
        "bristle_1_3",
      ]),
    );
    expect(storms(pieces(furious))).toBe(5);
    expect(furious.pose.ears).toBeGreaterThan(annoyed.pose.ears!);
  });

  it("gathers its storm at its sides, clear of its legs and its face", () => {
    for (let facing = 0; facing < 8; facing++)
      for (let time = 0; time < 6; time += 0.25) {
        const { images } = frame({ phase: 3, time }, facing),
          body = images.find((p) => p.key === "body")!;
        for (const { key, piece, x } of images)
          if (piece.startsWith("storm_"))
            expect(
              Math.abs(x - body.x),
              `${key}, facing ${facing}, ${time} s`,
            ).toBeGreaterThan(CLEAR);
      }
  });

  it("comes on as it yawns awake, without a jump", () => {
    const shown = (roarAge: number) =>
      frame({ phase: 2, roarAge }).images.find((p) => p.key === "tufts")
        ?.alpha ?? 0;
    expect(shown(0)).toBe(0);
    expect(shown(3)).toBeCloseTo(1);
    for (let t = 0; t < 1; t += 1 / 60)
      expect(Math.abs(shown(t + 1 / 60) - shown(t))).toBeLessThan(0.1);
    // Into the last chapter they are there already, and rise.
    const last = (roarAge: number) => frame({ phase: 3, roarAge });
    expect(pieces(last(0))).toContain("bristle_1_2");
    expect(sizeOf(last(0))).toBeLessThan(sizeOf(last(3)) * 0.95);
    expect(pieces(last(3))).not.toContain("bristle_1_2");
  });

  it("lets a spark in a cloud fade in and out", () => {
    const charge = SNOOZAKU_A.build.temper!.charge,
      at = (t: number) => charge(1, 3, t)?.alpha ?? 0;
    let lit = 0;
    for (let t = 0; t < 6; t += 1 / 60) {
      expect(Math.abs(at(t + 1 / 60) - at(t))).toBeLessThan(0.2);
      if (!at(t) && at(t + 1 / 60)) lit++;
    }
    expect(lit).toBeGreaterThan(0);
    expect(lit).toBeLessThan(6);
  });

  it("keeps the face and the stars, not the sparks, under Reduce motion and on Low", () => {
    for (const cue of [{ reduced: true }, { lavish: false }])
      for (let time = 0; time < 4; time += 0.2) {
        const now = pieces(frame({ phase: 3, time, ...cue }));
        expect(now).not.toContain("spark");
        expect(now).toContain("stars_1_3");
        if (time % 4.3 < 4.1) expect(now).toContain("eyes_1_furious");
      }
  });

  it("leaves an attack's own pose alone once it winds up", () => {
    const cue = { phase: 3, windKind: "lullaby", windup: 1 } as const,
      today = snoozakuPose({ ...STILL, ...cue }),
      { pose } = frame(cue);
    expect(pose.expr).toBe(today.expr);
    expect(pose.trunk).toBe(today.trunk);
    expect(pose.headUp).toBeCloseTo(today.headUp);
  });

  it("keeps its clouds clear of its face, and of its heart while that is out", () => {
    for (const phase of [1, 2, 3])
      for (let time = 0; time < 14; time += 0.1) {
        const calm = frame({ time, phase }, 0),
          open = frame({ time, phase, exposed: true }, 0);
        const over = ({ images }: ReturnType<typeof frame>) =>
          images
            .slice(images.findIndex((p) => p.key === "eyes"))
            .filter((p) => /^(wisp|storm)/.test(p.key) && p.alpha > 0.35);
        for (const cloud of over(calm))
          for (const eye of calm.eyes)
            expect(
              Math.hypot(cloud.x - eye.x, cloud.y - eye.y),
              `phase ${phase}, ${time.toFixed(1)} s`,
            ).toBeGreaterThan(38);
        for (const cloud of over(open))
          expect(
            Math.hypot(cloud.x - open.heart.x, cloud.y - open.heart.y),
            `phase ${phase}, ${time.toFixed(1)} s`,
          ).toBeGreaterThan(38);
      }
  });

  it("circles its dizzy stars above its eyes", () => {
    for (let time = 0; time < 3; time += 0.1) {
      const { images, eyes } = frame({ time, stagger: true }, 0),
        lowest = Math.max(
          ...images.filter((p) => /^star\d/.test(p.key)).map((p) => p.y),
        );
      expect(lowest).toBeLessThan(Math.min(...eyes.map((e) => e.y)) - 12);
    }
  });
});

describe("the trunk an attack draws in its place", () => {
  it("grows from its face: below its eyes, above its own trunk's tip", () => {
    for (let facing = 0; facing < 8; facing++) {
      const { images, trunk, tip, eyes } = frame({}, facing);
      if (!images.some((p) => p.key === "trunk")) continue;
      expect(eyes.length, `facing ${facing}`).toBeGreaterThan(0);
      for (const eye of eyes)
        expect(trunk.y, `facing ${facing}`).toBeGreaterThan(eye.y);
      expect(trunk.y, `facing ${facing}`).toBeLessThan(tip.y);
      expect(
        Math.hypot(trunk.x - tip.x, trunk.y - tip.y),
        `facing ${facing}`,
      ).toBeLessThan(60);
    }
  });
});

/** A leg's half-width at a height from its joint, 0 past its ends. */
const legWidth = (y: number) =>
  Math.max(
    ...LIMB.map(
      ({ at, size }) =>
        size.x * Math.sqrt(Math.max(0, 1 - ((y - at.y) / size.y) ** 2)),
    ),
  );
/** How high over its joint a leg starts to show, whole from there down. */
const ELBOW = -HIP.y - HIP.r;

describe("Snoozaku's legs", () => {
  it("are even columns, never wider at the top: that showed as a ball", () => {
    // Down to the foot, which rounds off under its nails.
    for (let y = 30; y > -28; y -= 2)
      expect(legWidth(y - 2), `${y - 2} below ${y}`).toBeGreaterThan(
        legWidth(y) - 0.5,
      );
  });

  it("have no edge of their own over the elbow, and are whole below it", () => {
    expect(ELBOW).toBeLessThan(0);
    // Its top corners are gone, so no line closes over the leg.
    for (const y of [25, 40, 60])
      expect(
        Math.hypot(legWidth(y), y + HIP.y),
        `its edge ${y} over the joint`,
      ).toBeLessThan(HIP.r * HIP.core);
  });

  it("each grow from a shoulder or a haunch that reaches past the elbow", () => {
    const roots = TORSO.slice(BODY.length);
    for (const joint of [JOINTS.FL, JOINTS.FR, JOINTS.BL, JOINTS.BR]) {
      expect(rooted(joint)).toBe(1);
      const root = roots.find(
        ({ at }) => at.x * joint.x > 0 && at.z * joint.z > 0,
      );
      expect(root!.at.y - root!.size.y).toBeLessThan(joint.y + ELBOW);
    }
  });
});

describe("Snoozaku's coat", () => {
  it("has no cream where a hind leg melts into it: it showed inside the leg", () => {
    const { x, y, z } = JOINTS.BL,
      gone = -HIP.y - HIP.r * HIP.core;
    for (let up = ELBOW; up <= gone; up += 4)
      for (const across of [-22, 0, 22])
        expect(
          saddle(vec(x, y + up, z + across)),
          `${up} over the joint, ${across} across`,
        ).toBeLessThan(0.1);
    // Its middle is still cream.
    expect(saddle(vec(x, y + 22, -22))).toBeGreaterThan(0.9);
  });
});
