import { afterEach, describe, expect, it } from "vitest";
import type {
  Phase,
  Placement,
  SnoozakuCue,
} from "../../apps/client/src/boss-snoozaku";
import {
  bossRedesignOf,
  useBossRedesign,
} from "../../apps/client/src/boss-redesign/registry";
import { SNOOZAKU_MOON } from "../../apps/client/src/boss-redesign/snoozaku-moon/design";
import {
  browWide,
  browLine,
  eyesIn,
  isOnMoon,
} from "../../apps/client/src/boss-redesign/snoozaku-moon/features";
import {
  EYES,
  type EyeSet,
  MOUTHS,
} from "../../apps/client/src/boss-redesign/snoozaku-moon/moods";
import type { MouthShape } from "../../apps/client/src/boss-redesign/kit/mouth";
import page from "../../apps/client/src/boss-redesign/painted/snoozaku-moon.json";
import { DREAMS } from "../../apps/client/src/boss-redesign/snoozaku-moon/dreams";
import {
  AT_REST,
  MOVES,
} from "../../scripts/boss-redesign/page/snoozaku-moves";

/*
 * Snoozaku as the moon that dozed off on duty (docs/bosses-own-design/
 * snoozaku.md): one body from every side, a small life of its own, and never a
 * piece missing.
 */
const STILL: SnoozakuCue = { ...AT_REST, stride: 0, speed: 0, time: 1 };
const FACINGS = [0, 1, 2, 3, 4, 5, 6, 7];
const PHASES: Phase[] = [1, 2, 3];
/** The most images its body may be placed in. */
const MOST = 22;

const frame = (
  asked: Partial<SnoozakuCue> & { gilded?: boolean } = {},
  facing = 1,
) => SNOOZAKU_MOON.stand!({ ...STILL, lavish: true, ...asked }, facing);
type Stand = ReturnType<typeof frame>;
const pieces = ({ images }: Stand) => images.map((p) => p.piece);
const part = ({ images }: Stand, key: string): Placement => {
  const found = images.find((p) => p.key === key);
  if (!found)
    throw Error(`no ${key} among ${images.map((p) => p.key).join(", ")}`);
  return found;
};
const shows = ({ images }: Stand, key: string) =>
  images.find((p) => p.key === key)?.alpha ?? 0;

