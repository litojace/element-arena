import { expect, test, type Page } from "@playwright/test";
import { CHARACTERS, type CharacterId } from "../../packages/shared/src/index";
import {
  openHub,
  openPlayPanel,
  pushUntilBattle,
  createRoom,
  exposeBattleGame,
} from "./helpers";

/**
 * Effect budget: no champion's skills may ask the GPU for much more than
 * the heaviest kit we already ship. Older Android phones lag when skills go
 * off: effects add drawing work their GPU pays for per pixel, on top of the
 * court and fighters (docs/network-performance.md), so a new champion or a
 * reworked skill
 * fails here if it draws about twice the light, smoke or particles of any kit
 * today.
 *
 * Measured as work, not time (this machine draws on the CPU, so frame rates
 * here mean little): the effects engine's own per-frame counts
 * (fx-engine.ts FxFrameStats, read through `?perf=1`). Each champion casts
 * its four skills and its ultimate one at a time at a training dummy that
 * does nothing, with Math.random seeded, and the heaviest frame of each
 * cast counts. Cover is in screens: 1 means sprites as big as the whole
 * battle canvas.
 *
 * If a new kit fails: make its effect lighter (fewer or smaller glows,
 * fewer particles, shorter trails), or, if it really must be heavier, say
 * so in the pull request and raise the limit below on purpose.
 * EFFECT_BUDGET_MEASURE=1 prints every champion's numbers instead.
 *
 * Casts and the fixture's server ticks use unsmoothed rendered-frame
 * timestamps, as the VFX engine does. Phaser's animation delta can run much
 * slower during warm-up, blur or a >200 ms hitch; driving the fixture with
 * that clock would space its bursts too far apart and hide their real peak.
 * Every requested skill/ultimate must also produce a server cast event.
 *
 * A trail (fx.trail) emits at most once a frame, so a slow machine (this
 * container renders at about 12 fps) sees less of a fast trail than a phone
 * at 60 fps. When a kit is near a limit, measure it with fx.trail emitting
 * every interval it missed (a local change, not committed): on 18 Nov 2026
 * Cindrake read 1.3 glow and 2.4 smoke that way, against 0.4 and 1.3 here.
 */
/**
 * About twice the heaviest kit seen in any run on 10 Nov 2026: glow 0.30
 * screens (Sunbara, Pyranda), smoke 0.52 (Cindrake), particles 218
 * (Pyranda). Which frame a run catches varies a cast's peak by up to about
 * 40% (Cindrake's glow measured 0.21 to 0.29), so the margin is wide enough
 * that a faster machine catching the true peak does not fail, and narrow
 * enough that a kit twice as heavy as any we ship does.
 */
const LIMITS = {
  /** Additive glow light, in screens. */
  glowCover: 0.6,
  /** Soft smoke and flame bodies, in screens. */
  softCover: 1,
  /** Live particles (the engine's hard cap is 700). */
  particles: 450,
  /**
   * Points of the shapes drawn on the effect layers (graphics-list/drawn-points.ts):
   * about twice Mossloth's 19,514 of 22 Dec 2026, the heaviest ultimate.
   */
  points: 40_000,
  /**
   * Painted pictures (fire/), in screens: about twice Chestnut Storm's 0.43 of
   * 26 Dec 2026, by far the most (Sunfire Pillar 0.13, any other move 0.08).
   */
  pictureCover: 0.9,
};
/**
 * A basic attack or a skill comes round far more often than an ultimate, so
 * its shapes have their own limit: about twice Pyranda's 5,299, the
 * heaviest of 22 Dec 2026.
 */
const MOVE_POINTS = 11_000;
const MEASURE = !!process.env.EFFECT_BUDGET_MEASURE;
/**
 * A skin collection every caster wears (its id after the champion's, e.g.
 * "sky-pirates"), so a skin's own effects in a fight are measured too
 * (docs/fashion-collections.md, "Legendary signature effects"). None by default: the kits alone.
 */
const SKIN = process.env.EFFECT_BUDGET_SKIN ?? null;
const CHAMPIONS = Object.keys(CHARACTERS) as CharacterId[];
/** Three groups, so CI shards can run them side by side. */
const GROUPS = [0, 1, 2].map((g) => CHAMPIONS.filter((_, i) => i % 3 === g));
/** The three skills, basic attacks held down, then the ultimate. */
const CASTS = ["skill 1", "skill 2", "skill 3", "basic", "ultimate"] as const;
/** The skill slot a cast presses: -1 for the ultimate, -2 for none. */
const slotOf = (cast: (typeof CASTS)[number]) =>
  cast === "ultimate" ? -1 : cast === "basic" ? -2 : CASTS.indexOf(cast);
