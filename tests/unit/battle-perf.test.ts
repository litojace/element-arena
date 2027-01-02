import { SCRIPT_KINDS } from "../../apps/client/src/perf/longest-frames";
import { describe, expect, it } from "vitest";
import {
  BattlePerfMeter,
  appShell,
  deviceModel,
  perfMode,
} from "../../apps/client/src/battle-perf";
import { shownObjects } from "../../apps/client/src/battle/shown-objects";
import { battlePerfSchema } from "../../packages/shared/src/connection";

function feed(
  m: BattlePerfMeter,
  seconds: number,
  step: (i: number) => number,
  live = true,
) {
  let t = (m as any).__t ?? 0;
  for (let i = 0, start = t; t - start < seconds * 1000; i++) {
    t += step(i);
    m.frame(t, live);
  }
  (m as any).__t = t;
}

describe("battle performance meter", () => {
  it("measures a smooth device", () => {
    const m = new BattlePerfMeter();
    feed(m, 20, () => 1000 / 60);
    const s = m.summary();
    expect(s.fps).toBeCloseTo(60, 0);
    expect(s.seconds).toBeCloseTo(20, 0);
    expect(s.jank).toBe(0);
  });

  it("counts the stutter after skills by time", () => {
    const m = new BattlePerfMeter();
    // Half a second of 25 fps every 2 s: a quarter of the time.
    let t = 0;
    feed(m, 20, () => {
      const step = t % 2000 < 500 ? 40 : 1000 / 60;
      t += step;
      return step;
    });
    const s = m.summary();
    expect(s.jank).toBeGreaterThan(0.2);
    expect(s.jank).toBeLessThan(0.3);
    expect(s.frameP95).toBe(40);
  });

  it("counts stalls, and leaves out pauses and anything outside live play", () => {
    const m = new BattlePerfMeter();
    // A 900 ms stall every 50 frames: counted, and in the stutter.
    feed(m, 10, (i) => (i % 50 === 0 ? 900 : 1000 / 60));
    const stalls = m.summary();
    expect(stalls.fps).toBeCloseTo(60, 0);
    expect(stalls.stalls).toBeGreaterThan(3);
    expect(stalls.jank).toBeGreaterThan(0.3);
    // A device that slept (a 30 s gap) and time outside live play: left out.
    m.reset();
    feed(m, 10, (i) => (i === 100 ? 30_000 : 1000 / 60));
    feed(m, 10, () => 100, false);
    const s = m.summary();
    expect(s.seconds).toBeLessThan(11);
    expect(s.stalls).toBe(0);
    expect(s.jank).toBe(0);
  });

  it("hears from the slowest phones too (4 fps)", () => {
    const m = new BattlePerfMeter();
    feed(m, 30, () => 260);
    const s = m.summary();
    expect(s.seconds).toBeGreaterThan(29);
    expect(s.fps).toBeCloseTo(3.8, 1);
    expect(s.stalls).toBe(s.frames);
    expect(s.jank).toBe(1);
  });

  it("shows the last second on its own (the overlay)", () => {
    const m = new BattlePerfMeter();
    feed(m, 10, () => 1000 / 60);
    feed(m, 2, () => 40);
    expect(m.summary(1000).fps).toBe(25);
    expect(m.summary().fps).toBeCloseTo(60, 0);
  });

  it("keeps bounded memory in a long match", () => {
    const m = new BattlePerfMeter();
    feed(m, 15 * 60, () => 1000 / 60);
    expect(m.summary().frames).toBeLessThanOrEqual(40_000);
    m.reset();
    expect(m.summary().frames).toBe(0);
  });

  it("produces a report the server accepts", () => {
    const m = new BattlePerfMeter();
    feed(m, 12, () => 20);
    const report = {
      ...m.summary(),
      quality: "low",
      setting: "auto",
      density: 1.5,
      memory: 2,
      cores: 8,
    };
    expect(battlePerfSchema.safeParse(report).success).toBe(true);
    // Where Auto started the match, and why (battle-quality.ts).
    expect(
      battlePerfSchema.safeParse({
        ...report,
        start: "medium",
        startWhy: "android",
      }).success,
    ).toBe(true);
    expect(
      battlePerfSchema.safeParse({ ...report, startWhy: "hunch" }).success,
    ).toBe(false);
    // Each window's verdict on Auto: digits only.
    const auto = { ...report, comfort: "0074" };
    expect(battlePerfSchema.safeParse(auto).success).toBe(true);
    for (const comfort of ["", "8", "someone", "0".repeat(301)])
      expect(battlePerfSchema.safeParse({ ...auto, comfort }).success).toBe(
        false,
      );
    // Nothing unexpected (like a name) gets through.
    expect(
      battlePerfSchema.safeParse({ ...report, name: "someone" }).success,
    ).toBe(false);
  });
});

