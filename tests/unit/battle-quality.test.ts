import { expect, it } from "vitest";
import {
  BATTLE_PROBE,
  BATTLE_QUALITY,
  BattleQualityGovernor,
  AUTO_START_LEVEL,
  autoStartWhy,
  forgetOlderLearning,
  COMFORT_WINDOWS,
  comfortMisses,
  LEARNED_GENERATION,
  learnedStore,
  isAndroid,
  type BattleCeiling,
  type BattleQuality,
} from "../../apps/client/src/battle-quality";
import type { GraphicsSetting } from "../../apps/client/src/graphics-quality";
import { rendererDensity } from "../../apps/client/src/render-budget";

/** What the device remembers between battles (localStorage in the game). */
function device() {
  let ceiling: BattleCeiling | null = null;
  return {
    read: () => ceiling,
    write: (c: BattleCeiling | null) => {
      ceiling = c;
    },
  };
}
function governor(
  setting: GraphicsSetting = "auto",
  start: BattleQuality | null = null,
  store = device(),
  clock = () => 0,
) {
  const saved: BattleQuality[] = [];
  const g = new BattleQualityGovernor(
    () => setting,
    start,
    (l) => saved.push(l),
    () => "default",
    store,
    clock,
  );
  let now = 0;
  const run = (seconds: number, frameMs: number | ((i: number) => number)) => {
    const changes: BattleQuality[] = [];
    for (let i = 0, t = 0; t < seconds * 1000; i++) {
      const step = typeof frameMs === "number" ? frameMs : frameMs(i);
      now += step;
      t += step;
      const c = g.frame(now);
      if (c) changes.push(c);
    }
    return changes;
  };
  return { g, run, saved };
}

it("starts an older phone's first battle at Low, and climbs if it copes", () => {
  const saved: BattleQuality[] = [];
  // Nothing learned yet, 2 GB or less (or slow in the Plaza): Low at once.
  const g = new BattleQualityGovernor(
    () => "auto",
    null,
    (l) => saved.push(l),
    () => "memory",
    device(),
  );
  expect(g.current()).toBe("low");
  // A device that turns out fine steps up after a comfortable stretch.
  let now = 0;
  const changes: BattleQuality[] = [];
  const stretch =
    BATTLE_PROBE.warmup + BATTLE_PROBE.window * BATTLE_PROBE.fastWindows + 1000;
  for (let t = 0; t < stretch * 2.2; t += 1000 / 60) {
    now += 1000 / 60;
    const c = g.frame(now);
    if (c) changes.push(c);
  }
  expect(changes).toEqual(["medium", "high"]);
  // What Auto learned wins over the hint; a manual High still wins too.
  expect(
    new BattleQualityGovernor(
      () => "auto",
      "medium",
      () => {},
      () => "memory",
      device(),
    ).current(),
  ).toBe("medium");
  expect(
    new BattleQualityGovernor(
      () => "high",
      null,
      () => {},
      () => "memory",
      device(),
    ).current(),
  ).toBe("high");
  // Where Auto starts before it has learned a device.
  const start = (low: "plaza" | null, android: boolean) =>
    AUTO_START_LEVEL[
      autoStartWhy(
        () => low,
        () => android,
      )
    ];
  expect(start("plaza", true)).toBe("low");
  expect(start(null, true)).toBe("low");
  expect(start(null, false)).toBe("high");
  expect(
    isAndroid({
      userAgent:
        "Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
    }),
  ).toBe(true);
  expect(
    isAndroid({
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
    }),
  ).toBe(false);
});

it("leaves a device that keeps up at full quality", () => {
  const { g, run } = governor();
  expect(run(60, 1000 / 60)).toEqual([]);
  expect(g.current()).toBe("high");
  // 120 Hz phones and occasional hitches are fine too.
  expect(run(30, (i) => (i % 90 === 0 ? 60 : 1000 / 120))).toEqual([]);
});