describe("Snoozaku, the moon that dozed off", () => {
  afterEach(() => useBossRedesign("somnara", null));

  it("is what the game draws Snoozaku in", () => {
    useBossRedesign("somnara", undefined as never);
    expect(bossRedesignOf("somnara")).toBe(SNOOZAKU_MOON);
  });

  it("paints every piece it moves with, and never places too many", () => {
    const painted = new Set(
        Object.keys(page.frames).map((name) => name.split("~")[0]),
      ),
      missing = new Set<string>();
    let most = 0;
    for (const [name, move] of Object.entries(MOVES))
      for (const phase of PHASES)
        for (const facing of FACINGS)
          for (const gilded of [false, true])
            for (let t = 0; t < move.seconds; t += 0.17) {
              const { images, glows } = frame(
                { ...move.cue(t), time: t, phase, gilded },
                facing,
              );
              most = Math.max(most, images.length);
              for (const { piece } of [...images, ...glows])
                if (!painted.has(piece)) missing.add(`${name}: ${piece}`);
            }
    expect([...missing]).toEqual([]);
    expect(most).toBeLessThanOrEqual(MOST);
  });

  it("is whole from every side, on Low and held still", () => {
    const whole = ["moon", "cap", "bob", "netB", "netF", "lamp", ...DREAMS];
    for (const phase of PHASES)
      for (const facing of FACINGS)
        for (const cue of [{}, { reduced: true }, { lavish: false }]) {
          const now = frame({ phase, ...cue }, facing);
          for (const key of whole)
            expect(shows(now, key), `${key}, facing ${facing}`).toBe(1);
          expect(now.images[0].piece, "its cloud is under it all").toMatch(
            /^cloudB_/,
          );
          expect(pieces(now).some((p) => p.startsWith("cloudF_"))).toBe(true);
        }
  });

  // 2 Jan 2027: half turned, its far eye was left out, with the mouth well
  // inside the outline and room for the eye beyond it.
  it("shows both eyes from every side its face is seen, clear of each other", () => {
    for (const view of [0, 1, 2]) {
      const [far, near] = eyesIn(view);
      expect([far?.side, near?.side], `view ${view}`).toEqual([1, -1]);
      expect(near.at.x + near.w).toBeLessThan(far.at.x - far.w);
      expect(far.w, "the far eye is no wider").toBeLessThanOrEqual(near.w + 2);
      for (const { at, w } of [far, near])
        for (const out of [-w, w])
          expect(isOnMoon(view, { x: at.x + out, y: at.y })).toBe(true);
    }
  });

  it("hangs its bob behind the cap where the cap folds away from us", () => {
    for (const facing of FACINGS) {
      const order = frame({}, facing).images.map(({ key }) => key);
      expect(
        order.indexOf("bob") < order.indexOf("cap"),
        `facing ${facing}`,
      ).toBe(facing === 2 || facing === 6);
    }
  });

  // 27 Dec 2026: startled, it raised a brow into the hollow, which cut it short.
  it("keeps its brows whole, on the moon", () => {
    const cut: string[] = [];
    for (const [mood, { brow }] of Object.entries<EyeSet>(EYES))
      for (const view of brow ? [0, 1, 2] : [])
        for (const { side } of eyesIn(view)) {
          const [from, over, to] = browLine(view, side, brow!),
            on = (axis: "x" | "y", u: number) =>
              (1 - u) ** 2 * from[axis] +
              2 * u * (1 - u) * over[axis] +
              u ** 2 * to[axis];
          for (let u = 0; u <= 1; u += 0.1) {
            const wide =
              browWide(view, side) * Math.min(1, u / 0.4, (1 - u) / 0.6);
            if (!isOnMoon(view, { x: on("x", u), y: on("y", u) }, wide))
              cut.push(`${mood}, view ${view}, ${side}, at ${u.toFixed(1)}`);
          }
        }
    expect(cut).toEqual([]);
  });

  it("rocks and breathes at rest without a jump", () => {
    for (const phase of PHASES)
      for (let time = 0; time < 14; time += 1 / 60) {
        const [now, next] = [time, time + 1 / 60].map((t) =>
          frame({ phase, time: t }),
        );
        for (const { key, x, y, rot, alpha } of now.images) {
          if (alpha < 0.02) continue;
          const then = next.images.find((p) => p.key === key);
          if (!then || /^zed/.test(key)) continue;
          expect(
            Math.hypot(then.x - x, then.y - y),
            `${key} at ${time.toFixed(2)} s`,
          ).toBeLessThan(1.5);
          expect(Math.abs(then.rot - rot), key).toBeLessThan(0.02);
        }
      }
    const lean = [0, 1.65, 3.3, 4.95].map((time) =>
      part(frame({ time }), "moon").rot.toFixed(3),
    );
    expect(new Set(lean).size).toBeGreaterThan(2);
  });

  it("keeps still under Reduce motion", () => {
    const at = (time: number) => frame({ time, reduced: true, phase: 3 });
    expect(at(1).images).toEqual(at(7.3).images);
  });

  it("keeps its lamp hanging down however it rolls", () => {
    for (const facing of FACINGS)
      for (const dead of [false, true]) {
        const now = frame({ dead, deadAge: 9, reduced: true }, facing),
          lamp = part(now, "lamp");
        expect(Math.abs(Math.sin(lamp.rot))).toBeLessThan(0.01);
        expect(now.heart.y).toBeGreaterThan(lamp.y);
        expect(Math.abs(now.heart.x - lamp.x)).toBeLessThan(1);
      }
  });

  it("opens its lamp's star when it can be hurt", () => {
    const [shut, open] = [false, true].map((exposed) => frame({ exposed })),
      glow = ({ glows }: Stand) => glows.find((p) => p.key === "lampglow")!;
    expect(glow(open).alpha).toBeGreaterThan(glow(shut).alpha);
    expect(glow(open)).toMatchObject({ x: open.heart.x, y: open.heart.y });
  });
});