describe("the report's detail", () => {
  it("shows how the match changed over time, 15 s at a time", () => {
    const m = new BattlePerfMeter();
    feed(m, 30, () => 1000 / 60);
    // Then the phone slows down (heat): 30 s at 30 fps, a third janky.
    feed(m, 30, (i) => (i % 3 === 0 ? 50 : 25));
    const d = m.detail();
    expect(d.sliceFps).toHaveLength(4);
    expect(d.sliceFps[0]).toBeCloseTo(60, 0);
    expect(d.sliceFps[3]).toBeLessThan(40);
    expect(d.sliceJank[0]).toBe(0);
    expect(d.sliceJank[3]).toBeGreaterThan(0.4);
  });

  it("tells our own work from the frame's length", () => {
    const m = new BattlePerfMeter();
    let t = 0;
    // 40 ms frames with only 6 ms of our work: the graphics chip's pace.
    for (let i = 0; i < 400; i++) m.frame((t += 40), true, { work: 6 });
    const d = m.detail();
    expect(d.workP50).toBe(6);
    expect(d.workP95).toBe(6);
    expect(m.summary().frameP95).toBe(40);
  });

  it("says what the scene held in its slowest frames", () => {
    const m = new BattlePerfMeter();
    let t = 0;
    for (let i = 0; i < 1000; i++) {
      const heavy = i % 20 === 0;
      m.frame((t += heavy ? 60 : 1000 / 60), true, {
        glow: heavy ? 1.2 : 0.1,
        soft: heavy ? 0.5 : 0.05,
        particles: heavy ? 300 : 20,
        shown: heavy ? 400 : 150,
        phase: i < 500 ? 1 : 2,
        attacks: heavy ? "nightfall,pounce" : "",
      });
    }
    const d = m.detail();
    expect(d.glowP50).toBe(0.1);
    expect(d.glowSlow).toBe(1.2);
    expect(d.particlesP50).toBe(20);
    expect(d.particlesSlow).toBe(300);
    expect(d.shownP50).toBe(150);
    expect(d.shownSlow).toBe(400);
    expect(d.attacksSlow).toEqual(
      expect.arrayContaining(["nightfall", "pounce"]),
    );
    expect(d.phases?.map((p) => p.phase)).toEqual([1, 2]);
    expect(d.phases?.[0].fps).toBeLessThan(60);
  });

  it("leaves out what it never saw (a duel has no phases or attacks)", () => {
    const m = new BattlePerfMeter();
    feed(m, 12, () => 20);
    const d = m.detail();
    expect(d.phases).toBeUndefined();
    expect(d.attacksSlow).toBeUndefined();
    expect(d.workP95).toBeUndefined();
    m.reset();
    expect(m.detail().sliceFps).toEqual([]);
  });

  it("says where the game ran and which phone, coarsely", () => {
    expect(appShell("ios", false)).toBe("ios-app");
    expect(appShell("android", false)).toBe("android-app");
    expect(appShell(undefined, true)).toBe("pwa");
    expect(appShell(undefined, false)).toBe("web");
    expect(
      deviceModel(
        { model: "iPhone12,1", osVersion: "18.2" },
        { width: 414, height: 896, dpr: 2 },
      ),
    ).toEqual({ model: "iPhone12,1", osVersion: "18.2", screen: "896x414@2" });
    // Nothing odd gets through.
    expect(deviceModel({ model: "<script>" }, undefined)).toEqual({});
  });

  it("is accepted by the server with every new field", () => {
    const m = new BattlePerfMeter();
    let t = 0;
    for (let i = 0; i < 1200; i++)
      m.frame((t += i % 10 ? 17 : 45), true, {
        work: 5,
        glow: 0.3,
        soft: 0.1,
        particles: 40,
        shown: 180,
        phase: 1 + (i > 600 ? 1 : 0),
        attacks: "nightfall",
      });
    const report = {
      ...m.summary(),
      ...m.detail(),
      quality: "low",
      setting: "low",
      density: 1.5,
      shell: appShell("ios", false),
      ...deviceModel(
        { model: "iPhone12,1", osVersion: "18.2" },
        { width: 414, height: 896, dpr: 2 },
      ),
    };
    const parsed = battlePerfSchema.safeParse(report);
    expect(parsed.error?.issues ?? []).toEqual([]);
    // Apps 1.0 and 1.1 send the whole list's length instead.
    const { shownP50, shownSlow, ...older } = report;
    expect([shownP50, shownSlow]).toEqual([180, 180]);
    expect(
      battlePerfSchema.safeParse({
        ...older,
        objectsP50: 375,
        objectsSlow: 398,
      }).success,
    ).toBe(true);
  });

  it("counts only the objects that show, however many wait hidden", () => {
    const camera = {} as Phaser.Cameras.Scene2D.Camera;
    const object = (shows: boolean) => ({ willRender: () => shows });
    const showing = [object(true), object(true), object(true)];
    const pool = Array.from({ length: 200 }, () => object(false));
    expect(shownObjects([...showing, ...pool], camera)).toBe(3);
  });
});