it("steps down one level at a time after sustained slow frames", () => {
  const { g, run, saved } = governor();
  // Warm-up plus two slow windows before the first step.
  const window = BATTLE_PROBE.window / 1000;
  expect(run(BATTLE_PROBE.warmup / 1000 + window, 33)).toEqual([]);
  expect(run(window + 0.1, 33)).toEqual(["medium"]);
  expect(run(BATTLE_PROBE.warmup / 2000 + 2 * window + 0.2, 33)).toEqual([
    "low",
  ]);
  expect(g.current()).toBe("low");
  expect(saved).toEqual(["medium", "low"]);
  expect(run(60, 33)).toEqual([]);
});

it("does not blame the device for loading stalls, pauses or a brief spike", () => {
  const { g, run } = governor();
  // Long gaps (a loading hitch, a background tab) between good frames.
  expect(run(60, (i) => (i % 30 === 0 ? 900 : 16.7))).toEqual([]);
  // A menu open: the scene calls pause() each frame, nothing is counted.
  for (let t = 0; t < 30_000; t += 50) {
    g.pause();
    g.frame(t + 1e6);
  }
  expect(g.current()).toBe("high");
  // One second of heavy frames inside a good minute.
  expect(run(60, (i) => (i > 600 && i < 630 ? 40 : 16.7))).toEqual([]);
});

it("returns to a higher level after a long comfortable stretch, without bouncing", () => {
  const store = device();
  let now = 0;
  const { g, run } = governor("auto", "medium", store, () => now);
  expect(g.current()).toBe("medium");
  const seconds =
    (BATTLE_PROBE.warmup + BATTLE_PROBE.window * BATTLE_PROBE.fastWindows) /
      1000 +
    1;
  expect(run(seconds, 1000 / 60)).toEqual(["high"]);
  // High is too much after all: back down, and it stays down.
  const slow =
    (BATTLE_PROBE.window * (BATTLE_PROBE.slowWindows + 1)) / 1000 + 2;
  expect(run(slow, 33)).toEqual(["medium"]);
  expect(run(seconds * 3, 1000 / 60)).toEqual([]);
  expect(g.current()).toBe("medium");
  // Next session too: the device remembers it had to leave High...
  const next = governor("auto", null, store, () => now);
  expect(next.g.current()).toBe("medium");
  expect(next.run(seconds * 2, 1000 / 60)).toEqual([]);
  // ...for a week; then Auto tries High again.
  now += (BATTLE_PROBE.ceilingDays + 1) * 86_400_000;
  const later = governor("auto", "medium", store, () => now);
  expect(later.run(seconds, 1000 / 60)).toEqual(["high"]);
  // Picking Auto again in Settings forgets it at once.
  const fresh = governor("auto", null, store, () => now);
  fresh.run(slow + BATTLE_PROBE.warmup / 1000, 33);
  expect(fresh.g.current()).toBe("medium");
  fresh.g.reset(() => store.write(null));
  expect(fresh.g.current()).toBe("high");
});

it("steps up at a steady 60 fps timed with a wobble, as Android phones measure it", () => {
  // Frames timed after each frame's work wobble round the refresh: a late
  // one, then an early one (Android Auto reports at 59.9 fps, p95 18-22 ms,
  // 8-14 Dec 2026). The average is 60 fps and nothing stutters, so Auto
  // steps up; under a 17.2 ms p90 it never did.
  const { g, run } = governor("auto", "low");
  const seconds =
    (BATTLE_PROBE.warmup + BATTLE_PROBE.window * BATTLE_PROBE.fastWindows) /
      1000 +
    1;
  expect(run(seconds * 2.2, (i) => (i % 2 ? 19.7 : 13.7))).toEqual([
    "medium",
    "high",
  ]);
  expect(g.current()).toBe("high");
});

it("does not step up while frames are missed, however even", () => {
  // A 60 Hz phone missing a refresh every fourth frame: about 48 fps
  // (20.9 ms on average), no stutter over 34 ms. Not comfortable.
  const { g, run } = governor("auto", "low");
  expect(run(90, (i) => (i % 4 === 3 ? 33.3 : 16.7))).toEqual([]);
  expect(g.current()).toBe("low");
});