describe("the moon's anger", () => {
  // The owner, 27 Dec 2026: no pointed teeth on any boss, in any mood.
  it("bares no teeth, in any mood", () => {
    for (const [mood, { teeth }] of Object.entries<MouthShape>(MOUTHS))
      expect(teeth, mood).toBeFalsy();
  });
  it("looks out as a child woken from its nap, never as a cat", () => {
    const open = Object.values<EyeSet>(EYES)
      .flatMap(({ eyes }) => eyes)
      .filter((eye) => typeof eye === "object");
    expect(open.length).toBeGreaterThan(0);
    for (const eye of open) expect(eye.lit, "a slit of a pupil").toBeFalsy();
    const { eyes, brow, lashes } = EYES.furious;
    expect(eyes[0].lid, "one eye lower").toBeGreaterThan(eyes[1].lid + 0.1);
    expect(eyes[1].lid, "heavy lids").toBeGreaterThan(0.2);
    expect(brow.down).toBeGreaterThan(EYES.peek.brow.down);
    expect(lashes).toBe(1);
  });
  it("shows in its shape: one eye open, then its net torn and its cloud a storm", () => {
    const [calm, annoyed, furious] = PHASES.map((phase) => frame({ phase }));
    expect(pieces(calm)).toEqual(
      expect.arrayContaining([
        "eyes_1_asleep",
        "net_1_near_1",
        "cloudF_1_calm",
      ]),
    );
    expect(pieces(annoyed)).toEqual(
      expect.arrayContaining(["eyes_1_peek", "net_1_near_2"]),
    );
    expect(part(annoyed, "cloudF").tint).not.toBe(part(calm, "cloudF").tint);
    expect(pieces(furious)).toEqual(
      expect.arrayContaining([
        "eyes_1_furious",
        "net_1_near_3",
        "cloudF_1_storm",
      ]),
    );
    for (const dream of DREAMS) {
      const [lay, drifts] = [calm, furious].map((now) => part(now, dream));
      expect(Math.hypot(drifts.x - lay.x, drifts.y - lay.y)).toBeGreaterThan(
        15,
      );
    }
  });

  it("crosses over as it stirs, never switching", () => {
    for (const phase of [2, 3] as const)
      for (let roarAge = 0; roarAge < 1.2; roarAge += 1 / 60) {
        const [now, next] = [roarAge, roarAge + 1 / 60].map((age) =>
          frame({ phase, roarAge: age }),
        );
        for (const key of ["netF", "netB", "cloudFstorm", "bolt0"])
          expect(
            Math.abs(shows(next, key) - shows(now, key)),
            `${key} at ${roarAge.toFixed(2)} s`,
          ).toBeLessThan(0.2);
      }
  });

  it("lets its sparks fade in and out, less than three a second", () => {
    const at = (time: number) =>
      [0, 1, 2].map((i) => shows(frame({ phase: 3, time }), `bolt${i}`));
    let lit = 0;
    const seconds = 7.2;
    for (let t = 0.1; t < seconds; t += 1 / 60) {
      const [now, next] = [at(t), at(t + 1 / 60)];
      now.forEach((alpha, i) => {
        expect(Math.abs(next[i] - alpha)).toBeLessThan(0.2);
        if (!alpha && next[i]) lit++;
      });
    }
    expect(lit).toBeGreaterThan(0);
    expect(lit / seconds).toBeLessThan(3);
  });
});

describe("the beaten moon", () => {
  it("rolls over, dizzy, and its dreams go home", () => {
    for (const facing of FACINGS) {
      const now = frame({ dead: true, deadAge: 4 }, facing);
      expect(now.expr).toBe("dizzy");
      expect(Math.abs(Math.sin(part(now, "moon").rot))).toBeGreaterThan(0.3);
      for (const dream of DREAMS) expect(shows(now, dream)).toBe(0);
      for (const key of ["cap", "bob", "lamp", "netF"])
        expect(shows(now, key), key).toBe(1);
    }
  });
  it("lets the dreams fade as they leave", () => {
    for (let deadAge = 0; deadAge < 3.5; deadAge += 1 / 60)
      for (const dream of DREAMS) {
        const [now, next] = [deadAge, deadAge + 1 / 60].map((age) =>
          shows(frame({ dead: true, deadAge: age }), dream),
        );
        expect(Math.abs(next - now)).toBeLessThan(0.1);
      }
  });
});

describe("the gilded moon", () => {
  it("is in gold leaf from every side, and only then", () => {
    for (const facing of FACINGS) {
      const [plain, gilded] = [false, true].map((is) =>
        part(frame({ gilded: is }, facing), "moon"),
      );
      expect(plain.tint).toBeUndefined();
      expect(gilded.tint).toBeDefined();
    }
  });

  it("does in a comic what the comic says, and never dreams badly there", () => {
    const told = (pose: object, asked: Partial<SnoozakuCue> = {}, time = 8) =>
      SNOOZAKU_MOON.stand!({ ...STILL, time, ...asked }, 1, pose);
    // (In a fight it is in a bad dream at 8 s.)
    expect(pieces(frame({ time: 8 }))).toContain("eyes_1_troubled");
    expect(pieces(told({}))).toEqual(
      expect.arrayContaining(["eyes_1_awake", "mouth_1_smile"]),
    );
    expect(pieces(told({ expr: "hurt", mouth: "flat" }))).toEqual(
      expect.arrayContaining(["eyes_1_hurt", "mouth_1_pout"]),
    );
    // It leans over what it is given, and rises to yawn.
    const rest = part(told({}), "moon");
    expect(part(told({ nod: 0.4 }), "moon").rot).not.toBeCloseTo(rest.rot, 2);
    expect(part(told({ headUp: 10 }), "moon").y).toBeLessThan(rest.y - 5);
    // Told to sleep, it does, whatever its face was.
    const asleep = told({ expr: "wide" }, { nap: 1 });
    expect(pieces(asleep)).toContain("eyes_1_asleep");
    expect(shows(asleep, "zed0")).toBeGreaterThan(0);
    expect(shows(told({}), "zed0")).toBe(0);
  });

  it("falls asleep with its dreams back in the net when it is sung to", () => {
    const awake = frame({ phase: 3 });
    const asleep = frame({ phase: 3, nap: 1 });
    expect(pieces(asleep)).toContain("eyes_1_asleep");
    const dream = DREAMS[0]!;
    expect(part(asleep, dream).y).not.toBeCloseTo(part(awake, dream).y, 0);
    expect(part(asleep, dream).y).toBeCloseTo(
      part(frame({ phase: 1 }), dream).y,
      0,
    );
  });
});
