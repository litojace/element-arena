import { describe, expect, it } from "vitest";
import type { RaidWarning } from "../../packages/shared/src/raid";
import { isLent } from "../../apps/client/src/boss-lent-parts";
import type { BossCast } from "../../apps/client/src/boss-performance";
import { SNOOZAKU_TRUNK } from "../../apps/client/src/boss-snoozaku-rig";
import type { PicturePlace } from "../../apps/client/src/battle/fx-pictures";
import { drawCragmuffSkills } from "../../apps/client/src/boss-skills/cragmuff";
import { drawInkpurrSkills } from "../../apps/client/src/boss-skills/inkpurr";
import {
  faded,
  play,
  playMoment,
  STILL_MOMENT,
} from "../../apps/client/src/boss-skills/kit/calm";
import { Landings } from "../../apps/client/src/boss-skills/kit/landings";
import { Moments } from "../../apps/client/src/boss-skills/kit/moments";
import type { Stage } from "../../apps/client/src/boss-skills/kit/stage";
import { Vanished } from "../../apps/client/src/boss-skills/kit/vanished";
import { drawLumiwickSkills } from "../../apps/client/src/boss-skills/lumiwick";
import { drawPrismellSkills } from "../../apps/client/src/boss-skills/prismell";
import { drawSnoozakuSkills } from "../../apps/client/src/boss-skills/snoozaku";
import {
  aimHeldAfter,
  type RedrawnBoss,
} from "../../apps/client/src/boss-skills/switch";
import { drawTidelotlSkills } from "../../apps/client/src/boss-skills/tidelotl";
import { cast, type Flat, pictured } from "./boss-skills-stage";

/*
 * Reduce motion (apps/client/src/boss-skills/kit/calm.ts): every attack shows
 * its new picture, held still, that fades in and out. Nothing leaps, turns,
 * grows or blinks.
 */
type Kind = BossCast["kind"];
const BOSSES: [RedrawnBoss, typeof drawCragmuffSkills, Kind[]][] = [
  [
    "grumblecrag",
    drawCragmuffSkills,
    ["slam", "volley", "debris", "eruption", "share", "fissure", "twin-slam"],
  ],
  // (Its tail sweep is drawn live: boss-skills-swell.test.ts.)
  ["tidewyrm", drawTidelotlSkills, ["dive", "geyser"]],
  [
    "gloomshade",
    drawInkpurrSkills,
    ["lunge", "hands", "snuff", "curse", "pulse", "nightfall", "pounce"],
  ],
  [
    "somnara",
    drawSnoozakuSkills,
    ["tail-splash", "falling-stars", "whale-song", "dream-tide"],
  ],
  [
    "prismatail",
    drawPrismellSkills,
    [
      "prism-lance",
      "fan-display",
      "halo-crush",
      "eclipse",
      "umbral-prism",
      "refraction",
    ],
  ],
];
const LANDS = 10,
  /** How far each hit reaches. */
  REACH = 120,
  STEP = 1 / 30,
  /** It holds its strike this long, and by then it is over (s after the hit). */
  STRUCK = 0.3,
  OVER = 0.6;

/** What an attack puts up in each frame from its warning to its end. */
function played(
  boss: RedrawnBoss,
  draw: typeof drawCragmuffSkills,
  kind: Kind,
  calm: boolean,
) {
  const follow = {
      landings: new Landings(),
      moments: new Moments(),
      vanished: new Vanished(),
    },
    warning: Partial<RaidWarning> = {
      ...cast(kind, { x: 500, tx: 900, radius: REACH }),
      at: LANDS,
      startedAt: LANDS - 1.4,
      pools: [{ x: 300, y: 300, radius: 90 }],
    },
    frames: {
      time: number;
      placed: PicturePlace[];
      glows: number[];
      flat: Flat;
      /** An attack drew Snoozaku's trunk, so its everyday one was put away. */
      trunkLent: boolean;
    }[] = [];
  let engine: object | undefined;
  for (let time = LANDS - 1.4; time < LANDS + 2; time += STEP) {
    const age = time - LANDS,
      casts = age >= 0 && age < 0.85 ? [{ ...warning, age } as BossCast] : [];
    const glows: number[] = [],
      flat: Flat = { circles: [], boxes: [], pens: [] };
    let trunkLent = false;
    const placed = pictured(
      false,
      {
        boss,
        calm,
        time,
        glows,
        flat,
        warnings: age < 0 ? [warning] : [],
        me: { x: 1500, y: 860 },
        raid: { revealUntil: 99, floodUntil: 0 },
      },
      (stage) => {
        // One engine for the whole fight, as in the game.
        engine ??= stage.fx;
        draw(stage, follow, casts, time);
        trunkLent = isLent(stage.fx.scene, SNOOZAKU_TRUNK);
      },
    );
    frames.push({ time, placed, glows, flat, trunkLent });
  }
  return frames;
}
/**
 * What the fight itself moves: the clouds and the dark about the storm's quiet
 * eye, and the front of the tide, which comes in as today's band does.
 */