it("does not call a window comfortable while it stutters", () => {
  // A 120 Hz phone: fast frames, but a hitch of 40 ms every half second
  // (about 8% of the time): not slow enough to step down, too jerky to
  // step up into.
  const { g, run } = governor("auto", "medium");
  expect(run(60, (i) => (i % 55 === 54 ? 40 : 1000 / 120))).toEqual([]);
  expect(g.current()).toBe("medium");
});

it("respects a manual High or Low and remembers nothing for them", () => {
  const high = governor("high", "low");
  expect(high.g.current()).toBe("high");
  expect(high.run(60, 50)).toEqual([]);
  expect(high.saved).toEqual([]);
  const low = governor("low");
  expect(low.g.current()).toBe("low");
  expect(low.run(60, 1000 / 60)).toEqual([]);
});

it("steps down for the stutter each skill causes on an older phone", () => {
  // 60 fps, but half a second of 25 fps after each skill, one every 2 s:
  // a quarter of the time stutters, though only an eighth of the frames.
  const stutter = (every: number, burst: number, slow: number) => {
    let t = 0,
      cast = -Infinity;
    return () => {
      if (t - cast >= every) cast = t;
      const step = t - cast < burst ? slow : 1000 / 60;
      t += step;
      return step;
    };
  };
  const phone = governor();
  const seconds =
    (BATTLE_PROBE.warmup + BATTLE_PROBE.window * BATTLE_PROBE.slowWindows) /
      1000 +
    1;
  expect(phone.run(seconds, stutter(2000, 500, 40))).toEqual(["medium"]);
  // A tenth of the time is enough (the reports' Android phone, at Low,
  // stuttered up to 18% of the time).
  const tenth = governor();
  expect(tenth.run(seconds, stutter(2000, 240, 40))).toEqual(["medium"]);
  // Skills that cost a frame or two now and then are fine.
  const fine = governor();
  expect(fine.run(60, stutter(2000, 60, 40))).toEqual([]);
  // So is a phone that holds 30 fps through its skills.
  const steady = governor();
  expect(steady.run(60, stutter(2000, 600, 33))).toEqual([]);
});

it("only trims decoration, and at Low draws fewer pixels", () => {
  for (const knobs of Object.values(BATTLE_QUALITY)) {
    expect(Object.keys(knobs).sort()).toEqual(
      [
        "density",
        "glowBudget",
        "mythicAmbient",
        "particles",
        "stillBackground",
        "trails",
        "ultimateFlash",
      ].sort(),
    );
    expect(knobs.particles).toBeGreaterThan(0.3);
  }
  // High and Medium keep the screen's density (at most 2); Low draws at
  // most 1.25: below the 1.5 iPhones get at every level, so Low lightens
  // an iPhone's battle too (at 1.5 it drew exactly as at High).
  expect(BATTLE_QUALITY.high.density).toBe(2);
  expect(BATTLE_QUALITY.medium.density).toBe(2);
  expect(BATTLE_QUALITY.low.density).toBe(1.25);
  expect(BATTLE_QUALITY.low.density).toBeLessThan(
    rendererDensity(3, true, false),
  );
  // Only Low limits decorative glow light (warnings never shrink).
  expect(BATTLE_QUALITY.high.glowBudget).toBe(Infinity);
  expect(BATTLE_QUALITY.medium.glowBudget).toBe(Infinity);
  // Above one champion's heaviest cast (0.30 screens), so a duel at Low
  // never shrinks; below crowded fights' typical 0.66 screens.
  expect(BATTLE_QUALITY.low.glowBudget).toBeGreaterThan(0.45);
  expect(BATTLE_QUALITY.low.glowBudget).toBeLessThan(1);
  // An ultimate's screen-wide flash is decoration: Low has none.
  expect(BATTLE_QUALITY.low.ultimateFlash).toBe(0);
});

