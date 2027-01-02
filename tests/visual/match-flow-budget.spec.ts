import { expect, test, type Page } from "@playwright/test";
import { RULES } from "../../packages/shared/src/index";
import { battlePerfSchema } from "../../packages/shared/src/connection";
import {
  lookShown,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
  createRoom,
  exposeBattleGame,
} from "./helpers";

/**
 * A Mythical pet for each fighter: they draw the most of any pet in a
 * fight (their aura and head sprites, pets/mythic-fx.ts), so the budget
 * holds with the heaviest pets in play.
 */
const MYTHIC_PETS = [
  "pet-quillpup-cometking",
  "pet-shellkin-leviathan",
  "pet-sproutling-aurora",
  "pet-quillpup-voidhowler",
];

/**
 * A match in its real order — dressed fighters from the first snapshot, the
 * briefing, then the fight — must not make an older phone work harder than
 * it has to while players fight:
 *
 * - every fighter's art (skins too) is loaded by the end of the briefing:
 *   none loads mid-fight (each load stalls the frame it lands in);
 * - the page's layout is barely read per frame: a read after a style
 *   change forces the browser to lay the page out again (an off-screen
 *   fighter's nameplate once did that every frame);
 * - the page does not keep growing during the fight, and the scene is back
 *   to its size once a bout's effects have ended, after a second bout too;
 * - when the match ends, one performance report goes to the server
 *   ("battle-perf", battle-perf.ts), and it is valid.
 *
 * In Poster: its HUD is the one players' phones lay out and read.
 *
 * Counted, not timed: this machine draws on the CPU. A scenario that
 * swaps fighters in mid-fight would load art mid-fight by design, so the
 * room is dressed before the battle opens.
 */
/**
 * The game's own layout reads per live frame. Nameplates measure once and
 * cache, so this is about 0; a read every frame (the bug this guards
 * against) is 1 or more at any frame rate.
 */
const MAX_LAYOUT_READS_PER_FRAME = 0.25;
const BRIEFING_MS = 6000;
const FIGHT_MS = 16_000;
/** A second bout, for what the first left behind and the next adds to. */
const SECOND_BOUT_MS = 6000;
/** What may stand on the stage after a bout that didn't before the first: the
 *  effects' layers behind each row of cover, made at the first effect there. */
const KEPT_AFTER_A_BOUT = 40;
/** How much bigger the page may be after a bout than before anyone cast. Not
 *  counted during one: an ultimate's name over its caster is about 28 elements
 *  for the moment it shows, and two may show at once. */
const PAGE_KEPT = 40;
/** What a second bout may add to what the first left. */
const ADDED_BY_ANOTHER = 8;
/** The most sprites the effects engine may keep. It keeps as many as its
 *  fullest frame drew: 250 to 470 here at 10 to 30 fps, 611 at 3 fps, where
 *  effects pile up. More means they are made and not used again. */
const MAX_POOLED = 1000;

async function instrument(page: Page) {
  await exposeBattleGame(page, "__perfGame");
  await page.addInitScript(() => {
    const w = window as any;
    localStorage.setItem("ea-perf", "1");
    // Layout reads while a live frame runs (what forces layout per frame).
    w.__layout = {
      reads: 0,
      phaser: 0,
      by: {} as Record<string, number>,
      frames: 0,
    };
    w.__inFrame = false;
    const count = (name: string) => {
      if (!w.__inFrame) return;
      // Phaser's scale manager checks the canvas's parent size on a timer
      // (twice every 500 ms, whatever the frame rate): counted apart, or a
      // slow machine's few frames would make it look like a read a frame.
      if (/getParentBounds/.test(new Error().stack ?? "")) {
        w.__layout.phaser++;
        return;
      }
      w.__layout.reads++;
      w.__layout.by[name] = (w.__layout.by[name] ?? 0) + 1;
    };
    for (const prop of [
      "offsetWidth",
      "offsetHeight",
      "offsetTop",
      "offsetLeft",
      "clientWidth",
      "clientHeight",
    ] as const) {
      const proto = prop.startsWith("offset")
        ? HTMLElement.prototype
        : Element.prototype;
      const real = Object.getOwnPropertyDescriptor(proto, prop)!;
      Object.defineProperty(proto, prop, {
        configurable: true,
        get() {
          count(prop);
          return real.get!.call(this);
        },
      });
    }
    const rect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () {
      count("getBoundingClientRect");
      return rect.call(this);
    };
    const style = window.getComputedStyle;
    window.getComputedStyle = function (...args: Parameters<typeof style>) {
      count("getComputedStyle");
      return style.apply(this, args);
    };
    w.__emitted = [] as [string, unknown][];
    w.__emit = (ev: string, data: unknown) => w.__emitted.push([ev, data]);
  });
}

