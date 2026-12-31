import { FALLING_TAIL } from "../../apps/client/src/boss-redesign/inkpurr-pot/drop";
import { curve } from "../../apps/client/src/boss-redesign/solids/field";
import { describe, expect, it } from "vitest";
import {
  INK_SCALE,
  inkPlacements,
  besideHim,
  inkPose,
  type InkCue,
  type InkPose,
} from "../../apps/client/src/boss-inkpurr";
import {
  potBuild,
  shoulderAt,
} from "../../apps/client/src/boss-redesign/inkpurr-pot/build";
import {
  SIZE,
  seated,
} from "../../apps/client/src/boss-redesign/inkpurr-pot/seat";
import { VIEWS } from "../../apps/client/src/boss-redesign/kit/view";
import { tuckOf } from "../../apps/client/src/boss-redesign/inkpurr-pot/temper";
import {
  BODY,
  tailIn,
  armLength,
  pawAt,
  POSES,
} from "../../apps/client/src/boss-redesign/inkpurr-pot/solids";
import { MOON } from "../../apps/client/src/boss-redesign/inkpurr-pot/tail";
import { shadowSide } from "../../apps/client/src/boss-redesign/inkpurr/shadow-side";
import { vesselIn } from "../../apps/client/src/boss-redesign/inkpurr-pot/vessel";
import page from "../../apps/client/src/boss-redesign/painted/inkpurr-pot.json";

/** At rest, and whatever a test changes. */
const cueOf = (own: Partial<InkCue> = {}): InkCue => ({
  clock: 2,
  phase: 1,
  reduced: false,
  windup: 0,
  castAge: 99,
  exposed: false,
  stagger: false,
  dead: false,
  deadAge: 0,
  roarAge: 99,
  flicker: false,
  hurt: 0,
  ...own,
});
function shown(own: Partial<InkCue> = {}, facing = 0, pose = {}) {
  const cue = cueOf(own),
    P = inkPose(cue) as InkPose;
  potBuild.temper!.settle(P, cue);
  Object.assign(P, pose);
  return inkPlacements(
    P,
    { facing, phase: cue.phase, clock: cue.clock, gemGlow: 1 },
    potBuild,
  );
}
const STEP = 1 / 60;
const WINDS = ["lunge", "hands", "snuff", "curse", "split", "pulse"];
const pieces = new Set(
  Object.keys(page.frames).map((name) => name.replace(/~\d+$/, "")),
);