const TRAVELS: Partial<Record<Kind, RegExp>> = {
  "whale-song": /^(puff|zee|gloom)/,
  "dream-tide": /^billow/,
};
/** Where the pictures of a frame are and how they lie, whatever their strength. */
const posed = (placed: PicturePlace[], kind: Kind) =>
  placed
    .filter((p) => !TRAVELS[kind]?.test(p.frame))
    .map((p) =>
      [p.frame, p.x, p.y, p.scaleX, p.scaleY, p.rotation ?? 0]
        .map((v) => (typeof v === "number" ? v.toFixed(3) : v))
        .join(" "),
    )
    .join("|");

for (const [boss, draw, kinds] of BOSSES)
  describe(`${boss} with Reduce motion`, () => {
    it.each(kinds)(
      "%s holds one picture before the hit, then its strike and what is left",
      (kind) => {
        const calm = played(boss, draw, kind, true);
        for (const part of [
          calm.filter((f) => f.time < LANDS),
          calm.filter((f) => f.time >= LANDS && f.time < LANDS + STRUCK),
          calm.filter((f) => f.time >= LANDS + OVER),
        ]) {
          const seen = new Set(
              part.map((f) => posed(f.placed, kind)).filter(Boolean),
            ),
            strength = part.map((f) =>
              Math.max(0, ...f.placed.map((p) => p.alpha ?? 1)),
            );
          expect(
            seen.size,
            [...seen].slice(0, 2).join("\n"),
          ).toBeLessThanOrEqual(1);
          // It comes and goes over a few frames.
          for (const [i, now] of strength.entries())
            if (i) expect(Math.abs(now - strength[i - 1])).toBeLessThan(0.55);
          if (part[0].time >= LANDS && part[0].time < LANDS + STRUCK)
            expect(Math.max(...strength)).toBeGreaterThan(0.3);
          if (part[0].time >= LANDS + OVER) expect(strength.at(-1)).toBe(0);
        }
      },
    );
    it.each(kinds)("%s keeps no line at its edge once it is over", (kind) => {
      const lines = played(boss, draw, kind, true)
        .filter((f) => f.time >= LANDS + OVER)
        .flatMap((f) => f.flat.pens!)
        .filter((pen) => Math.abs(pen.r - REACH) < 6);
      expect(Math.max(0, ...lines.map((pen) => pen.alpha))).toBeLessThan(0.05);
    });
    it("moves without it", () => {
      const seen = new Set(
        played(boss, draw, kinds[0], false)
          .filter((f) => f.time >= LANDS && f.placed.length)
          .map((f) => posed(f.placed, kinds[0])),
      );
      expect(seen.size).toBeGreaterThan(5);
    });
  });

it("has Snoozaku's own trunk back before its body turns from the lane", () => {
  const calm = played("somnara", drawSnoozakuSkills, "tail-splash", true),
    lentAt = (age: number) =>
      calm.find((f) => f.time >= LANDS + age - 0.001)!.trunkLent;
  expect(lentAt(0.2)).toBe(true);
  for (let age = aimHeldAfter("tail-splash"); age < 1.5; age += STEP)
    expect(lentAt(age), `${age.toFixed(2)} s after the hit`).toBe(false);
});
it("keeps one trunk from the raised pose to the fallen one", () => {
  const calm = played("somnara", drawSnoozakuSkills, "tail-splash", true),
    first = calm.findIndex((f) => f.trunkLent),
    last = calm.findLastIndex((f) => f.trunkLent);
  // The everyday one is given back once, at the end: never beside the long one.
  expect(calm[first].time).toBeLessThan(LANDS - 1);
  expect(calm[last].time).toBeGreaterThan(LANDS + 0.2);
  for (const f of calm.slice(first, last + 1))
    expect(f.trunkLent, `${(f.time - LANDS).toFixed(2)} s`).toBe(true);
});