const CAST_GAP = 1800;
/** After the last cast, until its effects have played out. */
const TAIL = 2500;
/**
 * Where the caster and its dummy stand, with nothing solid between them: a
 * wall there stopped shots at once and kept Live Wire from ever holding
 * anyone, so those moves were measured at next to nothing.
 */
const LANE = { caster: { x: 500, y: 400 }, dummy: { x: 750, y: 400 } };

/**
 * How far a new arena's answers to your inputs start past the last one's.
 * One that started at none left every input unanswered: your own shots were
 * then drawn the longest lead ahead (timeline-lead.ts), and those that landed
 * within it were never seen in flight.
 */
const ANSWERS_ON = 10_000;

/** Wait until the effects have run `ms` of their own time (see above). */
async function effectWait(page: Page, ms: number) {
  const end = await page.evaluate((ms) => (window as any).__clock + ms, ms);
  await page.waitForFunction((end) => (window as any).__clock >= end, end, {
    polling: 50,
    timeout: 60_000 + ms * 20,
  });
}

async function instrument(page: Page) {
  await exposeBattleGame(page, "__perfGame");
  await page.addInitScript(() => {
    localStorage.setItem("ea-perf", "1");
    // The same particles every run (mulberry32).
    let seed = 0x5eed;
    Math.random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
}

type Peak = {
  glowCover: number;
  softCover: number;
  /** Painted pictures' area (fire, rock, water), in screens. */
  pictureCover: number;
  particles: number;
  glows: number;
  /** Points of the shapes drawn (graphics-list/drawn-points.ts). */
  points: number;
};
/** What went over `limits`, in words. */
const overLimits = (label: string, p: Peak, limits: Partial<Peak>) =>
  (Object.keys(limits) as (keyof Peak)[])
    .filter((k) => p[k] > limits[k]!)
    .map(
      (k) =>
        `${label}: ${k} ${Number(p[k]).toFixed(2)} is over the limit ${limits[k]}`,
    );
/**
 * The casts that drew next to nothing: the measurement missed them. The
 * lightest move (Voltkit's basic) draws 204 points.
 */
const unseen = (peaks: Record<string, Peak>, prefix = "") =>
  CASTS.map((cast) => prefix + cast).filter(
    (cast) => !(peaks[cast]?.points >= 100),
  );
/** One line of the printout. */
const peakRow = (label: string, p: Peak) =>
  `${label.padEnd(22)} glow ${p.glowCover.toFixed(2).padStart(6)} scr (${String(p.glows).padStart(3)})  smoke ${p.softCover.toFixed(2).padStart(6)} scr  pictures ${p.pictureCover.toFixed(2).padStart(6)} scr  particles ${String(p.particles).padStart(4)}  points ${String(p.points).padStart(5)}`;

for (const [g, group] of GROUPS.entries())
  test(`every skill stays within the effect budget (group ${g + 1})`, async ({
    browser,
  }) => {
    test.setTimeout(
      60_000 + group.length * (CASTS.length * CAST_GAP + TAIL + 2500) * 4,
    );
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await instrument(page);
      // Measure High, the heaviest level: on Auto a slow machine drops to
      // Low (fewer particles, slower trails) and a kit's real weight hides.
      await page.addInitScript(() => {
        try {
          localStorage.setItem("ea-graphics", "high");
        } catch {}
      });
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      // Each frame, the heaviest effect work so far for the current cast.
      await page.evaluate(() => {
        const w = window as any;
        const game = w.__perfGame;
        w.__peaks = {};
        w.__cast = "";
        // The same unsmoothed frame clock as cosmetic expiry (ms).
        w.__clock = 0;
        const step = game.loop.callback;
        let last: number | undefined;
        game.loop.callback = (time: number, delta: number) => {
          if (last !== undefined) w.__clock += Math.max(0, time - last);
          last = time;
          step(time, delta);
          if (!w.__cast || !w.__arenaPerf) return;
          const s = w.__arenaPerf.fx(),
            points = w.__arenaPerf.points();
          // The champion's heaviest frame (what is judged), and each
          // cast's for the printout (a cast can land a little late).
          for (const key of [w.__cast, w.__skill]) {
            const p = (w.__peaks[key] ??= {
              glowCover: 0,
              softCover: 0,
              pictureCover: 0,
              particles: 0,
              glows: 0,
              points: 0,
            });
            p.glowCover = Math.max(p.glowCover, s.glowCover);
            p.softCover = Math.max(p.softCover, s.softCover);
            p.pictureCover = Math.max(p.pictureCover, s.pictureCover);
            p.particles = Math.max(p.particles, s.particles);
            p.glows = Math.max(p.glows, s.glows);
            p.points = Math.max(p.points, points);
          }
        };
      });
      const results: Record<string, Peak> = {};
      await page.evaluate((s) => ((window as any).__budgetSkin = s), SKIN);
      for (const champion of group) {
        const clear = await page.evaluate(
          async ({ champion, lane, answersOn }) => {
            const w = window as any;
            clearInterval(w.__fight);
            const m = await import("/rooms.ts");
            const a = new m.Arena("PVP123", "duel");
            // Carry on the event numbering: the client skips any event whose
            // id it has already passed, so a fresh count would hide the casts.
            a.serial = w.__arena?.serial ?? 0;
            a.add("me", "Player 1", champion);
            a.add(
              "dummy",
              "Dummy",
              champion === "voltkit" ? "cindrake" : "voltkit",
            );
            a.start();
            a.players[0].ack = (w.__arena?.players[0]?.ack ?? 0) + answersOn;
            a.phase = "playing";
            a.deadline = a.time + 1e6;
            const [me, dummy] = a.players;
            if (w.__budgetSkin)
              me.championLooks = {
                [champion]: { skin: `${champion}-${w.__budgetSkin}`, stage: 3 },
              };
            Object.assign(me, lane.caster);
            Object.assign(dummy, lane.dummy);
            w.__arena = a;
            w.__seenCasts = [];
            w.__pending = -2;
            let tick = 0;
            const start = w.__clock;
            // The arena keeps effect time: a slow machine runs the ticks it
            // missed (an interval that only fires a few times a second would
            // stretch every cast, and a later cast would land in an earlier
            // one's channel and be refused, so it was never measured).
            w.__fight = setInterval(() => {
              const before = tick,
                due = Math.min(
                  tick + 8,
                  Math.floor((w.__clock - start) / (1000 / 30)) + 1,
                );
              // A cast waits for a tick: in effect time an interval may run
              // none (the clock moves only with frames), and a cast taken then
              // was lost.
              while (tick < due) {
                tick++;
                const cast = w.__pending;
                w.__pending = -2;
                me.hp = Math.max(me.hp, 500);
                dummy.hp = Math.max(dummy.hp, 500);
                // The ultimate is the last skill slot, cast with a full meter
                // (an "ultimate" input field would be ignored: nothing was cast).
                if (cast === -1) me.ult = 100;
                a.submit(me, {
                  ...m.blankInput(),
                  seq: me.ack + 1,
                  aimX: dummy.x,
                  aimY: dummy.y,
                  skill: cast >= 0 ? cast : cast === -1 ? m.ULT_SLOT : -1,
                  basic: !!w.__basic,
                });
                // The dummy stands still and casts nothing.
                a.submit(dummy, { ...m.blankInput(), seq: dummy.ack + 1 });
                const serial = a.serial;
                a.tick();
                for (const e of a.events)
                  if (e.id > serial && e.kind === "cast" && e.owner === me.id)
                    w.__seenCasts.push(e.abilityId);
              }
              // One snapshot per tick, as production sends them (30 Hz).
              if (tick === before) return;
              w.__snap = m.packSnapshot(a.snapshot());
              w.__push();
            }, 1000 / 30);
            return a.lineClear(me, dummy);
          },
          { champion, lane: LANE, answersOn: ANSWERS_ON },
        );
        expect(clear, `${champion}: nothing solid before the dummy`).toBe(true);
        // The new fighter's art loads first (not measured), and the arena
        // runs its first ticks.
        await effectWait(page, 2500);
        for (const cast of CASTS) {
          await page.evaluate(
            ([champion, label, slot]) => {
              const w = window as any;
              w.__cast = champion;
              w.__skill = label;
              w.__pending = slot;
              w.__basic = label.endsWith("basic");
            },
            [champion, `${champion} ${cast}`, slotOf(cast)] as const,
          );
          await effectWait(page, CAST_GAP);
        }
        // The last effects finish, still counted for this champion.
        await effectWait(page, TAIL);
        await page.evaluate(() => ((window as any).__cast = ""));
        const castCoverage = await page.evaluate(async (champion) => {
          const m = await import("/rooms.ts"),
            w = window as any;
          const { basic, skills } = m.CHARACTERS[champion];
          return [basic, ...skills].map((a: any) => ({
            id: a.id,
            seen: w.__seenCasts.includes(a.id),
          }));
        }, champion);
        expect(
          castCoverage.filter((a: any) => !a.seen),
          `${champion}: every move was actually cast`,
        ).toEqual([]);
        Object.assign(
          results,
          await page.evaluate(() => (window as any).__peaks),
        );
        await page.evaluate(() => ((window as any).__peaks = {}));
      }
      const rows = Object.entries(results).map(([k, p]) => peakRow(k, p));
      console.log(`EFFECT_BUDGET group ${g + 1}\n${rows.join("\n")}`);
      if (!MEASURE) {
        const over = Object.entries(results).flatMap(([label, p]) => {
          if (group.includes(label as CharacterId))
            return overLimits(label, p, LIMITS);
          return label.endsWith("ultimate")
            ? []
            : overLimits(label, p, { points: MOVE_POINTS });
        });
        expect(over, "effects heavier than any kit we ship").toEqual([]);
      }
      expect(
        group.flatMap((champion) => unseen(results, `${champion} `)),
        "casts whose effects were never seen",
      ).toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

/**
 * Four-player free-for-all: the per-champion limits above judge one kit
 * at a time, but in a free-for-all four kits go off together, and on
 * 18 Nov 2026 the only battles that still stuttered on a phone were
 * four-player ones (arena-perf reports). The four heaviest kits measured
 * on 19 Nov 2026 (glow cover and count, particles) each cast the same
 * skill on the same tick, ultimates last, aimed across one another so the
 * effects overlap, and the heaviest frame counts.
 *
 * When a new or reworked kit measures heavier than one of these in the
 * per-champion test, put it in their place.
 */
const SQUADS: Record<string, CharacterId[]> = {
  "four heavy kits": ["pyranda", "cindrake", "mystowl", "sunbara"],
  // The heaviest in shapes drawn (22 Dec 2026).
  "the four most drawn kits": ["mossloth", "tidefin", "pyranda", "glacelle"],
};
/**
 * About twice the heaviest seen on 20 Nov 2026, casts spaced in effect
 * time: glow 1.03 to 1.23 screens (1.23 with the CPU slowed 4x), smoke 0.87
 * to 1.15, particles 382 to 583. Twice that is past the engine's hard cap
 * of 700 particles, so the cap is the particle limit. Points of shapes: 56,128
 * on 22 Dec 2026, the four most drawn kits together. Painted pictures: 0.67
 * screens on 26 Dec 2026, Pyranda and Cindrake together.
 */
const FFA_LIMITS = {
  glowCover: 2.6,
  softCover: 2.9,
  particles: 700,
  points: 100_000,
  pictureCover: 1.4,
};

for (const [name, squad] of Object.entries(SQUADS))
  test(`${name} at once stay within the free-for-all budget`, async ({
    browser,
  }) => {
    test.setTimeout(60_000 + (CASTS.length * CAST_GAP + TAIL + 4000) * 4);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await instrument(page);
      await page.addInitScript(() => {
        try {
          localStorage.setItem("ea-graphics", "high");
        } catch {}
      });
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("pvp", { mode: "ffa", phase: "playing" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      await page.evaluate(() => {
        const w = window as any;
        const game = w.__perfGame;
        w.__peak = {
          glowCover: 0,
          softCover: 0,
          pictureCover: 0,
          particles: 0,
          glows: 0,
          points: 0,
        };
        w.__peaks = {};
        w.__cast = "";
        // Unsmoothed frame time, as in the per-champion test above.
        w.__clock = 0;
        const step = game.loop.callback;
        let last: number | undefined;
        game.loop.callback = (time: number, delta: number) => {
          if (last !== undefined) w.__clock += Math.max(0, time - last);
          last = time;
          step(time, delta);
          if (!w.__cast || !w.__arenaPerf) return;
          const s = w.__arenaPerf.fx(),
            points = w.__arenaPerf.points();
          for (const p of [
            w.__peak,
            (w.__peaks[w.__cast] ??= {
              glowCover: 0,
              softCover: 0,
              pictureCover: 0,
              particles: 0,
              glows: 0,
              points: 0,
            }),
          ]) {
            p.glowCover = Math.max(p.glowCover, s.glowCover);
            p.softCover = Math.max(p.softCover, s.softCover);
            p.pictureCover = Math.max(p.pictureCover, s.pictureCover);
            p.particles = Math.max(p.particles, s.particles);
            p.glows = Math.max(p.glows, s.glows);
            p.points = Math.max(p.points, points);
          }
        };
      });
      await page.evaluate(
        async ({ squad, answersOn }) => {
          const w = window as any;
          clearInterval(w.__fight);
          const m = await import("/rooms.ts");
          const a = new m.Arena("PVP123", "ffa");
          a.serial = w.__arena?.serial ?? 0;
          squad.forEach((c, i) =>
            a.add(i ? `p${i + 1}` : "me", `Player ${i + 1}`, c),
          );
          a.start();
          a.players[0].ack = (w.__arena?.players[0]?.ack ?? 0) + answersOn;
          a.phase = "playing";
          a.deadline = a.time + 1e6;
          // A tight square in the middle of the court; each aims at the
          // opposite corner, so every effect crosses the middle.
          const spots = [
            [650, 350],
            [900, 350],
            [900, 550],
            [650, 550],
          ];
          a.players.forEach((p: any, i: number) => {
            [p.x, p.y] = spots[i];
          });
          w.__arena = a;
          w.__seenCasts = [];
          w.__pending = -2;
          let tick = 0;
          // The arena keeps effect time, and a cast waits for a tick (see the
          // per-champion test).
          const start = w.__clock;
          w.__fight = setInterval(() => {
            const before = tick,
              due = Math.min(
                tick + 8,
                Math.floor((w.__clock - start) / (1000 / 30)) + 1,
              );
            while (tick < due) {
              tick++;
              const cast = w.__pending;
              w.__pending = -2;
              a.players.forEach((p: any, i: number) => {
                p.hp = Math.max(p.hp, 500);
                // Nobody's skill may be refused by another's stun or silence:
                // every kit's effect must be seen.
                p.statuses = [];
                if (cast === -1) p.ult = 100;
                const [x, y] = spots[(i + 2) % 4];
                a.submit(p, {
                  ...m.blankInput(),
                  seq: p.ack + 1,
                  aimX: x,
                  aimY: y,
                  skill: cast >= 0 ? cast : cast === -1 ? m.ULT_SLOT : -1,
                  basic: !!w.__basic,
                });
              });
              const serial = a.serial;
              a.tick();
              for (const e of a.events)
                if (e.id > serial && e.kind === "cast")
                  w.__seenCasts.push(`${e.owner}:${e.abilityId}`);
            }
            if (tick === before) return;
            w.__snap = m.packSnapshot(a.snapshot());
            w.__push();
          }, 1000 / 30);
        },
        { squad, answersOn: ANSWERS_ON },
      );
      // The four fighters' art loads first (not measured), and the arena runs
      // its first ticks.
      await effectWait(page, 4000);
      for (const cast of CASTS) {
        await page.evaluate(
          ([label, slot]) => {
            const w = window as any;
            w.__cast = label;
            w.__pending = slot;
            w.__basic = label === "basic";
          },
          [cast, slotOf(cast)] as const,
        );
        await effectWait(page, CAST_GAP);
      }
      await effectWait(page, TAIL);
      const castCoverage = await page.evaluate(async () => {
        const m = await import("/rooms.ts"),
          w = window as any;
        return w.__arena.players.flatMap((p: any) =>
          [m.CHARACTERS[p.character].basic, ...m.CHARACTERS[p.character].skills]
            .map((a: any) => `${p.id}:${a.id}`)
            .filter((id: string) => !w.__seenCasts.includes(id)),
        );
      });
      expect(
        castCoverage,
        "all four fighters actually cast every move",
      ).toEqual([]);
      const { peak, peaks } = await page.evaluate(() => {
        const w = window as any;
        w.__cast = "";
        clearInterval(w.__fight);
        return {
          peak: w.__peak as Peak,
          peaks: w.__peaks as Record<string, Peak>,
        };
      });
      console.log(
        `EFFECT_BUDGET ffa ${squad.join(" + ")}\n${[
          peakRow("all four", peak),
          ...Object.entries(peaks).map(([k, p]) => peakRow(`all four ${k}`, p)),
        ].join("\n")}`,
      );
      if (!MEASURE)
        expect(
          overLimits("all four", peak, FFA_LIMITS),
          "four kits together heavier than the free-for-all budget",
        ).toEqual([]);
      expect(unseen(peaks), "casts whose effects were never seen").toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