describe("late echoes from the meter", () => {
  it("counts them, of skills, the longest wait, and goes in the report", async () => {
    const { NetMeter } = await import("../../apps/client/src/battle-perf");
    const m = new NetMeter();
    expect(m.summary().lateEchoes).toBeUndefined();
    m.lateEcho(420, true);
    m.lateEcho(910.6, false);
    m.lateEcho(Number.NaN, true);
    const s = m.summary();
    expect([s.lateEchoes, s.lateEchoSkill, s.lateEchoMax]).toEqual([2, 1, 911]);
    const report = {
      ...new BattlePerfMeter().summary(),
      ...s,
      quality: "high" as const,
      setting: "auto" as const,
      density: 1.5,
    };
    expect(battlePerfSchema.safeParse(report).error?.issues ?? []).toEqual([]);
    m.reset();
    expect(m.summary().lateEchoes).toBeUndefined();
  });
});

describe("the longest frames in the report", () => {
  /** 60 fps from `t`, `ms` long; returns when it ended. */
  const play = (m: BattlePerfMeter, t: number, ms: number) => {
    const end = t + ms;
    for (; t < end; t += 16) m.frame(t, true, { work: 4 });
    return t;
  };
  it("says when they came, longest first, and at most three", () => {
    const m = new BattlePerfMeter();
    let t = play(m, 1000, 10_000);
    for (const stall of [80, 400, 60, 120]) {
      t += stall - 16;
      m.frame(t, true, { work: 7 });
      t = play(m, t + 16, 5000);
    }
    const frames = m.detail().longFrames!;
    expect(frames.map((f) => f.ms)).toEqual([400, 120, 80]);
    expect(frames[0].at).toBeCloseTo(15.5, 0);
    expect(frames[2].at).toBeCloseTo(10, 0);
    expect(frames[0].work).toBe(7);
    // No long animation frames here (Node): nothing claimed about them.
    expect(frames[0].main).toBeUndefined();
  });
  it("says nothing about a match without one", () => {
    const m = new BattlePerfMeter();
    play(m, 0, 20_000);
    expect(m.detail().longFrames).toBeUndefined();
  });
  it("counts slow frames near your skill, near a hit on you and near neither", () => {
    const m = new BattlePerfMeter();
    let t = play(m, 1000, 5000);
    m.moment("skill", t);
    m.moment(undefined, t); // an event that is neither
    t += 60 - 16;
    m.frame(t, true, { work: 5 }); // a slow frame as the skill goes off
    t = play(m, t + 16, 1000);
    m.moment("hit", t);
    t += 80 - 16;
    m.frame(t, true, { work: 5 });
    t = play(m, t + 16, 1000);
    t += 120 - 16;
    m.frame(t, true, { work: 5 }); // long after either
    const d = m.detail();
    expect(d.near!.skill.slow).toBe(1);
    expect(d.near!.hit.slow).toBe(1);
    expect(d.near!.neither.slow).toBe(1);
    expect(d.near!.skill.seconds).toBeCloseTo(0.3, 1);
    expect(d.near!.hit.seconds).toBeCloseTo(0.3, 1);
    const { skill, hit, neither } = d.near!;
    expect(skill.seconds + hit.seconds + neither.seconds).toBeCloseTo(
      m.summary().seconds,
      0,
    );
    expect(d.longFrames!.map((f) => f.near)).toEqual([
      "neither",
      "hit",
      "skill",
    ]);
    m.reset();
    expect(m.detail().near).toBeUndefined();
  });
  it("says how much of the slowest frames was our own step", () => {
    const m = new BattlePerfMeter();
    let t = play(m, 0, 3000);
    for (let i = 0; i < 12; i++) m.frame((t += 40), true, { work: 31 });
    expect(m.detail().workSlow).toBe(31);
    expect(m.detail().workP50).toBe(4);
  });
  it("numbers the matches since the game was opened, a paused one once", () => {
    const m = new BattlePerfMeter();
    m.reset(); // the scene is made
    play(m, 0, 2000);
    m.frame(2100, false); // between rounds
    play(m, 5000, 2000);
    expect(m.detail().sessionMatch).toBe(1);
    m.reset(); // reported
    m.reset(); // the next scene is made
    play(m, 9000, 2000);
    expect(m.detail().sessionMatch).toBe(2);
    expect(m.detail().longFrames).toBeUndefined();
  });
  const base = () => ({
    ...new BattlePerfMeter().summary(),
    quality: "low" as const,
    setting: "auto" as const,
    density: 1.25,
  });
  it("is accepted by the server with every kind of script, and may be missing", () => {
    for (const by of [...SCRIPT_KINDS, "other"])
      expect(
        battlePerfSchema.safeParse({
          ...base(),
          sessionMatch: 1,
          reducedMotion: false,
          workSlow: 4.2,
          near: {
            skill: { seconds: 12.5, slow: 9 },
            hit: { seconds: 6, slow: 0 },
            neither: { seconds: 80, slow: 12 },
          },
          longFrames: [
            {
              at: 3.2,
              ms: 412,
              work: 390,
              main: 405,
              blocked: 355,
              script: 398,
              render: 5,
              by,
            },
            { at: 9, ms: 61 },
          ],
        }).error?.issues ?? [],
      ).toEqual([]);
    expect(battlePerfSchema.safeParse(base()).success).toBe(true);
  });
  it("takes nothing else along (a script's address or name)", () => {
    const longFrames = [{ at: 1, ms: 60, sourceURL: "https://example.com" }];
    expect(battlePerfSchema.safeParse({ ...base(), longFrames }).success).toBe(
      false,
    );
  });
});

