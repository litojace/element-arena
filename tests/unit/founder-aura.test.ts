import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  drawCollectionAura,
  drawCollectionAuraBase,
} from "../../apps/client/src/skins/collection-fx";
import {
  FOUNDER_AURA_ID,
  FOUNDER_COLOURS,
  frontGlint,
  risingGlint,
} from "../../apps/client/src/skins/founder-aura-fx";
import { FOUNDER_PACK } from "../../packages/shared/src/founder-pack";
import {
  JOURNEY_ITEM_BY_ID,
  REWARD_ITEMS,
} from "../../packages/shared/src/journey";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";

/**
 * The Founder aura (founder-aura-fx.ts; the owner's pick, docs/founder/).
 * It plays all match long on every phone and lies on the floor where skill
 * warnings are drawn, so: its extra layers only on High and Medium, a
 * bounded number of calls with its Legendary flourish, and only a faint
 * tint on the floor (fills weighed by their opacity).
 */
const FLAT = 18 / 48;
function recorder() {
  const calls: { key: string; args: number[] }[] = [];
  let alpha = 1,
    tint = 0;
  const g: any = new Proxy(
    {},
    {
      get:
        (_t, key: string) =>
        (...args: number[]) => {
          calls.push({ key, args });
          if (key === "fillStyle") alpha = args[1] ?? 1;
          // Fills on the floor plane: ellipses as wide as the ring.
          else if (key === "fillEllipse" && args[2] > 40)
            tint += ((Math.PI * args[2] * args[3]) / 4) * alpha;
          return g;
        },
    },
  );
  return { g, calls, tint: () => tint };
}
const draw = (
  now: number,
  { reduced = false, lavish = true, front = undefined as any } = {},
) => {
  const r = recorder();
  expect(
    drawCollectionAuraBase(
      r.g,
      FOUNDER_AURA_ID,
      0,
      0,
      now,
      reduced,
      front ?? r.g,
      FLAT,
      0,
      lavish,
    ),
  ).toBe(true);
  return r;
};

