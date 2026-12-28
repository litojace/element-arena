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
import { LUMIWICK_HAIRDO } from "../../apps/client/src/boss-redesign/lumiwick-hairdo/design";
import {
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/lumiwick-moves";
import page from "../../apps/client/src/boss-redesign/painted/lumiwick-hairdo.json";
import {
  HAIRDOS,
  LOWER,
  LOWER_DOWN,
} from "../../apps/client/src/boss-redesign/lumiwick-hairdo/temper";

const STILL: LumiCue = { ...AT_REST, clock: 1 };
/** Lumiwick as its design places it at a moment, its temper settled. */
function frame(asked: Partial<LumiCue> & { gilded?: boolean }, facing = 2) {
  const cue: LumiCue = { ...STILL, lavish: true, ...asked },
    pose = lumiwickPose(cue);
  LUMIWICK_HAIRDO.build.temper?.settle(pose, cue);
  return {
    pose,
    ...lumiwickPlacements(pose, facing, undefined, LUMIWICK_HAIRDO.build),
  };
}
/**
 * How high its hair may reach over the floor (pixels). Ember Rain lifts it the
 * highest, for a moment; where it combs all raid long, 844 × 390 has the least
 * room: a lick at 232 touched the raid's words there.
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
/** How far today's crown curls over in front of it (`CURL_TIP`), in px. */
const CURL = 13 * LUMI_SCALE;
/**
 * How far each anchor may move (px). Its hair stands straight up from the
 * middle, where version 1's crown leans out by the curl.
 */
const ANCHORS = { head: 3, hem: 3, heart: 3, crest: CURL + 1 };
const pieces = ({ placements }: ReturnType<typeof frame>) =>
  placements.map((p) => p.piece);

describe("Lumiwick and its fire hairdo", () => {
  afterEach(() => useBossRedesign("emberwing", null));

  it("is what the game draws Lumiwick in", () => {
    expect(bossRedesignOf("emberwing")).toBe(LUMIWICK_HAIRDO);
  });

  it("paints every piece it moves with", () => {
    const painted = new Set(LUMIWICK_HAIRDO.pieces().map((p) => p.name)),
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
        // From the side it shows both of its eyes, where version 1 showed one.
        expect(now.eyes.length, `eyes, facing ${facing}`).toBe(
          today.eyes.length ? 2 : 0,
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

  it("wears its hair wider and wilder as it angers, never higher", () => {
    const [calm, ...angry] = HAIRDOS;
    let before = calm;
    for (const hair of angry) {
      expect(hair.tall).toBeLessThan(before.tall);
      expect(hair.wide).toBeGreaterThan(before.wide);
      expect(hair.loose).toBeGreaterThan(before.loose);
      before = hair;
    }
  });

  // 27 Dec 2026: its roar threw its hair over "Updraft, braziers ready in 2s".
  it("keeps its hair under the raid's words, whatever it does in the air", () => {
    for (const [name, move] of Object.entries(MOVES))
      for (const phase of [1, 2, 3])
        for (let t = 0; t < move.seconds; t += 0.1) {
          const { pose, placements } = frame({
              ...move.cue(t),
              clock: t,
              phase,
            }),
            hair = placements.filter((p) => /^(hair|lock)/.test(p.key));
          // A dive tips it over, head first.
          if (!hair.length || pose.dive > 0) continue;
          expect(
            Math.max(...hair.map(topOf)),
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

  it("burns through, each chapter with its own burns and face", () => {
    const [calm, annoyed, furious] = [1, 2, 3].map((phase) =>
      pieces(frame({ phase })).join(" "),
    );
    expect(calm).not.toContain("burns");
    expect(annoyed).toMatch(/burns_\d_2/);
    expect(annoyed).toMatch(/eyes_\d_annoyed.*mouth_\d_pout/);
    expect(furious).toMatch(/burns_\d_3/);
    expect(furious).toMatch(/eyes_\d_furious.*mouth_\d_snarl/);
    expect(calm + annoyed).not.toContain("ember");
    expect(furious).toContain("ember");
    for (const still of [{ reduced: true }, { lavish: false }])
      expect(pieces(frame({ phase: 3, ...still }))).not.toContain("ember");
  });

  it("keeps its hair, comb and face on Low and under Reduce motion", () => {
    for (const phase of [1, 2, 3])
      for (const still of [{ reduced: true }, { lavish: false }]) {
        const shown = pieces(frame({ phase, ...still })).join(" ");
        for (const part of ["hair_", "arm_comb_comb", "eyes_", "mouth_"])
          expect(shown, `chapter ${phase}`).toContain(part);
      }
  });

  it("holds its hair still under Reduce motion, however late it is", () => {
    const at = (clock: number) =>
      frame({ clock, reduced: true })
        .placements.filter((p) => /^hair|^arm_/.test(p.piece))
        .map(({ piece, x, y, sx, sy }) => ({ piece, x, y, sx, sy }));
    expect(at(3.7)).toEqual(at(1));
  });

  it("loses its hair when it is beaten, down to the last strand", () => {
    const hairIn = (deadAge: number) =>
      frame({ dead: true, deadAge }).placements.filter(
        (p) => /^(hair|last|loose)/.test(p.piece) && p.alpha > 0.05,
      );
    expect(hairIn(0.1).length).toBeGreaterThan(0);
    expect(hairIn(9)).toEqual([]);
  });

  it("has its fire on its head, for its attacks to start from", () => {
    for (let facing = 0; facing < 8; facing++) {
      const { fire, head, hem } = frame({}, facing);
      expect(fire!.y).toBeLessThan(head.y);
      expect(head.y).toBeLessThan(hem.y);
    }
  });

  it("wears its gold in every chapter and view, and only when it is gilded", () => {
    for (const phase of [1, 2, 3])
      for (let facing = 0; facing < 8; facing++) {
        const gilded = pieces(frame({ phase, gilded: true }, facing));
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