describe("late echoes in the report", () => {
  // The schema takes the late-echo counts before any client sends them
  // (the server ships first: a .strict() schema drops a whole report with
  // a key it does not know).
  const base = () => ({
    ...new BattlePerfMeter().summary(),
    quality: "high" as const,
    setting: "auto" as const,
    density: 1.5,
  });
  it("accepts the counts and the longest wait", () => {
    const r = { ...base(), lateEchoes: 3, lateEchoSkill: 2, lateEchoMax: 940 };
    expect(battlePerfSchema.safeParse(r).error?.issues ?? []).toEqual([]);
  });
  it("still works without them, as older clients send it", () => {
    expect(battlePerfSchema.safeParse(base()).success).toBe(true);
  });
  it("keeps them bounded and whole", () => {
    for (const bad of [
      { lateEchoes: -1 },
      { lateEchoes: 1.5 },
      { lateEchoSkill: 100_001 },
      { lateEchoMax: 60_001 },
      { lateEchoMax: -1 },
    ])
      expect(battlePerfSchema.safeParse({ ...base(), ...bad }).success).toBe(
        false,
      );
  });
  it("still turns away keys it does not know", () => {
    expect(
      battlePerfSchema.safeParse({ ...base(), lateEchoes: 1, lateEcho: 1 })
        .success,
    ).toBe(false);
  });
});

