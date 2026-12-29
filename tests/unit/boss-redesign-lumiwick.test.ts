import { afterEach, describe, expect, it } from "vitest";
import {
  GROUND_H,
  LUMI_SCALE,
  lumiwickPlacements,
  lumiwickPose,
  type LumiCue,
  type Placement,
} from "../../apps/client/src/boss-lumiwick";
import {
  bossRedesignOf,
  useBossRedesign,
} from "../../apps/client/src/boss-redesign/registry";
import { LUMIWICK_BALLOON } from "../../apps/client/src/boss-redesign/lumiwick-balloon/design";
import {
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/lumiwick-moves";
import page from "../../apps/client/src/boss-redesign/painted/lumiwick-balloon.json";
import {
  LOWER,
  LOWER_DOWN,
  TEMPERS,
} from "../../apps/client/src/boss-redesign/lumiwick-balloon/temper";

const STILL: LumiCue = { ...AT_REST, clock: 1 };
/** Lumiwick as its design places it at a moment, its temper settled. */
function frame(asked: Partial<LumiCue> & { gilded?: boolean }, facing = 2) {
  const cue: LumiCue = { ...STILL, lavish: true, ...asked },
    pose = lumiwickPose(cue);
  LUMIWICK_BALLOON.build.temper?.settle(pose, cue);
  return {
    pose,
    ...lumiwickPlacements(pose, facing, undefined, LUMIWICK_BALLOON.build),
  };
}
/**
 * How high its cap and pennant may reach over the floor (pixels). It leaps the
 * highest for a moment; where it toasts all raid long, 844 × 390 has the least
 * room: what stood at 232 touched the raid's words there.
 */
const UNDER_THE_WORDS = { idle: 230, attacks: 280 };
/** How high a piece reaches over its own middle, as painted (units). */
const reach = (piece: string) =>
  Math.max(
    ...Object.entries(page.frames)
      .filter(([name]) => name.split("~")[0] === piece)
      .map(([, cell]) => cell.oy),
  );
/** The top of a piece over the floor (pixels). */
const topOf = ({ piece, y, sy, rot }: Placement) =>
  -y + reach(piece) * sy * Math.cos(rot);
/**
 * How far each anchor may move (px). It is taller than today's, whose crown
 * leans out in front: its cap stands straight, and higher.
 */
const ANCHORS = { head: 3, hem: 3, crest: 30 };
const pieces = ({ placements }: ReturnType<typeof frame>) =>
  placements.map((p) => p.piece);

describe("Lumiwick the balloon that toasts marshmallows", () => {
  afterEach(() => useBossRedesign("emberwing", null));

  it("is what the game draws Lumiwick in", () => {
    expect(bossRedesignOf("emberwing")).toBe(LUMIWICK_BALLOON);
  });

  it("paints every piece it moves with", () => {
    const painted = new Set(LUMIWICK_BALLOON.pieces().map((p) => p.name)),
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

  it("keeps its head, crest and hem where they are today, only hovering lower", () => {
    for (const flight of [0, 1])
      for (let facing = 0; facing < 8; facing++) {
        const today = lumiwickPlacements(
            lumiwickPose({ ...STILL, flight }),
            facing,
          ),
          now = frame({ flight }, facing),
          lower = (flight ? LOWER : LOWER_DOWN) * LUMI_SCALE;
        for (const at of ["head", "hem", "crest"] as const)
          expect(
            Math.hypot(
              now[at].x - today[at].x,
              now[at].y - lower - today[at].y,
            ),
            `${at}, facing ${facing}, flight ${flight}`,
          ).toBeLessThan(ANCHORS[at]);
        // One in profile, two in front, none from behind.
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
    // Its bowl nearly on the floor, or clear of it: it has no room for more.
    expect((up - down) * LUMI_SCALE).toBeGreaterThan(19);
    // clear of the floor it lands on when the braziers bring it down
    expect(down).toBeGreaterThan(GROUND_H + 5);
  });

  it("burns wider and wilder as it angers", () => {
    const [calm, ...angry] = TEMPERS;
    let before = calm;
    for (const fire of angry) {
      expect(fire.wide).toBeGreaterThan(before.wide);
      expect(fire.leaps).toBeGreaterThan(before.leaps);
      before = fire;
    }
  });

  it("holds its heart open under its paper once it is brought down", () => {
    for (let facing = 0; facing < 8; facing++) {
      const { heart, head } = frame({ exposed: true, flight: 0 }, facing);
      expect(Math.abs(heart.x - head.x)).toBeLessThan(8);
      expect(heart.y).toBeGreaterThan(head.y);
      expect(heart.y, "over the floor").toBeLessThan(0);
    }
  });

  // 27 Dec 2026: a roar threw what it wears over "Updraft, braziers ready in 2s".
  it("keeps its pennant under the raid's words, whatever it does in the air", () => {
    for (const [name, move] of Object.entries(MOVES))
      for (const phase of [1, 2, 3])
        for (let t = 0; t < move.seconds; t += 0.1) {
          const { pose, placements } = frame({
              ...move.cue(t),
              clock: t,
              phase,
            }),
            top = placements.filter((p) => /^(cap|pennant)/.test(p.piece));
          // A dive tips it over, head first.
          if (!top.length || pose.dive > 0) continue;
          expect(
            Math.max(...top.map(topOf)),
            `${name}, chapter ${phase}, ${t.toFixed(1)} s`,
          ).toBeLessThan(UNDER_THE_WORDS[name === "idle" ? "idle" : "attacks"]);
        }
  });

  // 28 Dec 2026: each blink put its calm brows on for a moment.
  it("keeps its temper while it blinks, and only then", () => {
    const eyes = (phase: number, clock: number) =>
        pieces(frame({ phase, clock }))
          .find((p) => p.startsWith("eyes_"))!
          .replace(/^eyes_\d_/, ""),
      blink = 3.25;
    expect(eyes(1, blink)).toBe("closed");
    expect(eyes(2, blink)).toBe("annoyedBlink");
    expect(eyes(3, blink)).toBe("furiousBlink");
    expect(eyes(3, blink - 0.2)).toBe("furious");
  });

  it("scorches, each chapter with its own burns, marshmallow and face", () => {
    const [calm, annoyed, furious] = [1, 2, 3].map((phase) =>
      pieces(frame({ phase })).join(" "),
    );
    expect(calm).not.toContain("burns");
    expect(calm).toContain("mallow_golden");
    expect(annoyed).toMatch(/burns_\d_2/);
    expect(annoyed).toContain("mallow_singed");
    expect(annoyed).toMatch(/eyes_\d_annoyed.*mouth_\d_pout/);
    expect(furious).toMatch(/burns_\d_3/);
    expect(furious).toMatch(/mallow_black.*ablaze|ablaze.*mallow_black/);
    expect(furious).toMatch(/eyes_\d_furious.*mouth_\d_snarl/);
    expect(calm + annoyed).not.toContain("ember");
    expect(furious).toContain("ember");
    for (const still of [{ reduced: true }, { lavish: false }])
      expect(pieces(frame({ phase: 3, ...still }))).not.toContain("ember");
  });

  it("keeps its fire, marshmallow and face on Low and under Reduce motion", () => {
    for (const phase of [1, 2, 3])
      for (const still of [{ reduced: true }, { lavish: false }]) {
        const shown = pieces(frame({ phase, ...still })).join(" ");
        for (const part of ["fire_", "mallow_", "hold_", "eyes_", "mouth_"])
          expect(shown, `chapter ${phase}`).toContain(part);
      }
  });

  it("holds still under Reduce motion, however late it is", () => {
    const at = (clock: number) =>
      frame({ clock, reduced: true })
        .placements.filter((p) =>
          /^(fire|mallow|hold|trail|pennant)_/.test(p.piece),
        )
        .map(({ piece, x, y, sx, sy }) => ({ piece, x, y, sx, sy }));
    expect(at(3.7)).toEqual(at(1));
  });

  it("lies down when it is beaten, its fire out", () => {
    const shown = (deadAge: number) =>
      frame({ dead: true, deadAge }).placements.filter((p) => p.alpha > 0.05);
    expect(shown(0.1).some((p) => p.piece.startsWith("fire_"))).toBe(true);
    const down = shown(9).map((p) => p.piece);
    expect(down).toContain("crumple");
    expect(down.filter((p) => /^(fire|cloth|mallow)_/.test(p))).toEqual([]);
  });

  it("has its fire under its paper, for its attacks to start from", () => {
    for (let facing = 0; facing < 8; facing++) {
      const { fire, head, hem } = frame({}, facing);
      expect(head.y).toBeLessThan(hem.y);
      // In the bowl: under its face, over the bowl's foot.
      expect(fire!.y).toBeGreaterThan(head.y + 30);
      expect(fire!.y).toBeLessThan(hem.y);
    }
  });

  // 28 Dec 2026: a new chapter fills it with heat.
  it("swells with its burner in a new chapter, and only glows when reduced", () => {
    const at = (roarAge: number, reduced = false) =>
      frame({ phase: 2, roarAge, reduced }).pose;
    expect(at(0.5).fl).toBeGreaterThan(at(3).fl * 1.5);
    expect(at(0.5).flare).toBeGreaterThan(0.9);
    expect(at(0.5, true).flare).toBeGreaterThan(0.9);
    // Its paper keeps its size; only the light comes and goes.
    expect(at(0.5).sx).toBeGreaterThan(at(0.5, true).sx * 1.08);
  });

  it("wears its gold in every chapter and view, and only when it is gilded", () => {
    for (const phase of [1, 2, 3])
      for (let facing = 0; facing < 8; facing++) {
        const gilded = pieces(frame({ phase, gilded: true }, facing));
        expect(gilded.some((p) => /^gilt_\d_full$/.test(p))).toBe(true);
        const plain = pieces(frame({ phase }, facing));
        expect(plain.filter((p) => p.includes("gilt"))).toEqual([]);
      }
  });

  it("leaves an attack's own pose alone once it winds up", () => {
    const cue = { phase: 3, windKind: "ember-rain", windup: 1 },
      today = lumiwickPose({ ...STILL, ...cue }),
      { pose } = frame(cue);
    for (const part of ["sx", "sy", "pitch", "liftL", "liftR"] as const)
      expect(pose[part], part).toBeCloseTo(today[part]);
    // It leaps less: its pennant would be over the raid's words.
    expect(pose.h).toBeLessThanOrEqual(today.h);
  });
});