it("forgets once what Auto learned under an older build", () => {
  // A phone the old HUD's style work pushed down to Low on 24 Nov: held
  // there for a week though its graphics chip was not the cause.
  const data = new Map<string, string>([
    ["ea-battle-quality", "low"],
    ["ea-battle-ceiling", JSON.stringify({ level: "low", at: 1 })],
    ["ea-graphics", "auto"],
  ]);
  const store = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
  expect(forgetOlderLearning(store)).toBe(true);
  expect(data.has("ea-battle-quality")).toBe(false);
  expect(data.has("ea-battle-ceiling")).toBe(false);
  // The player's own Graphics choice is not Auto's to forget.
  expect(data.get("ea-graphics")).toBe("auto");
  expect(data.get("ea-battle-learned")).toBe(LEARNED_GENERATION);
  // What this build learns afterwards stays.
  data.set("ea-battle-quality", "medium");
  data.set("ea-battle-ceiling", JSON.stringify({ level: "medium", at: 2 }));
  expect(forgetOlderLearning(store)).toBe(false);
  expect(data.get("ea-battle-quality")).toBe("medium");
  expect(data.has("ea-battle-ceiling")).toBe(true);
  // No storage (private mode, a blocked site): nothing to do, no error.
  expect(forgetOlderLearning(undefined)).toBe(false);
  expect(
    forgetOlderLearning({
      ...store,
      getItem: () => {
        throw new Error("blocked");
      },
    }),
  ).toBe(false);
});

it("says where each match started and why, for the match report", () => {
  const store = device();
  let now = 0;
  // A new Android phone: Low, because it is Android.
  const android = new BattleQualityGovernor(
    () => "auto",
    null,
    () => {},
    () => "android",
    device(),
  );
  android.restart();
  expect(android.matchStart).toEqual({ level: "low", why: "android" });
  // A new computer starts High: it stutters, steps down, and the next match
  // starts where it measured.
  const g = new BattleQualityGovernor(
    () => "auto",
    null,
    () => {},
    () => "default",
    store,
    () => now,
  );
  g.restart();
  expect(g.matchStart).toEqual({ level: "high", why: "default" });
  let t = 0;
  for (let i = 0; i < 300; i++) g.frame((t += 40));
  expect(g.current()).toBe("medium");
  g.restart();
  expect(g.matchStart).toEqual({ level: "medium", why: "measured" });
  // Next session: the level it learned, and the week's ceiling over it.
  const learned = new BattleQualityGovernor(
    () => "auto",
    "low",
    () => {},
    () => "android",
    store,
    () => now,
  );
  expect(learned.matchStart).toEqual({ level: "low", why: "learned" });
  const capped = new BattleQualityGovernor(
    () => "auto",
    null,
    () => {},
    () => "default",
    store,
    () => now,
  );
  expect(capped.matchStart).toEqual({ level: "medium", why: "ceiling" });
  // Slow in the Plaza: Low, and the report says so.
  const plaza = new BattleQualityGovernor(
    () => "auto",
    null,
    () => {},
    () => "plaza",
    device(),
  );
  expect(plaza.matchStart).toEqual({ level: "low", why: "plaza" });
});

