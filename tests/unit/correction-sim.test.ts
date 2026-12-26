import { describe, expect, it } from "vitest";
import { RULES } from "@arena/shared";
import { simulateCorrections } from "../../scripts/perf/correction-sim";
import { HIT_GAP_PX } from "../../apps/client/src/battle-perf";

// The real server, bot and client prediction over a 67 ms round trip.
describe("your fighter's corrections", () => {
  it("never happen while you only walk", () => {
    const { corrections } = simulateCorrections({
      seconds: 30,
      noBot: true,
      noSkill: true,
      noBasic: true,
    });
    expect(corrections).toEqual([]);
  });

  it("come from hits and statuses in a real fight, not from prediction", () => {
    const { corrections } = simulateCorrections({ seconds: 60 });
    expect(corrections.length).toBeGreaterThan(0);
    const unexplained = corrections.filter((c) => c.cause === "other");
    expect(unexplained).toEqual([]);
  });

  it("from a hit are the hit's designed push and nothing else", () => {
    // Tidefin's needle (20 px) on the court with rocks: a pushed walk that
    // slides along a rock from another spot still matches, because the
    // residual replays your inputs from the un-pushed spot (expected-push.ts).
    const { corrections } = simulateCorrections({
      seconds: 60,
      latency: 43,
      me: "pyranda",
      bot: "tidefin",
    });
    const hits = corrections.filter((c) => c.cause === "hit");
    expect(hits.length).toBeGreaterThan(5);
    expect(hits.every((c) => c.residual !== undefined)).toBe(true);
    expect(hits.filter((c) => c.residual! > 4)).toEqual([]);
  });

  it("do not twitch you every snapshot while a drift pulls you (Radiant Flare)", () => {
    const run = (noCarry: boolean) =>
      simulateCorrections({
        seconds: 60,
        // (Terradon walks into the flares' pull often; a 0.5 s Crest Flare
        // left Cindrake out of it in this replay.)
        me: "terradon",
        bot: "lumoth",
        fullUlt: true,
        noCarry,
      }).corrections.filter(
        (c) => c.cause === "status" && c.detail.includes("lure"),
      ).length;
    // The carry only shows between snapshots: measure it at the old 15 a
    // second, where a pull had two ticks to drift your prediction off.
    const rate = RULES.snapshot;
    (RULES as { snapshot: number }).snapshot = 15;
    let before: number, after: number;
    try {
      before = run(true);
      after = run(false);
    } finally {
      (RULES as { snapshot: number }).snapshot = rate;
    }
    // Measured with a Lumoth casting Radiant Flare whenever it can: about 430
    // before, about 40 after (only entering and leaving the pull); in this
    // replay 94 and 10.
    expect(before).toBeGreaterThan(30);
    expect(after).toBeLessThan(before / 3);
    // At 30 snapshots a second (23 Nov 2026) a pull is corrected every
    // tick: few corrections with the carry (9 in this replay).
    expect(run(false)).toBeLessThan(before / 3);
  });

  it("nudge you less while a taunter on the move holds you (Grudge Thump)", () => {
    // The replay walks you at where the taunter is by then, not at where the
    // snapshot saw it. What is left is the taunter turning, or your reaching it.
    const taunted = (noTaunt: boolean) =>
      [11, 12, 13].flatMap((seed) =>
        simulateCorrections({
          seconds: 120,
          latency: 44,
          me: "voltkit",
          bot: "wombolder",
          level: "easy",
          seed,
          noTaunt,
        }).corrections.filter((c) => c.detail === "taunted"),
      ).length;
    const before = taunted(true);
    expect(before).toBeGreaterThan(60);
    expect(taunted(false)).toBeLessThan(before * 0.65);
  });

  it("do not jump when Wi-Fi holds your inputs for a moment", () => {
    // A phone's uplink that holds 3% of its inputs for 120 ms while you walk
    // and turn (the match reports' "unexplained" jumps, sections 12 and 16).
    // The server used to run your last input again on the held ticks and
    // fold the late ones afterwards: about 8-10 a minute were left, every
    // one a turn during a hold. Now every input is its own step.
    for (const seed of [11, 12, 13]) {
      const { corrections } = simulateCorrections({
        seconds: 60,
        noBot: true,
        noSkill: true,
        noBasic: true,
        jitter: 20,
        stallChance: 0.03,
        stallMs: 120,
        seed,
      });
      expect(corrections).toEqual([]);
    }
  });

  it("do not jump in a free-for-all over held Wi-Fi either", () => {
    const { corrections } = simulateCorrections({
      seconds: 60,
      mode: "ffa",
      bots: 2,
      level: "hard",
      jitter: 20,
      stallChance: 0.03,
      stallMs: 120,
    });
    expect(corrections.length).toBeGreaterThan(0);
    expect(corrections.filter((c) => c.cause === "other")).toEqual([]);
  });
});

