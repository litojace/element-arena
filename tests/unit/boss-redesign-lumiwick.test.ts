import { afterEach, describe, expect, it } from "vitest";
import {
  GROUND_H,
  LUMI_SCALE,
  lumiwickPlacements,
  lumiwickPose,
  type LumiCue,
} from "../../apps/client/src/boss-lumiwick";
import {
  bossRedesignOf,
  useBossRedesign,
} from "../../apps/client/src/boss-redesign/registry";
import { LUMIWICK_A } from "../../apps/client/src/boss-redesign/lumiwick/design-a";
import {
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/lumiwick-moves";
import {
  CHAPTERS,
  LOWER,
  LOWER_DOWN,
} from "../../apps/client/src/boss-redesign/lumiwick/temper";

const STILL: LumiCue = { ...AT_REST, clock: 1 };
/** Lumiwick as the redesign places it at a moment, its temper settled. */
function frame(asked: Partial<LumiCue> & { gilded?: boolean }, facing = 2) {
  const cue: LumiCue = { ...STILL, lavish: true, ...asked },
    pose = lumiwickPose(cue);
  LUMIWICK_A.build.temper?.settle(pose, cue);
  return {
    pose,
    ...lumiwickPlacements(pose, facing, undefined, LUMIWICK_A.build),
  };
}
/** How far today's crown curls over in front of it (`CURL_TIP`), in px. */
const CURL = 13 * LUMI_SCALE;
/**
 * How far each anchor may move (px). The new crown stands straight, so its tip
 * is over the middle, where today's leans out by the curl.
 */
const ANCHORS = { head: 3, hem: 3, heart: 3, crest: CURL + 1 };
const pieces = ({ placements }: ReturnType<typeof frame>) =>
  placements.map((p) => p.piece);

describe("Lumiwick's redesign", () => {
  afterEach(() => useBossRedesign("emberwing", null));

  it("is what the game draws Lumiwick in", () => {
    expect(bossRedesignOf("emberwing")).toBe(LUMIWICK_A);
  });

  it("paints every piece it moves with", () => {
    const painted = new Set(LUMIWICK_A.pieces().map((p) => p.name)),
      missing = new Set<string>();
    for (const [name, move] of Object.entries(MOVES))
      for (const phase of [1, 2, 3])
        for (let facing = 0; facing < 8; facing++)
          for (const gilded of [false, true])
            for (let t = 0; t < move.seconds; t += 0.17)
              for (const piece of pieces(
                frame({ ...move.cue(t), clock: t, phase, gilded }, facing),
              ))
                if (!painted.has(piece)) missing.add(`${name}: ${piece}`);
    expect([...missing]).toEqual([]);
  });

  it("keeps its head, crest, hem and heart where they are today, only hovering lower", () => {
    for (const flight of [0, 1])
      for (let facing = 0; facing < 8; facing++) {
        const today = lumiwickPlacements(
            lumiwickPose({ ...STILL, flight }),
            facing,
          ),
          now = frame({ flight }, facing),
          lower = (flight ? LOWER : LOWER_DOWN) * LUMI_SCALE;
        for (const at of ["head", "hem", "heart", "crest"] as const)
          expect(
            Math.hypot(
              now[at].x - today[at].x,
              now[at].y - lower - today[at].y,
            ),
            `${at}, facing ${facing}, flight ${flight}`,
          ).toBeLessThan(ANCHORS[at]);
        expect(now.eyes.length, `eyes, facing ${facing}`).toBe(
          today.eyes.length,
        );
      }
  });

  // 24 Dec 2026: each hit threw it 24 px up for a moment.
  it("flinches where it hovers when it is hit, in every chapter", () => {
    const at = (cue: Parameters<typeof frame>[0]) => frame(cue).pose;
    for (const phase of [1, 2, 3])
      for (const flight of [0, 0.5, 1]) {
        const calm = at({ phase, flight });
        for (const hurt of [0.1, 0.4, 1]) {
          const hit = at({ phase, flight, hurt });
          expect(hit.h, `chapter ${phase}, hit ${hurt}`).toBeCloseTo(calm.h, 6);
          expect(hit.aloft).toBeCloseTo(calm.aloft!, 6);
        }
      }
  });

  it("hovers clearly lower before it has flown up", () => {
    const [down, up] = [0, 1].map((flight) => frame({ flight }).pose.h);
    expect((up - down) * LUMI_SCALE).toBeGreaterThan(30);
    // clear of the floor it lands on when the braziers bring it down
    expect(down).toBeGreaterThan(GROUND_H + 6);
  });

  it("spreads its fire as it angers, never up into the hint line", () => {
    const [calm, ...angry] = CHAPTERS;
    for (const { mood, tall, wide } of angry) {
      expect(tall, mood).toBeLessThan(calm.tall);
      expect(wide, mood).toBeGreaterThan(calm.wide);
    }
  });

  it("keeps its fire low in the air, in its merry chapter too", () => {
    const flameAt = (cue: Partial<LumiCue>) =>
        frame(cue).placements.find((p) => p.key === "flame")!,
      low = flameAt({ phase: 1, flight: 0 }),
      high = flameAt({ phase: 1, flight: 1 });
    expect(high.sy).toBeLessThan(low.sy * 0.65);
    expect(high.sx).toBeGreaterThan(low.sx);
    for (const phase of [1, 2, 3])
      expect(
        lumiwickPose({ ...STILL, phase, flight: 1 }).h -
          frame({ phase, flight: 1 }).pose.h,
        `phase ${phase}`,
      ).toBeCloseTo(LOWER);
  });

  it("singes, then burns through, each chapter in its own paper", () => {
    const [calm, annoyed, furious] = [1, 2, 3].map((phase) =>
      pieces(frame({ phase })).join(" "),
    );
    expect(calm).toMatch(/body_\d_calm/);
    expect(annoyed).toMatch(/body_\d_singed/);
    expect(annoyed).toMatch(/eyes_\d_annoyed.*mouth_\d_pout/);
    expect(furious).toMatch(/body_\d_burning/);
    expect(furious).toMatch(/eyes_\d_furious.*mouth_\d_snarl/);
    expect(calm + annoyed).not.toContain("ember");
    expect(furious).toContain("ember");
    for (const still of [{ reduced: true }, { lavish: false }])
      expect(pieces(frame({ phase: 3, ...still }))).not.toContain("ember");
  });

  it("wears its gold in every chapter and view, and only when it is gilded", () => {
    for (const phase of [1, 2, 3])
      for (let facing = 0; facing < 8; facing++) {
        const gilded = pieces(frame({ phase, gilded: true }, facing));
        expect(gilded).toContain("tassel_gilt");
        expect(gilded.some((p) => /^gilt_\d$/.test(p))).toBe(true);
        const plain = pieces(frame({ phase }, facing));
        expect(plain.filter((p) => p.includes("gilt"))).toEqual([]);
      }
  });

  it("leaves an attack's own pose alone once it winds up", () => {
    const cue = { phase: 3, windKind: "ember-rain", windup: 1 },
      today = lumiwickPose({ ...STILL, ...cue }),
      { pose } = frame(cue);
    for (const part of ["sx", "sy", "pitch", "liftL", "liftR", "h"] as const)
      expect(pose[part], part).toBeCloseTo(today[part]);
  });
});