it("remembers a climb to High for the next session, under the week's ceiling", () => {
  const saved = new Map<string, string>();
  const g = globalThis as { localStorage?: unknown };
  const before = g.localStorage;
  g.localStorage = {
    getItem: (k: string) => saved.get(k) ?? null,
    setItem: (k: string, v: string) => void saved.set(k, v),
    removeItem: (k: string) => void saved.delete(k),
  };
  try {
    const store = device();
    // Left out (undefined): the level and its storing are the device's own.
    const session = () =>
      new BattleQualityGovernor(
        () => "auto",
        undefined,
        undefined,
        () => "android",
        store,
      );
    // A new Android phone starts Low and climbs, once (about 23 s a level).
    const first = session();
    expect(first.current()).toBe("low");
    let t = 0;
    const comfortable =
      BATTLE_PROBE.warmup + BATTLE_PROBE.window * BATTLE_PROBE.fastWindows;
    for (let ms = 0; ms < (comfortable + 1000) * 2.2; ms += 1000 / 60)
      first.frame((t += 1000 / 60));
    expect(first.current()).toBe("high");
    // Next session starts at High, not at Low to climb again.
    const next = session();
    expect(next.current()).toBe("high");
    expect(next.matchStart).toEqual({ level: "high", why: "learned" });
    // A level it had to leave this week still caps what it learned.
    store.write({ level: "medium", at: Date.now() });
    expect(session().matchStart).toEqual({ level: "medium", why: "ceiling" });
    store.write(null);
    // A build that changes what measurements mean forgets High too.
    saved.set("ea-battle-learned", "older");
    expect(session().current()).toBe("low");
  } finally {
    g.localStorage = before;
  }
});

it("starts a rematch's report afresh, though the scene never restarts", () => {
  const { g, run } = governor("auto", "medium");
  g.restart();
  const climb =
    (BATTLE_PROBE.warmup + BATTLE_PROBE.window * BATTLE_PROBE.fastWindows) /
      1000 +
    1;
  expect(run(climb, 1000 / 60)).toEqual(["high"]);
  expect(g.matchStart).toEqual({ level: "medium", why: "learned" });
  expect(g.comfort).toBe("00000");
  // The match ends and its report goes; the same room plays again.
  g.beginMatch();
  expect(g.matchStart).toEqual({ level: "high", why: "measured" });
  expect(g.comfort).toBe("");
});

it("carries comfortable windows over from one match to the next", () => {
  const { g, run } = governor("auto", "medium");
  const three = (BATTLE_PROBE.warmup + BATTLE_PROBE.window * 3) / 1000 + 0.5;
  expect(run(three, 1000 / 60)).toEqual([]);
  g.beginMatch();
  // Two more make five: reporting a match does not start the count again.
  expect(run((BATTLE_PROBE.window * 2) / 1000, 1000 / 60)).toEqual(["high"]);
});

it("says which comfort line each window missed", () => {
  const { fastPace, fastP90, fastJank } = BATTLE_PROBE;
  expect(comfortMisses(fastPace, fastP90, fastJank)).toBe(0);
  expect(comfortMisses(fastPace + 1, fastP90, fastJank)).toBe(1);
  expect(comfortMisses(fastPace, fastP90 + 1, fastJank)).toBe(2);
  expect(comfortMisses(fastPace, fastP90, fastJank + 0.01)).toBe(4);
  // 60 fps on average, but one frame in eight late (24 ms): p90 alone.
  const uneven = governor("auto", "low");
  uneven.run(12, (i) => (i % 8 === 7 ? 24 : 15.6));
  expect(uneven.g.comfort).toBe("22");
  // 25 fps misses all three.
  const slow = governor("auto", "low");
  slow.run(12, 40);
  expect(slow.g.comfort).toBe("77");
  // A long match keeps its first windows; nothing is judged off Auto.
  slow.run((COMFORT_WINDOWS + 5) * 4, 40);
  expect(slow.g.comfort).toHaveLength(COMFORT_WINDOWS);
  const manual = governor("low");
  manual.run(20, 40);
  expect(manual.g.comfort).toBe("");
});

it("tells a wiped device from one whose level was only forgotten", () => {
  const data = new Map<string, string>();
  const store = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
  expect(learnedStore(store)).toBe("fresh");
  forgetOlderLearning(store);
  data.set("ea-battle-quality", "high");
  expect(learnedStore(store)).toBe("kept");
  // Settings → Auto again forgets the level, not the mark.
  data.delete("ea-battle-quality");
  expect(learnedStore(store)).toBe("kept");
  data.clear();
  expect(learnedStore(store)).toBe("fresh");
  const blocked = {
    getItem: () => {
      throw new Error("blocked");
    },
  };
  expect(learnedStore(blocked)).toBeUndefined();
});