// battle-perf hitsFar: "I dodged but still got hit". The phone compared the
// hit with where it drew you one eased lead earlier; that lead still carried
// the previous snapshot's age, so it looked 66-99 ms too far back and most
// hits on a moving fighter read as far (match reports, 20 Nov 2026: about
// 20 a minute in every PvP match).
describe("hits on you as the match report counts them", () => {
  it("are far only when you really were drawn far away", () => {
    for (const [me, bot] of [
      ["mystowl", "coilemur"],
      ["astrabun", "shadopus"],
    ] as const) {
      const { hits } = simulateCorrections({
        seconds: 40,
        latency: 25,
        me,
        bot,
        level: "hard",
      });
      const far = (k: "gap" | "aligned") =>
        hits.filter((h) => h[k] > HIT_GAP_PX).length;
      expect(hits.length).toBeGreaterThan(40);
      // Measured: 0-4 far either way over 120 s; the eased lead read
      // 90-130 of the same hits as far.
      expect(far("gap")).toBeLessThanOrEqual(far("aligned") + 3);
      expect(far("gap")).toBeLessThan(hits.length / 20);
    }
  });
});

// Shots, wind-up rings and zone timers are drawn on your timeline: the
// snapshot's time plus the drawn lead (LocalTimeline). That moment should be
// the one your own fighter is drawn at: when the server runs your newest
// input. Until 8 Dec 2026 it ran 76-84 ms past it on every connection (a
// spark dart drawn 70 px further along than the server had it against you).
describe("your timeline as drawn", () => {
  const ahead = (o: Parameters<typeof simulateCorrections>[0]) =>
    simulateCorrections({ seconds: 30, ...o }).timelineAhead;

  it("is the moment the server runs your newest input", () => {
    for (const latency of [20, 33, 60]) {
      const a = ahead({ latency });
      // Never past your fighter by more than a frame; behind it by at most
      // a tick (your fighter itself is drawn 30 ms behind its newest step).
      expect(a.mean, `${latency} ms`).toBeLessThanOrEqual(8);
      expect(a.mean, `${latency} ms`).toBeGreaterThan(-25);
      expect(a.p95, `${latency} ms`).toBeLessThanOrEqual(17);
    }
  });

  it("stays there over jitter and held Wi-Fi", () => {
    const jitter = ahead({ latency: 45, jitter: 20 }),
      held = ahead({ latency: 33, stallChance: 0.03, stallMs: 120 });
    for (const a of [jitter, held]) {
      expect(a.mean).toBeLessThanOrEqual(8);
      expect(a.mean).toBeGreaterThan(-30);
      expect(a.p95).toBeLessThanOrEqual(17);
    }
  });

  it("the timeline before the fix shows the fault this guards", () => {
    const a = ahead({ latency: 26, oldLead: true });
    expect(a.mean).toBeGreaterThan(60);
    expect(a.p5).toBeGreaterThan(40);
  });
});