describe("perf mode", () => {
  it("turns on with ?perf=1 only", () => {
    expect(perfMode("?perf=1")).toBe(true);
    expect(perfMode("?a=2&perf=1")).toBe(true);
    expect(perfMode("?perf=10")).toBe(false);
    expect(perfMode("")).toBe(false);
  });
});

describe("network meter", () => {
  it("summarises round trips, snapshot gaps, corrections and skill waits", async () => {
    const { NetMeter } = await import("../../apps/client/src/battle-perf");
    const m = new NetMeter();
    for (const ms of [40, 42, 45, 50, 120]) m.rtt(ms);
    // A minute of snapshots on time (every 67 ms), with one late in ten.
    let t = 0;
    for (let i = 0; i < 900; i++) {
      t += i % 10 === 0 ? 180 : 67;
      m.snapshot(t, true);
    }
    for (const px of [2, 3, 6, 12, 30]) m.correction(px);
    for (const ms of [90, 100, 110]) m.confirmed(ms);
    const s = m.summary();
    expect(s.rttP50).toBe(45);
    expect(s.rttP95).toBe(120);
    expect(s.snapLate).toBeCloseTo(0.1, 2);
    expect(s.snapGapP95).toBe(180);
    // Three corrections over 4 px in about 1.2 minutes.
    expect(s.corrections).toBeGreaterThan(2);
    expect(s.corrections).toBeLessThan(3);
    expect(s.correctionMax).toBe(30);
    expect(s.confirmP50).toBe(100);
  });

  it("ignores pauses and anything outside live play", async () => {
    const { NetMeter } = await import("../../apps/client/src/battle-perf");
    const m = new NetMeter();
    m.snapshot(0, true);
    m.snapshot(67, true);
    m.snapshot(10_000, true); // a background tab: not a late snapshot
    m.snapshot(10_067, false);
    m.snapshot(10_500, true);
    m.snapshot(10_567, true);
    expect(m.summary().snapLate).toBe(0);
    m.reset();
    expect(m.summary()).toEqual({
      hitTraceVersion: 1,
      rttP50: 0,
      rttP95: 0,
      snapGapP95: 0,
      snapLate: 0,
      corrections: 0,
      correctionMax: 0,
      confirmP50: 0,
      correctionsHit: 0,
      correctionsStatus: 0,
      correctionsMove: 0,
      correctionsOther: 0,
      correctionsResidual: 0,
      hitsFar: 0,
      hitGapMax: 0,
      snapGapMax: 0,
      correctionP50: 0,
      holds: 0,
      holdMax: 0,
      inputHz: 0,
    });
  });

  it("counts Wi-Fi holds, the input clock, the worst snapshot gap and a typical jump", async () => {
    const { NetMeter } = await import("../../apps/client/src/battle-perf");
    const m = new NetMeter();
    // One minute of live play, 30 inputs a second.
    for (let t = 0; t <= 60_000; t += 1000 / 15) m.snapshot(t, true);
    for (let i = 0; i < 1800; i++) m.input();
    m.snapshot(60_000 + 400, true); // one snapshot 400 ms late
    // Two holds: 1-2-3 ticks, then 2; a hold is counted once.
    for (const held of [0, 1, 2, 3, 0, 0, 2, 0]) m.held(held);
    for (const px of [9, 9, 10, 30]) m.correction(px, "other");
    const s = m.summary();
    expect(s.holds).toBeCloseTo(2, 0);
    expect(s.holdMax).toBe(3);
    expect(s.inputHz).toBeCloseTo(30, 0);
    expect(s.snapGapMax).toBe(400);
    expect(s.correctionP50).toBe(10);
  });

  it("names the connection only where the browser says, coarsely", async () => {
    const { connectionKind } =
      await import("../../apps/client/src/battle-perf");
    expect(connectionKind(undefined)).toEqual({});
    expect(connectionKind({ type: "wifi", effectiveType: "4g" })).toEqual({
      link: "wifi",
      linkSpeed: "4g",
    });
    expect(connectionKind({ type: "cellular" })).toEqual({ link: "cellular" });
    expect(connectionKind({ type: "wimax", effectiveType: "5g" })).toEqual({
      link: "other",
    });
  });

  it("counts each correction's cause and the hits that looked like a miss", async () => {
    const { NetMeter, HIT_GAP_PX } =
      await import("../../apps/client/src/battle-perf");
    const m = new NetMeter();
    // One minute of live play.
    for (let t = 0; t <= 60_000; t += 67) m.snapshot(t, true);
    m.correction(30, "hit");
    m.correction(12, "status");
    m.correction(9, "other");
    m.correction(3, "other"); // under 4 px: not a correction
    m.hitGap(5);
    m.hitGap(HIT_GAP_PX + 1);
    m.hitGap(80);
    const s = m.summary();
    expect(s.corrections).toBeCloseTo(3, 0);
    expect(s.correctionsHit).toBeCloseTo(1, 0);
    expect(s.correctionsStatus).toBeCloseTo(1, 0);
    expect(s.correctionsOther).toBeCloseTo(1, 0);
    expect(s.correctionsMove).toBe(0);
    expect(s.hitsFar).toBe(2);
    expect(s.hitGapMax).toBe(80);
  });

  it("reports how far hit corrections land from their designed push", async () => {
    const { NetMeter } = await import("../../apps/client/src/battle-perf");
    const m = new NetMeter();
    for (let t = 0; t <= 60_000; t += 67) m.snapshot(t, true);
    expect(m.summary().correctionsResidual).toBe(0);
    expect(m.summary().correctionResidualMax).toBeUndefined();
    m.correction(20, "hit", 0); // exactly the knockback
    m.correction(26, "hit", 9); // 9 px the phone got wrong
    m.correction(60, "hit"); // a pull: push unknown, left out
    m.correction(30, "status", 30); // not a hit: no residual
    m.correction(3, "hit", 3); // under 4 px: not a correction
    const s = m.summary();
    expect(s.correctionsHit).toBeCloseTo(3, 0);
    expect(s.correctionsResidual).toBeCloseTo(1, 0);
    expect(s.correctionResidualP50).toBe(9);
    expect(s.correctionResidualMax).toBe(9);
    m.reset();
    expect(m.summary().correctionResidualMax).toBeUndefined();
  });

  it("names the device coarsely and the build", async () => {
    const { deviceKind, BUILD } =
      await import("../../apps/client/src/battle-perf");
    const iphone =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1";
    expect(deviceKind(iphone, 5, true)).toEqual({ os: "ios", app: true });
    // An iPad says it is a Mac, but has a touch screen.
    const ipad =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15";
    expect(deviceKind(ipad, 5, false).os).toBe("ios");
    expect(deviceKind(ipad, 0, false).os).toBe("mac");
    expect(
      deviceKind("Mozilla/5.0 (Linux; Android 15; Pixel 9)", 5, false).os,
    ).toBe("android");
    expect(
      deviceKind("Mozilla/5.0 (Windows NT 10.0; Win64; x64)", 0, false).os,
    ).toBe("windows");
    // Not built by Vite here: "dev".
    expect(BUILD).toMatch(/^[a-z0-9-]{1,16}$/);
  });

  it("is accepted by the server with or without the network numbers", async () => {
    const { NetMeter, BattlePerfMeter } =
      await import("../../apps/client/src/battle-perf");
    const perf = new BattlePerfMeter();
    let t = 0;
    for (let i = 0; i < 800; i++) perf.frame((t += 16.7), true);
    const base = {
      ...perf.summary(),
      quality: "high",
      setting: "auto",
      density: 1.5,
      cores: 4,
    };
    expect(battlePerfSchema.safeParse(base).success).toBe(true);
    expect(
      battlePerfSchema.safeParse({ ...base, ...new NetMeter().summary() })
        .success,
    ).toBe(true);
    // Everything main.ts sends at the end of a match.
    const full = {
      ...base,
      ...new NetMeter().summary(),
      ping: 65,
      lead: 205,
      os: "ios",
      app: true,
      build: "2f04ba3",
      errors: 0,
      link: "wifi",
      linkSpeed: "4g",
    };
    expect(battlePerfSchema.safeParse(full).success).toBe(true);
    expect(full.frameP99).toBeGreaterThan(0);
    expect(full).toHaveProperty("inputHz");
    // Unknown fields and odd builds are refused, as before.
    expect(battlePerfSchema.safeParse({ ...full, name: "Kai" }).success).toBe(
      false,
    );
    expect(
      battlePerfSchema.safeParse({ ...full, build: "<script>" }).success,
    ).toBe(false);
  });
});