it("shows the dive's crown once Lumiwick lands in it, not before", () => {
  const calm = played("emberwing", drawLumiwickSkills, "dive-bomb", true),
    // 400 px down its lane at the server's 2400 px/s.
    lands = LANDS + 400 / 2400,
    crowns = calm.filter((f) =>
      f.placed.some((p) => p.frame.startsWith("crown")),
    );
  expect(crowns.length).toBeGreaterThan(10);
  expect(crowns[0].time).toBeGreaterThanOrEqual(lands);
  expect(crowns[0].time).toBeLessThan(lands + 0.1);
});

it("fades every pen of the engine, and nothing else about it", () => {
  const used: unknown[][] = [],
    pen = {
      fillStyle: (...o: unknown[]) => (used.push(o), pen),
      lineStyle: (...o: unknown[]) => (used.push(o), pen),
      fillCircle: (...o: unknown[]) => (used.push(o), pen),
    },
    fx = faded({ solid: pen, stand: () => pen, reduced: true } as never, 0.5);
  (fx.solid as unknown as typeof pen).fillStyle(0xff, 0.8).fillCircle(1, 2, 3);
  (fx.stand(4) as unknown as typeof pen).lineStyle(6, 0xff);
  expect(used).toEqual([
    [0xff, 0.4],
    [1, 2, 3],
    [6, 0xff, 0.5],
  ]);
  expect(fx.reduced).toBe(true);
});

it("holds a boss's own moment at its own best age", () => {
  const ages: number[] = [];
  const hold = (own?: object) =>
    pictured(false, { calm: true }, (stage) =>
      playMoment(
        stage,
        { kind: "beaten", age: 0.5, landed: 10, x: 0, y: 0, seed: 1 },
        { chapter: 2, hurt: 1, stagger: 1, beaten: 2 },
        (_, m) => ages.push(m.age),
        own,
      ),
    );
  hold();
  hold({ beaten: 1.25 });
  expect(ages).toEqual([STILL_MOMENT.beaten, 1.25]);
});

/*
 * What a hit leaves is harmless, and must look it: held at its strike it would
 * glow for a second and more, as if it still burned.
 */
const HOT = /^(split-[01]|star-4)$/;
it.each([
  { boss: "grumblecrag", draw: drawCragmuffSkills, kind: "slam" },
  { boss: "grumblecrag", draw: drawCragmuffSkills, kind: "share" },
  { boss: "grumblecrag", draw: drawCragmuffSkills, kind: "eruption" },
  { boss: "grumblecrag", draw: drawCragmuffSkills, kind: "fissure" },
  { boss: "grumblecrag", draw: drawCragmuffSkills, kind: "twin-slam" },
  { boss: "somnara", draw: drawSnoozakuSkills, kind: "falling-stars" },
] as const)(
  "$kind has gone cold soon after, with Reduce motion",
  ({ boss, draw, kind }) => {
    const after = played(boss, draw, kind, true).filter(
      (f) => f.time > LANDS + OVER,
    );
    expect(after.flatMap((f) => f.glows).filter((a) => a > 0.02)).toEqual([]);
    expect(
      after.flatMap((f) => f.placed).filter((p) => HOT.test(p.frame)),
    ).toEqual([]);
    // Nor is the circle that hit still filled.
    expect(
      after.flatMap((f) => f.flat.circles).filter((c) => c.r > 100),
    ).toEqual([]);
    // Yet it is there to see.
    expect(after[0].placed.length).toBeGreaterThan(0);
  },
);
it("lets a strike fade over a quarter of a second, never switch off", () => {
  const shown: { age: number; show: number }[] = [];
  for (let age = 0; age < 1.2; age += STEP) {
    let show = 0;
    play(
      { calm: true, still: (k: number) => ({ show: k }) } as unknown as Stage,
      { age },
      1.25,
      0.2,
      (stage, { age: held }) => {
        if (held === 0.2) show = (stage as unknown as { show: number }).show;
      },
      { over: 0.7 },
    );
    shown.push({ age, show });
  }
  // On its way out, and seen: six frames of it at the least.
  expect(
    shown.filter((f) => f.age > STRUCK && f.show > 0.02 && f.show < 0.98)
      .length,
  ).toBeGreaterThanOrEqual(6);
  expect(shown.filter((f) => f.age > OVER && f.show > 0)).toEqual([]);
});
it("sinks the volley's boulders with Reduce motion too: no cover", () => {
  const sunk = played("grumblecrag", drawCragmuffSkills, "volley", true)
    .filter((f) => f.time > LANDS + OVER)
    .flatMap((f) => f.placed)
    .filter((p) => p.frame.startsWith("sunk"));
  expect(sunk.length).toBeGreaterThan(0);
  for (const p of sunk) expect(p.scaleY / p.scaleX).toBeLessThan(0.6);
});