describe("the Founder aura", () => {
  it("is the Founder pack's aura, in the Founder colours", () => {
    expect(FOUNDER_AURA_ID).toBe(FOUNDER_PACK.auraId);
    const item = JOURNEY_ITEM_BY_ID[FOUNDER_AURA_ID];
    expect(item.slot).toBe("aura");
    const hex = (n: number) => `#${n.toString(16).padStart(6, "0")}`;
    expect(item.color).toBe(hex(FOUNDER_COLOURS.main));
    expect(item.accent).toBe(hex(FOUNDER_COLOURS.shine));
    // One colour everywhere: the canvas's numbers are the tokens'.
    const tokens = readFileSync(
      new URL(
        "../../apps/client/src/themes/poster/tokens.css",
        import.meta.url,
      ),
      "utf8",
    );
    expect(tokens).toContain(`--founder: ${hex(FOUNDER_COLOURS.main)};`);
    expect(tokens).toContain(`--founder-deep: ${hex(FOUNDER_COLOURS.deep)};`);
  });

  it("moves, and holds still with reduced motion", () => {
    const at = (now: number, o = {}) => JSON.stringify(draw(now, o).calls);
    expect(at(1000)).not.toBe(at(1900));
    expect(at(1000, { reduced: true })).toBe(at(1900, { reduced: true }));
    // Low keeps it turning, without the extra layers.
    expect(at(1000, { lavish: false })).not.toBe(at(1900, { lavish: false }));
  });

  it("adds its extra layers on High and Medium only", () => {
    // The gems' comets are its only strokes of light, and the gold glint its
    // only warm colour: both on High and Medium, neither on Low.
    const comets = (calls: { key: string }[]) =>
      calls.filter((c) => c.key === "lineBetween").length;
    const glint = (calls: { key: string; args: number[] }[]) =>
      calls.some((c) => c.key === "fillStyle" && c.args[0] === 0xffd36b);
    let rich = 0,
      calm = 0,
      gold = false,
      calmGold = false,
      calmCalls = 0;
    for (let now = 0; now < 6000; now += 100) {
      const r = draw(now).calls,
        l = draw(now, { lavish: false }).calls;
      rich += comets(r);
      calm += comets(l);
      gold ||= glint(r);
      calmGold ||= glint(l);
      calmCalls += l.length;
    }
    expect(rich).toBeGreaterThan(0);
    expect(gold).toBe(true);
    expect(calm).toBe(0);
    expect(calmGold).toBe(false);
    // Low still draws the ring, the crown and the eight gems.
    expect(calmCalls / 60).toBeGreaterThan(60);
  });

  it("is never heavier than the heaviest aura already in the game", () => {
    const most = (id: string) => {
      let calls = 0;
      for (let now = 0; now < 9000; now += 100) {
        const r = recorder();
        drawCollectionAura(r.g, id, 0, 0, now, false, r.g, FLAT, 0, true);
        calls = Math.max(calls, r.calls.length);
      }
      return calls;
    };
    // Every other aura with its rarity flourish, as each plays in a match.
    const others = [...LOOK_ITEMS, ...REWARD_ITEMS]
      .filter((i) => i.slot === "aura" && i.id !== FOUNDER_AURA_ID)
      .map((i) => most(i.id));
    expect(others.length).toBeGreaterThan(10);
    expect(most(FOUNDER_AURA_ID)).toBeLessThanOrEqual(Math.max(...others));
  });

  it("only tints the floor faintly, so skill warnings read through it", () => {
    let tint = 0,
      frames = 0;
    for (let now = 0; now < 6000; now += 100) {
      tint += draw(now).tint();
      frames++;
    }
    // Opacity-weighted floor fill a frame, in aura units²: a tenth of the
    // ring's area, under the raid auras' bound for all their fills.
    expect(tint / frames).toBeLessThan(400);
  });

  it("brings its near gems round in front of the fighter", () => {
    const front = recorder();
    let inFront = 0;
    for (let now = 0; now < 9000; now += 500) {
      front.calls.length = 0;
      draw(now, { front: front.g });
      inFront += front.calls.length;
    }
    expect(inFront).toBeGreaterThan(0);
  });

  it("fades its glints in and out, never popping on or off", () => {
    // orbit() gives a gem's nearness d = 1 + 0.16·sin(angle): 0.84 to 1.16.
    // Step a gem round its orbit in 1° steps (25 ms at one turn in 9 s,
    // under two frames) and the white glint's strength never jumps.
    let prev = frontGlint(1 + 0.16 * Math.sin(0));
    let peak = 0;
    for (let deg = 1; deg <= 360; deg++) {
      const w = frontGlint(1 + 0.16 * Math.sin((deg * Math.PI) / 180));
      expect(Math.abs(w - prev)).toBeLessThan(0.06);
      peak = Math.max(peak, w);
      prev = w;
    }
    expect(peak).toBe(1);
    // Nothing until the gem is well round to the front; full at the front.
    expect(frontGlint(0.84)).toBe(0);
    expect(frontGlint(1.12)).toBe(0);
    expect(frontGlint(1.16)).toBe(1);
    // The gold glint starts and ends unseen, and eases in: its rise lasts
    // 660 ms, so a 16 ms frame is 1/41 of it.
    expect(risingGlint(0)).toBe(0);
    expect(risingGlint(1)).toBe(0);
    const step = 16 / 660;
    for (let k = 0; k < 1; k += step)
      expect(Math.abs(risingGlint(k + step) - risingGlint(k))).toBeLessThan(
        0.1,
      );
  });

  it("draws the white glints at the ramp's strength, frame to frame", () => {
    // Some gem is always near the front, so a glint always shows and hands
    // over from one gem to the next. Sum every white glint's alpha in a
    // frame: a glint popping on or off jumps the sum; a fade never does.
    const white = (now: number) =>
      draw(now)
        .calls.filter((c) => c.key === "fillStyle" && c.args[0] === 0xffffff)
        .reduce((sum, c) => sum + c.args[1], 0);
    let prev = white(0);
    for (let now = 16; now < 9000; now += 16) {
      const a = white(now);
      expect(Math.abs(a - prev)).toBeLessThan(0.08);
      prev = a;
    }
  });
});