describe("the cat in the ink pot", () => {
  it("has every piece it asks for, from every side and in every state", () => {
    const states: Partial<InkCue>[] = [
      {},
      { exposed: true },
      { stagger: true },
      ...WINDS.flatMap((kind) => [
        { windKind: kind, windup: 0.8 },
        { castKind: kind, castAge: 0.2 },
      ]),
      ...[0.4, 0.9, 1.4, 2.5].map((deadAge) => ({ dead: true, deadAge })),
    ];
    for (const phase of [1, 2, 3])
      for (const facing of [0, 1, 2, 3, 4, 5, 6, 7])
        for (const state of states)
          for (const p of shown({ ...state, phase }, facing).placements) {
            expect(pieces, `${p.piece} facing ${facing}`).toContain(p.piece);
            expect(
              [p.x, p.y, p.rot, p.sx, p.sy].every(Number.isFinite),
              `${p.piece} facing ${facing}`,
            ).toBe(true);
          }
  });

  it("never squashes its pot: only the cat rises, crouches and wobbles", () => {
    const potOf = (pose: object) => {
      const { x, y, rot, sx, sy } = shown({}, 0, {
        brot: 0,
        lean: 0,
        pitch: 0,
        ...pose,
      }).placements.find((p) => p.piece === "pot_0_1")!;
      return { x, y, rot, sx, sy };
    };
    const rest = potOf({});
    for (const pose of [{ h: 124, sy: 1.2 }, { sy: 0.7, sx: 1.2 }, { tuck: 1 }])
      expect(potOf(pose)).toEqual(rest);
  });

  it("leaves by the pot's mouth: the tail never runs through the porcelain", () => {
    const pot = vesselIn(1);
    for (let view = 0; view < 5; view++)
      for (const { x, y, z, r } of tailIn(view).stream)
        if (BODY(x, y, z) > 0)
          expect(pot(x, y, z), `view ${view} at ${x}, ${y}`).toBeGreaterThan(
            r * 0.8,
          );
  });

  it("lets its drops fall: each has ink straight above it and clear air round it", () => {
    // Nearer than this, two outlines run together.
    const CLEAR = 9;
    type Round = { x: number; y: number; r: number };
    const air = (a: Round[], b: Round[]) =>
      Math.min(
        ...a.flatMap((p) =>
          b.map((q) => Math.hypot(p.x - q.x, p.y - q.y) - p.r - q.r),
        ),
      );
    for (let view = 0; view < 5; view++) {
      const V = VIEWS[view],
        { stream, moon, falling } = tailIn(view),
        tail = curve(stream, 24).map((p) => ({ ...V.at(p), r: p.r })),
        crescent = { ...V.at(moon), r: MOON.r },
        // A drop is its round and its tip.
        drops = falling.map(({ at, r }) => {
          const { x, y } = V.at(at);
          return [
            { x, y, r },
            { x, y: y - r * (1 + FALLING_TAIL), r: 0 },
          ];
        });
      drops.forEach((drop, i) => {
        const [round] = drop,
          over = [...tail, crescent].filter(
            (p) => p.y < round.y && Math.abs(p.x - round.x) < p.r,
          );
        expect(over, `view ${view}: nothing to fall from`).not.toEqual([]);
        for (const [near, what] of [
          [tail, "the tail"],
          ...drops.slice(i + 1).map((d) => [d, "a drop"] as const),
        ] as const)
          expect(
            air(drop, near),
            `view ${view}, drop ${i}: too near ${what}`,
          ).toBeGreaterThan(CLEAR);
      });
    }
  });

  it("wears its lid between its ears, and shuts its pot with it", () => {
    for (let facing = 0; facing < 5; facing++) {
      const lidOf = (tuck: number) => {
        const { placements, head } = shown({}, facing, { tuck });
        return {
          lid: placements.find((p) => p.key === "lid")!,
          pot: placements.find((p) => p.key === "pot")!,
          head,
        };
      };
      const worn = lidOf(0),
        shut = lidOf(1);
      expect(worn.lid.y).toBeLessThan(worn.head.y);
      expect(shut.lid.y).toBeGreaterThan(worn.lid.y + 40);
      expect(shut.lid.z).toBeGreaterThan(shut.pot.z);
    }
  });

  it("sends his curse off the moon on his tail, from every side", () => {
    for (let facing = 0; facing < 8; facing++) {
      const { gem, moon } = shown({}, facing);
      expect(gem).toEqual(moon);
    }
  });

  it("ducks and pops up alike on him and every copy", () => {
    for (const own of [
      { windKind: "split", windup: 0.9 },
      { castKind: "split", castAge: 0.2 },
    ]) {
      expect(tuckOf(cueOf(own))).toBeGreaterThan(0.3);
      expect(tuckOf(cueOf({ ...own, flicker: true }))).toBe(tuckOf(cueOf(own)));
    }
    expect(tuckOf(cueOf({ castKind: "split", castAge: 0.6 }))).toBe(0);
  });

  it("pours itself in and out without a jump", () => {
    const steps = (of: (n: number) => Partial<InkCue>, many: number) => {
      for (let n = 1; n < many; n++)
        expect(
          Math.abs(tuckOf(cueOf(of(n))) - tuckOf(cueOf(of(n - 1)))),
        ).toBeLessThan(0.08);
    };
    steps((n) => ({ windKind: "split", windup: (n * STEP) / 1.2 }), 72);
    steps((n) => ({ castKind: "split", castAge: n * STEP }), 60);
    steps((n) => ({ dead: true, deadAge: n * STEP }), 200);
  });

  it("goes in solid and in order: its paws first, then behind the pot's front", () => {
    const SOLID = /^(body|pot|potFront|pawL|pawR|tail|ear\w*|eyes|mouth)$/;
    for (const facing of [0, 1, 2, 3, 4, 5, 6, 7])
      for (let tuck = 0; tuck <= 0.8; tuck += 0.02) {
        const { placements } = shown({}, facing, { tuck }),
          at = `facing ${facing}, ${tuck.toFixed(2)} of the way in`,
          front = placements.find((p) => p.key === "potFront");
        for (const p of placements)
          if (SOLID.test(p.key))
            expect([0, 1], `${p.key}, ${at}`).toContain(p.alpha);
        for (const paw of placements.filter((p) => /^paw[LR]$/.test(p.key)))
          if (front?.alpha)
            expect(paw.z, `${paw.key}, ${at}`).toBeLessThan(front.z);
      }
  });
  it("leaves the pot, its lid and the moon for a second before they fade", () => {
    for (let deadAge = 2.2; deadAge < 2.6; deadAge += 0.1)
      for (const key of ["pot", "lid", "melt"])
        expect(
          shown({ dead: true, deadAge }).placements.find((p) => p.key === key)
            ?.alpha,
          `${key} at ${deadAge}`,
        ).toBeGreaterThan(0.95);
  });

  it("keeps its place under Reduce motion: no hop, no ducking", () => {
    const P = inkPose(cueOf({ reduced: true })) as InkPose;
    potBuild.temper!.settle(P, cueOf({ reduced: true, pace: 1 }));
    expect([P.hop, P.tuck]).toEqual([0, 0]);
  });

  it("shoves its lid higher and more crooked with every chapter", () => {
    const lids = [1, 2, 3].map((phase) => {
      const P = inkPose(cueOf({ phase, reduced: true, roarAge: 9 })) as InkPose;
      potBuild.temper!.settle(P, cueOf({ phase, reduced: true, roarAge: 9 }));
      return P.lid!;
    });
    expect(lids[1].y).toBeLessThan(lids[0].y);
    expect(lids[2].y).toBeLessThan(lids[1].y - 8);
    expect(lids[2].turn).toBeGreaterThan(lids[1].turn);
  });

  describe("its shadow's tail", () => {
    const shadows = (facing: number, falls: number, mirrored?: number) => {
      const cue = cueOf(),
        P = inkPose(cue) as InkPose;
      potBuild.temper!.settle(P, cue);
      const shadow = {
        dx: Math.cos(falls),
        dy: Math.sin(falls),
        alpha: 0.6,
        mirrored,
      };
      return inkPlacements(
        P,
        { facing, phase: 1, clock: 2, gemGlow: 1, shadow },
        potBuild,
      ).placements.filter((p) => p.piece === "castShadow");
    };
    /** Which side of the screen the shape's own left, where its tail is painted, lands on. */
    const tailX = ({ rot, sy }: { rot: number; sy: number }) =>
      Math.sin(rot) * Math.sign(sy);

    it("lies on the tail's own side, toward us and away from us", () => {
      for (const falls of [Math.PI / 2, -Math.PI / 2])
        for (let facing = 0; facing < 8; facing++) {
          const cast = shadows(facing, falls);
          expect(cast, `facing ${facing}`).toHaveLength(1);
          // His tail is out to our left, and to our right once he is mirrored.
          expect(
            Math.sign(tailX(cast[0])),
            `facing ${facing}, falls ${falls}`,
          ).toBe(facing > 4 ? 1 : -1);
        }
    });

    it("fades to its other side, and settles there however he stands", () => {
      const side = shadowSide();
      // His first shadow is on its side at once.
      expect(side.step(-0.5, STEP)).toBe(0);
      const crossing = Array.from({ length: 30 }, () => side.step(0.5, STEP));
      let last = 0;
      for (const share of crossing) {
        expect(share - last).toBeLessThan(0.1);
        last = share;
      }
      expect(crossing[4]).toBeLessThan(0.5);
      expect(last).toBe(1);
      // Swaying right where it changes sides, he keeps the one he had.
      for (const aside of [0.03, -0.03, 0.05, -0.05])
        expect(side.step(aside, STEP)).toBe(1);
      side.none();
      expect(side.step(-0.03, STEP)).toBe(0);
    });

    it("is as dark while it fades across, and one picture otherwise", () => {
      const of = (mirrored?: number) => shadows(0, Math.PI / 2, mirrored);
      expect(of()).toHaveLength(1);
      expect(of(1)).toEqual(of());
      const both = of(0.3);
      expect(both).toHaveLength(2);
      expect(both[0].alpha + both[1].alpha).toBeCloseTo(0.6);
      expect(both[1].alpha).toBeCloseTo(0.18);
    });
  });

  it("casts its shadow clear of itself from every side, without a jump", () => {
    const all = Math.PI * 2,
      step = 0.002;
    for (let a = -Math.PI; a < Math.PI; a += step) {
      const now = besideHim(a),
        off = Math.abs(now + Math.PI / 2);
      const turned = Math.abs(besideHim(a + step) - now) % all;
      expect(turned, `at ${a}`).toBeLessThan(0.05);
      // Swinging across, or well to a side.
      if (Math.abs(a + Math.PI / 2 + 0.08) > 0.081)
        expect(off, `at ${a}`).toBeGreaterThan(0.65);
    }
    // Straight over a lantern is not where it is hidden.
    expect(Math.abs(besideHim(-Math.PI / 2) + Math.PI / 2)).toBeGreaterThan(
      0.6,
    );
  });

  it("on Low leaves its boiling ink off while its copies are out, him and copies alike", () => {
    const keys = (o: { crowd: boolean; light: boolean; cheap: boolean }) => {
      const P = inkPose(cueOf({ phase: 3 }));
      potBuild.temper!.settle(P, cueOf({ phase: 3 }));
      return inkPlacements(
        P,
        { facing: 0, phase: 3, clock: 2, ...o },
        potBuild,
      ).placements.map((p) => p.key);
    };
    const boils = (list: string[]) => list.some((key) => /^boil/.test(key)),
      him = keys({ crowd: true, light: true, cheap: false });
    expect(boils(him)).toBe(false);
    expect(keys({ crowd: true, light: true, cheap: true })).toEqual(him);
    // Alone, or on High, his anger shows whole.
    expect(boils(keys({ crowd: false, light: true, cheap: false }))).toBe(true);
    expect(boils(keys({ crowd: true, light: false, cheap: false }))).toBe(true);
  });

  it("keeps its arms one length: folded short, never longer", () => {
    const along = POSES.map((pose) => armLength(pose));
    const reach = armLength("up");
    for (const [i, long] of along.entries())
      expect(long, POSES[i]).toBeLessThan(reach * 1.1);
  });

  it("ends an arm in its paw: no stump of the ink that runs down the pot past it", () => {
    const { frames, splits } = page as {
      frames: Record<string, { ox: number; w: number; q: number }>;
      splits: Record<string, string[]>;
    };
    const paw = seated(VIEWS[0], pawAt("wrap", "L")),
      joint = shoulderAt(0, "L"),
      arm = "arm_0_L_wrap_0",
      reach = Math.max(
        ...[arm, ...(splits[arm] ?? [])].map((cell) => frames[cell].ox),
      );
    // The mitt is 19 round, and its outline and a page pixel go past it (the stump: 11 past).
    expect(reach - (joint.x - paw.x)).toBeLessThan(19 * SIZE + 5);
  });
});