/** Decorative glow `crowdWithGlow` adds, in screens (Low's budget is 0.75). */
const EXTRA_GLOW = 0.6;
/**
 * More light over the live fight, every frame, so Low's glow budget has to
 * hold it down. The fight alone can't be counted on for that: the four kits
 * that glow most came to 1.38 screens on 10 Nov 2026, 0.63-0.75 after the
 * skill revolution, and 0.59-0.63 once the ultimates were redrawn (22 Dec).
 */
async function crowdWithGlow(page: Page) {
  await page.evaluate(
    async ({ root, screens }) => {
      const { fxFor } = await import(
        `/@fs${root}/apps/client/src/fx-engine.ts`
      );
      const w = window as any,
        scene = w.__perfGame.scene.getScene("arena"),
        fx = fxFor(scene);
      scene.events.on("preupdate", () => {
        if (!w.__live) return;
        const { width, height, centerX, centerY } =
          scene.cameras.main.worldView;
        // A glow of radius r covers a square of side 2r (fx-engine.ts).
        const radius = Math.sqrt(screens * width * height) / 2;
        fx.glow(centerX, centerY, radius, 0xffd65b, 0.1);
      });
    },
    { root: process.cwd(), screens: EXTRA_GLOW },
  );
}

for (const quality of ["high", "low"] as const)
  test(`a match in its real order stays light while players fight (${quality})`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await instrument(page);
      // Settings → Graphics (the harness pins High otherwise).
      await page.addInitScript(
        (q) => localStorage.setItem("ea-graphics", q),
        quality,
      );
      const errors = await openHub(page);
      const look = await lookShown(page);
      expect(look, "the look measured").toBe("poster");
      // A dressed four-player match, in its briefing from the first snapshot.
      // Four of the kits with the most glow light (effect-budget.spec.ts).
      await page.evaluate(async (pets) => {
        const w = window as any;
        w.__room("pvp", { mode: "ffa", phase: "briefing" });
        const m = await import("/rooms.ts");
        const a = new m.Arena("PVP123", "ffa");
        ["pyranda", "cindrake", "sunbara", "tidefin"].forEach((c, i) =>
          a.add(i ? `p${i + 1}` : "me", `Player ${i + 1}`, c),
        );
        a.players.forEach((p: any, i: number) => m.dressUp(p, i));
        // Each with a Mythical pet, the worst case: its aura and head
        // sprites draw every frame on High (pets/mythic-fx-battle.ts).
        a.players.forEach((p: any, i: number) => {
          p.pet = pets[i % pets.length];
        });
        a.start();
        w.__arena = a;
        w.__pack = () => m.packSnapshot(a.snapshot());
        w.__snap = w.__pack();
      }, MYTHIC_PETS);
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      await page.evaluate((snapshotHz) => {
        const w = window as any;
        const game = w.__perfGame;
        // Canvas resizes during the fight (each reallocates its buffer).
        w.__resizes = 0;
        const resize = game.scale.resize.bind(game.scale);
        game.scale.resize = (...a: [number, number]) => {
          if (w.__live) w.__resizes++;
          return resize(...a);
        };
        const step = game.loop.callback;
        game.loop.callback = (time: number, delta: number) => {
          const live = w.__live;
          if (live) w.__layout.frames++;
          w.__inFrame = live;
          try {
            step(time, delta);
          } finally {
            w.__inFrame = false;
          }
          // Effect work while four fighters cast (printed, for Low's budget).
          if (live && w.__arenaPerf) {
            const fx = w.__arenaPerf.fx();
            w.__glow.push(fx.glowCover - fx.essentialCover);
            w.__minShrink = Math.min(w.__minShrink ?? 1, fx.shrink);
          }
        };
        w.__brief = setInterval(() => {
          w.__snap = w.__pack();
          w.__push();
        }, 1000 / snapshotHz);
      }, RULES.snapshot);
      await page.waitForTimeout(BRIEFING_MS);
      const counts = () =>
        page.evaluate(async (root) => {
          const { fxFor } = await import(
            `/@fs${root}/apps/client/src/fx-engine.ts`
          );
          const w = window as any;
          const game = w.__perfGame;
          const scene = game.scene.getScene("arena");
          // The effects engine's own sprites (glows, painted pictures): kept
          // and reused at the busiest moment's number, by design.
          const pooled = new Set(fxFor(scene).pooled);
          return {
            // A battle asleep plays nothing out: its count would be of the
            // moment it stopped.
            awake: game.loop.running,
            rigTextures: Object.keys(game.textures.list).filter((k) =>
              k.startsWith("rig-"),
            ).length,
            dom: document.getElementsByTagName("*").length,
            sceneObjects: scene.children.list.length,
            pooled: pooled.size,
            // Shown now: an effect that never ends goes on using them.
            inUse: [...pooled].filter((o: any) => o.visible).length,
            unpooled: scene.children.list.filter((o: any) => !pooled.has(o))
              .length,
          };
        }, process.cwd());
      /** Nobody casts for a while: what still stands once the effects end. */
      const settle = async (atMost: number, pageAtMost: number) => {
        await page.evaluate(() => ((window as any).__casting = false));
        let left = await counts();
        await expect
          .poll(
            async () => {
              left = await counts();
              return (
                left.unpooled <= atMost && left.dom <= pageAtMost && !left.inUse
              );
            },
            { timeout: 40_000, intervals: [500] },
          )
          .toBe(true)
          .catch(() => undefined);
        return left;
      };
      // Everyone stands on the court and nothing has been cast yet.
      const quiet = await counts();
      // The fight: players spread out (some off screen), everyone casting.
      await page.evaluate(
        async ({ tickHz, snapshotHz }) => {
          const w = window as any;
          clearInterval(w.__brief);
          const m = await import("/rooms.ts");
          const a = w.__arena;
          a.phase = "playing";
          a.deadline = a.time + 1e6;
          a.players.forEach((p: any, i: number) => {
            p.x = [250, 1350, 250, 1350][i];
            p.y = [200, 200, 750, 750][i];
          });
          let tick = 0;
          w.__casting = false;
          const step = () => {
            tick++;
            a.players.forEach((p: any, i: number) => {
              p.hp = Math.max(p.hp, 60);
              if (!w.__casting)
                return a.submit(p, { ...m.blankInput(), seq: p.ack + 1 });
              p.ult = 100;
              const target = a.players[(i + 1) % a.players.length];
              a.submit(p, {
                ...m.blankInput(),
                seq: p.ack + 1,
                dx: Math.cos(tick / 20 + i),
                dy: Math.sin(tick / 20 + i),
                aimX: target.x,
                aimY: target.y,
                basic: true,
                // Every 4 s all four ultimates at once (the crowded moment);
                // otherwise one skill a second each, in turn.
                skill:
                  tick % 120 === 60
                    ? m.ULT_SLOT
                    : (tick + i * 11) % 30 === 0
                      ? ((tick / 30 + i) | 0) % 4
                      : -1,
              });
            });
            a.tick();
            if (tick % Math.round(tickHz / snapshotHz)) return;
            w.__snap = w.__pack();
            w.__push();
          };
          const from = performance.now();
          let stepped = 0;
          w.__fight = setInterval(() => {
            const due = Math.floor(
              ((performance.now() - from) * tickHz) / 1000,
            );
            if (due - stepped > 10) stepped = due - 10;
            while (stepped < due) {
              stepped++;
              step();
            }
          }, 1000 / tickHz);
        },
        { tickHz: RULES.tick, snapshotHz: RULES.snapshot },
      );
      // A moment for the round to start (the countdown, the camera).
      await page.waitForTimeout(2000);
      // The briefing is gone and nothing has been cast: the page at rest.
      const started = await counts();
      const pageAtMost = started.dom + PAGE_KEPT;
      await page.evaluate(() => ((window as any).__casting = true));
      await page.waitForTimeout(2000);
      const before = await counts();
      await page.evaluate(() => {
        const w = window as any;
        w.__layout = { reads: 0, phaser: 0, by: {}, frames: 0 };
        w.__glow = [];
        w.__live = true;
      });
      if (quality === "low") await crowdWithGlow(page);
      await page.waitForTimeout(FIGHT_MS);
      await page.evaluate(() => ((window as any).__live = false));
      // `?perf=1` (here, its saved form): the read-out shows real numbers
      // and never catches a touch meant for the battle.
      const overlay = page.locator(".perf-overlay");
      await expect(overlay).toBeVisible();
      await expect(overlay).toContainText(/\d+ fps/);
      await expect(overlay).toContainText(
        quality === "high" ? /high 2×/ : /low 1\.25×/,
      );
      expect(
        await overlay.evaluate((el) => getComputedStyle(el).pointerEvents),
      ).toBe("none");
      await snap(page, info, `match-perf-overlay-${quality}`);
      const after = await counts();
      const layout = await page.evaluate(() => (window as any).__layout);
      const glow = await page.evaluate(() => {
        const v = ((window as any).__glow as number[])
          .slice()
          .sort((a, b) => a - b);
        const q = (f: number) =>
          Math.round(v[Math.floor((v.length - 1) * f)] * 100) / 100;
        return {
          p50: q(0.5),
          p90: q(0.9),
          max: q(1),
          minShrink: (window as any).__minShrink ?? 1,
          resizes: (window as any).__resizes,
        };
      });
      // The effects play out while the match goes on: its end puts the battle
      // to sleep under the results (results-rest.spec.ts), effects and all.
      await page.evaluate(() => {
        const w = window as any;
        // The effects now end by the wall's clock. Phaser plays a frame over
        // 200 ms (a tween's, over 500 ms) as one of 17 to 33 ms, so at CI's
        // 2 fps effects of a second would last half a minute.
        const game = w.__perfGame;
        game.loop._min = Infinity;
        game.scene.getScene("arena").tweens.setLagSmooth(Infinity, Infinity);
      });
      const settled = await settle(
        quiet.unpooled + KEPT_AFTER_A_BOUT,
        pageAtMost,
      );
      await page.evaluate(() => ((window as any).__casting = true));
      await page.waitForTimeout(SECOND_BOUT_MS);
      const settledAgain = await settle(
        settled.unpooled + ADDED_BY_ANOTHER,
        pageAtMost,
      );
      // The match ends: the report goes out once.
      await page.evaluate(() => {
        const w = window as any;
        clearInterval(w.__fight);
        w.__arena.phase = "finished";
        w.__snap = w.__pack();
        w.__push();
      });
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              (window as any).__emitted.filter(
                ([ev]: [string]) => ev === "battle-perf",
              ).length,
          ),
        )
        .toBe(1);
      const report = await page.evaluate(
        () =>
          (window as any).__emitted.find(
            ([ev]: [string]) => ev === "battle-perf",
          )[1],
      );
      console.log(
        "MATCH_FLOW",
        JSON.stringify({
          look,
          ...{ quiet, started, before, after, settled, settledAgain },
          ...{ layout, glow, report },
        }),
      );
      expect(after.rigTextures, "no fighter art loads mid-fight").toBe(
        before.rigTextures,
      );
      expect(layout.frames).toBeGreaterThan(5);
      expect(
        layout.reads / layout.frames,
        `layout reads per frame (${JSON.stringify(layout.by)})`,
      ).toBeLessThanOrEqual(MAX_LAYOUT_READS_PER_FRAME);
      for (const { dom } of [settled, settledAgain])
        expect(dom, "the page does not keep growing").toBeLessThan(pageAtMost);
      // Nothing leaks: once a bout's effects have played out, the scene is
      // back to where the fight started (pooled effect sprites aside), and
      // another bout adds nothing. Judged after the casting, not during it: on
      // a machine under 5 fps Phaser slows game time, so effects pile up.
      expect(settled.awake && settledAgain.awake, "counted awake").toBe(true);
      expect(
        settled.unpooled,
        "the scene goes back to its size once the effects end",
      ).toBeLessThanOrEqual(quiet.unpooled + KEPT_AFTER_A_BOUT);
      expect(
        settledAgain.unpooled,
        "a second bout leaves nothing more behind",
      ).toBeLessThanOrEqual(settled.unpooled + ADDED_BY_ANOTHER);
      expect(
        [settled.inUse, settledAgain.inUse],
        "no effect goes on drawing after each bout",
      ).toEqual([0, 0]);
      expect(
        settledAgain.pooled,
        "the effects engine uses its sprites again",
      ).toBeLessThanOrEqual(MAX_POOLED);
      expect(battlePerfSchema.safeParse(report).success).toBe(true);
      expect(report.quality).toBe(quality);
      expect(report.density).toBe(quality === "high" ? 2 : 1.25);
      if (quality === "low") {
        // Low's glow budget (0.75 screens) holds crowded fights' glow light
        // down, shrinking decorative glows smoothly when it must. Without it
        // this fight would come to EXTRA_GLOW more than it has of its own.
        expect(glow.minShrink, "the glow budget engaged").toBeLessThan(1);
        expect(glow.p90).toBeLessThanOrEqual(0.85);
      } else expect(glow.minShrink).toBe(1);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The battle laid out again mid-fight (a resize, the HUD's height, a
// graphics change): the court camera's controls are measured there and
// then, never in the next frame. On CI's slow renderer a layout pass in a
// match's first seconds once landed in the fight and cost 32 reads in one
// frame (the camera measuring the joystick and the skills), 0.7 a frame.
test("laid out again mid-fight, a court match reads almost no layout in its frames", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await instrument(page);
    const errors = await openHub(page);
    await page.evaluate(async () => {
      const w = window as any;
      w.__room("pvp", { mode: "duel", phase: "briefing" });
      const m = await import("/rooms.ts");
      const a = new m.Arena("PVP123", "duel");
      a.add("me", "Player 1", "pyranda");
      a.add("p2", "Player 2", "sunbara");
      a.start();
      w.__arena = a;
      w.__pack = () => m.packSnapshot(a.snapshot());
      w.__snap = w.__pack();
    });
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate((snapshotHz) => {
      const w = window as any;
      const step = w.__perfGame.loop.callback;
      w.__perfGame.loop.callback = (time: number, delta: number) => {
        const live = w.__live;
        if (live) w.__layout.frames++;
        w.__inFrame = live;
        try {
          step(time, delta);
        } finally {
          w.__inFrame = false;
        }
      };
      const a = w.__arena;
      a.phase = "playing";
      a.deadline = a.time + 1e6;
      w.__fight = setInterval(() => {
        a.tick();
        w.__snap = w.__pack();
        w.__push();
      }, 1000 / snapshotHz);
    }, RULES.snapshot);
    // The fight under way, on a court, with the touch controls laid out.
    await page.waitForTimeout(3000);
    const court = await page.evaluate(
      () => !!(window as any).__perfGame.scene.getScene("arena").activeCourt,
    );
    expect(court, "the match is on a court").toBe(true);
    await page.evaluate(() => {
      const w = window as any;
      w.__layout = { reads: 0, phaser: 0, by: {}, frames: 0 };
      w.__live = true;
    });
    // Laid out again twice, as a resize does (fitRenderer, touch layout).
    for (let i = 0; i < 2; i++) {
      await page.evaluate(() => window.dispatchEvent(new Event("resize")));
      await page.waitForTimeout(1500);
    }
    // Enough frames after them to have measured in: CI's renderer drew
    // under one frame in those 3 s.
    await expect
      .poll(() => page.evaluate(() => (window as any).__layout.frames), {
        timeout: 60_000,
      })
      .toBeGreaterThan(5);
    const layout = await page.evaluate(() => {
      const w = window as any;
      w.__live = false;
      clearInterval(w.__fight);
      return w.__layout;
    });
    expect(layout.frames).toBeGreaterThan(5);
    // At most the skill cluster's box once per touch layout (touch-controls.ts,
    // setCovered, kept until the next layout): 2 here locally, 3 on CI, whose
    // slow page can lay the controls out once more in the window. The camera
    // measuring the controls in a frame read 32 per layout (130 here), so a
    // few reads still tell the two apart.
    expect(
      layout.reads,
      `layout reads (${JSON.stringify(layout.by)})`,
    ).toBeLessThanOrEqual(6);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
