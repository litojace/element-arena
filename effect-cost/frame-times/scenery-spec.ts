import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { CHARACTERS, RULES } from "../../packages/shared/src/index";
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../packages/shared/src/raid-roster";
import {
  closeRaids,
  openHub,
  pushUntilBattle,
  openPlayPanel,
  createRoom,
  snap,
  exposeBattleGame,
} from "./helpers";

/**
 * Repeatable client performance scenarios (Chromium + CDP):
 *
 * - pvp2: a duel; pvp4: free-for-all with every fighter casting on the same
 *   ticks; raid4: four heroes against a boss whose real attacks (telegraphs,
 *   danger zones, projectiles) keep firing.
 * - soak: battle → Lobby → Shop → Wardrobe → battle, again and again, with
 *   memory and object counts after forced garbage collection.
 *
 * Fighters are fully dressed (skins, frames, titles) and snapshots use the
 * production compact protocol. This machine renders WebGL on the CPU
 * (SwiftShader), so frame rate here is NOT a phone's frame rate: compare
 * runs on the same machine, and read the main-thread JavaScript numbers
 * (scene update, snapshot handling, allocations, object counts) rather than
 * FPS. PERF_SECONDS lengthens the sample; PERF_CYCLES the soak.
 */
const SECONDS = Number(process.env.PERF_SECONDS ?? 6);
const CYCLES = Number(process.env.PERF_CYCLES ?? 3);
// Optional manual GPU/work comparison; defaults leave the CI profiles as before.
const GPU = process.env.PERF_GPU === "1";
// PERF_FX=1: also record the effects engine's heaviest frame (glow and
// smoke cover, live particles: what effect-budget judges) over the sample,
// for the four-fighter worst case. It turns on the perf overlay, so run it
// apart from the timing runs.
const FX = process.env.PERF_FX === "1";
const QUALITY = process.env.PERF_QUALITY;
if (QUALITY && !["auto", "high", "low"].includes(QUALITY))
  throw new Error("PERF_QUALITY must be auto, high or low");
const BOSS = (process.env.PERF_RAID_BOSS ?? "emberwing") as RaidBossId;
if (!Object.hasOwn(RAID_BOSSES, BOSS))
  throw new Error("Unknown PERF_RAID_BOSS");
const SETTLE_MS = Number(process.env.PERF_SETTLE_SECONDS ?? 4) * 1000;
// PERF_SQUAD: "heavy", or four champions' ids (mossloth,terradon,tidefin,auralynx).
const SQUADS: Record<string, string> = {
  "": "voltkit,cindrake,tidefin,lumoth",
  heavy: "pyranda,sunbara,mystowl,coilemur",
};
const SQUAD = process.env.PERF_SQUAD ?? "";
const HEROES = (SQUADS[SQUAD] ?? SQUAD).split(",");
if (HEROES.length !== 4 || HEROES.some((id) => !Object.hasOwn(CHARACTERS, id)))
  throw new Error(`PERF_SQUAD: "${SQUAD}" is not four champions' ids`);
const IPHONE_11 = process.env.PERF_DEVICE === "iphone11";
// PERF_SKIN=<collection> (e.g. hon-viet): every fighter wears its skin of
// that collection (docs/fashion-collections.md, "Legendary signature effects").
// PERF_PET=<pet skin> (e.g. pet-quillpup-cometking): every fighter has it.

async function phone(browser: import("@playwright/test").Browser) {
  return browser.newContext({
    viewport: IPHONE_11
      ? { width: 896, height: 414 }
      : { width: 844, height: 390 },
    ...(IPHONE_11
      ? {
          // UA/viewport emulation selects the real mobile pipeline and iOS
          // canvas caps; Chromium/SwiftShader is still not Apple hardware.
          userAgent:
            "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
        }
      : {}),
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
}
/** Expose the Phaser game and the account UI to the test. */
async function instrument(page: Page) {
  await page.addInitScript(
    ({ gpu, quality, fx }) => {
      if (quality) localStorage.setItem("ea-graphics", quality);
      if (fx) localStorage.setItem("ea-perf", "1");
      if (gpu) {
        localStorage.setItem("ea-perf", "1");
        let seed = 0x5eed;
        Math.random = () => {
          seed = (seed + 0x6d2b79f5) | 0;
          let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }
    },
    { gpu: GPU, quality: QUALITY, fx: FX },
  );
  await exposeBattleGame(page, "__perfGame");
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()).replace(
        'window.dispatchEvent(new Event("arena:ready"));',
        'window.__account=accountsUI;window.dispatchEvent(new Event("arena:ready"));',
      ),
    });
  });
}
/**
 * Count layout reads on the battle nameplates. A hidden plate that was never
 * measured on screen reads 0, which is never cached, so measuring it forced
 * a page layout on every frame. (This scenario brings fighters in off screen
 * mid-fight, so it has such plates.)
 */
async function countPlateMeasures(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__plateMeasures = { all: 0, hidden: 0 };
    for (const prop of ["offsetWidth", "offsetHeight"] as const) {
      const real = Object.getOwnPropertyDescriptor(
        HTMLElement.prototype,
        prop,
      )!;
      Object.defineProperty(HTMLElement.prototype, prop, {
        configurable: true,
        get() {
          if (this.classList?.contains("battle-nameplate")) {
            w.__plateMeasures.all++;
            if (this.hidden) w.__plateMeasures.hidden++;
          }
          return real.get!.call(this);
        },
      });
    }
  });
}
type Scenario = "pvp2" | "pvp4" | "raid4";
async function enterBattle(page: Page, scenario: Scenario) {
  await page.evaluate(
    ({ scenario: s, boss }) =>
      s === "raid4"
        ? (window as any).__room("raid", { boss })
        : (window as any).__room("pvp", {
            mode: s === "pvp2" ? "duel" : "ffa",
            phase: "playing",
          }),
    { scenario, boss: BOSS },
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
}
/** Run a real fight in the page and stream compact snapshots at RULES.snapshot Hz. */
async function startFight(page: Page, scenario: Scenario) {
  await page.evaluate(
    async ({
      scenario,
      tickHz,
      snapshotHz,
      boss: bossId,
      heroes,
      gpu,
      skin,
      tapeSeconds,
      pet,
    }) => {
      const w = window as any;
      const m = await import("/rooms.ts");
      let simulationSeed = 0x51a7;
      const simulation = <T>(run: () => T): T => {
        if (!gpu) return run();
        const visualRandom = Math.random;
        Math.random = () => {
          simulationSeed =
            (Math.imul(simulationSeed, 1664525) + 1013904223) >>> 0;
          return simulationSeed / 4294967296;
        };
        try {
          return run();
        } finally {
          Math.random = visualRandom;
        }
      };
      const a = simulation(() => {
        const a =
          scenario === "raid4"
            ? m.createRaidArena("RAID42", bossId)
            : new m.Arena("PVP123", scenario === "pvp2" ? "duel" : "ffa");
        (scenario === "pvp2" ? heroes.slice(0, 2) : heroes).forEach((c, i) =>
          a.add(i ? `p${i + 1}` : "me", `Player ${i + 1}`, c),
        );
        a.players.forEach((p: any, i: number) => {
          m.dressUp(p, i);
          // PERF_SKIN: every fighter in its skin of one collection.
          if (skin)
            p.championLooks = {
              [p.character]: { skin: `${p.character}-${skin}`, stage: 3 },
            };
          // PERF_PET: every fighter with that pet.
          if (pet)
            p.pet = { species: pet.split("-")[1], skin: pet, power: false };
        });
        if (scenario === "raid4") a.configure(1);
        a.start();
        // The GPU comparison opens in the countdown, where a match rehearses
        // its effects, and is let go by __startGpuFight.
        a.phase = gpu ? "countdown" : "playing";
        a.deadline = a.time + 1e6;
        return a;
      });
      const people = a.players.filter((p: any) => !p.raidBoss);
      people.forEach((p: any, i: number) => {
        // The GPU burst comparison starts together in clear court space;
        // the legacy profile's four spots are inside the classic pillars.
        p.x = gpu ? 650 + (i % 2) * 300 : 520 + (i % 2) * 520;
        p.y = gpu
          ? 380 + Math.floor(i / 2) * 160
          : 300 + Math.floor(i / 2) * 300;
      });
      const tracker = m.MetaTracker ? new m.MetaTracker() : undefined;
      w.__gpuChanges = [];
      w.__fightStarted = performance.now();
      w.__fxPeak = { glowCover: 0, softCover: 0, particles: 0 };
      const peak = () => {
        const s = w.__arenaPerf?.fx?.();
        if (s)
          for (const k of ["glowCover", "softCover", "particles"])
            w.__fxPeak[k] = Math.max(w.__fxPeak[k], s[k]);
        if (w.__fight) requestAnimationFrame(peak);
      };
      requestAnimationFrame(peak);
      if (gpu)
        w.__simulation = { ticks: 0, time: a.time, phase: a.phase, skipped: 0 };
      w.__perf = {
        push: [],
        bytes: [],
        update: [],
        step: [],
        frames: [],
        input: [],
        gpu: [],
      };
      let tick = 0,
        cursor = 0;
      const tickArena = () => {
        tick++;
        people.forEach((p: any, i: number) => {
          p.hp = Math.max(p.hp, gpu ? 500 : 60);
          p.ult = 100;
          const boss = a.players.find((q: any) => q.raidBoss);
          const target = boss ?? people[(i + 1) % people.length];
          const together = people.length >= 4 && tick % 45 === 0;
          a.submit(p, {
            ...m.blankInput(),
            seq: p.ack + 1,
            dx: Math.cos(tick / 20 + i),
            dy: Math.sin(tick / 20 + i),
            aimX: target.x,
            aimY: target.y,
            basic: true,
            skill: together
              ? Math.floor(tick / 45) % 4
              : (tick + i * 11) % 90 === 0
                ? ((tick / 90 + i) | 0) % 4
                : -1,
          });
        });
        const boss = a.players.find((q: any) => q.raidBoss);
        if (boss) boss.hp = Math.max(boss.hp, 1000);
        a.tick();
        if (gpu)
          w.__simulation = {
            ticks: tick,
            time: a.time,
            phase: a.phase,
            skipped: w.__simulation.skipped,
          };
      };
      /** Works out the next tick: the snapshot to send, if it has one. */
      const nextTick = () => {
        // Restore visual randomness before delivering a snapshot: its
        // synchronous handlers emit cosmetic bursts using their own RNG.
        simulation(tickArena);
        if (tick % Math.round(tickHz / snapshotHz)) return undefined;
        const s = a.snapshot();
        s.events = s.events.filter((e: any) => e.id > cursor);
        if (s.events.length) cursor = s.events.at(-1).id;
        const changed = tracker?.update(s.players);
        return tracker
          ? m.packSnapshot(s, {
              compact: true,
              metaRev: tracker.rev,
              meta: changed || tick === 1 ? tracker.meta(s.players) : undefined,
            })
          : m.packSnapshot(s);
      };
      const send = (snap: any, tick: number) => {
        w.__snap = snap;
        const start = performance.now();
        w.__push();
        w.__perf.push.push(performance.now() - start);
        if (tick % 10 === 0) w.__perf.bytes.push(JSON.stringify(snap).length);
      };
      let from = performance.now(),
        running = !gpu,
        stepped = 0;
      // The GPU comparison's fight, worked out before its clock starts and
      // taken by each frame up to that frame's time, as a page takes what a
      // server of its own has sent. Left to a timer it stood still for up to
      // 2.5 s, because painting on the CPU keeps this page busy, and then
      // rushed: two builds never drew the same fight
      // (docs/network-performance.md, "A fight on tape").
      const tape: { snap: any; simulation: any }[] = [];
      if (gpu) {
        // Load the selected squad before starting the simulation clock.
        // Slow atlas decoding must not create startup debt in the sample.
        w.__snap = m.packSnapshot(a.snapshot());
        w.__push();
        w.__startGpuFight = () => {
          a.phase = "playing";
          for (let i = 0; i < tapeSeconds * tickHz; i++)
            tape.push({
              snap: structuredClone(nextTick()),
              simulation: w.__simulation,
            });
          from = performance.now();
          w.__fightStarted = from;
          running = true;
        };
      }
      w.__deliver = () => {
        if (!running) return;
        const due = Math.floor(((performance.now() - from) * tickHz) / 1000);
        if (gpu) {
          for (; stepped < Math.min(due, tape.length); stepped++) {
            w.__simulation = tape[stepped].simulation;
            if (tape[stepped].snap) send(tape[stepped].snap, stepped + 1);
          }
          return;
        }
        if (due - stepped > 10) stepped = due - 10;
        for (; stepped < due; stepped++) {
          const snap = nextTick();
          if (snap) send(snap, tick);
        }
      };
      w.__fight = setInterval(() => w.__deliver(), 1000 / tickHz);
      const game = w.__perfGame,
        scene = game.scene.getScene("arena");
      if (!w.__wrapped) {
        w.__wrapped = true;
        if (gpu) {
          const gl = game.renderer.gl,
            draw = gl.drawArrays,
            bind = gl.bindTexture;
          gl.drawArrays = function (
            mode: number,
            first: number,
            count: number,
          ) {
            if (w.__gpuFrame) {
              w.__gpuFrame.drawCalls++;
              w.__gpuFrame.vertices += count;
            }
            return draw.call(this, mode, first, count);
          };
          gl.bindTexture = function (
            target: number,
            texture: WebGLTexture | null,
          ) {
            if (w.__gpuFrame) w.__gpuFrame.textureBinds++;
            return bind.call(this, target, texture);
          };
        }
        // Input now runs outside Phaser's step. Keep its cost visible rather
        // than mistaking a shorter scene update for less total JS work.
        if (scene.sendInput) {
          const send = scene.sendInput.bind(scene);
          scene.sendInput = () => {
            const start = performance.now();
            send();
            w.__perf?.input.push(performance.now() - start);
          };
        }
        const update = scene.sys.sceneUpdate.bind(scene);
        scene.sys.sceneUpdate = (...args: any[]) => {
          const start = performance.now();
          update(...args);
          w.__perf?.update.push(performance.now() - start);
        };
        // Phaser's loop keeps its own bound step callback: time that.
        const step = game.loop.callback;
        let previous = 0;
        game.loop.callback = (time: number, delta: number) => {
          if (gpu) w.__deliver();
          const start = performance.now();
          if (gpu)
            w.__gpuFrame = { drawCalls: 0, vertices: 0, textureBinds: 0 };
          step(time, delta);
          w.__perf?.step.push(performance.now() - start);
          if (gpu && w.__arenaPerf) {
            const fx = w.__arenaPerf.fx(),
              quality = w.__arenaPerf.quality();
            w.__perf.gpu.push({
              glow: fx.glowCover,
              soft: fx.softCover,
              particles: fx.particles,
              density: w.__arenaPerf.density(),
              animationDelta: delta,
              phase: w.__simulation.phase,
              serverTime: w.__simulation.time,
              clockMs: start - w.__fightStarted,
              ...w.__gpuFrame,
            });
            if (w.__gpuChanges.at(-1)?.quality !== quality)
              w.__gpuChanges.push({
                atMs: Math.round(performance.now() - w.__fightStarted),
                quality,
              });
          }
          w.__gpuFrame = undefined;
          // Phaser smooths its delta: measure real frame-to-frame time.
          if (previous) w.__perf?.frames.push(start - previous);
          previous = start;
        };
      }
    },
    {
      scenario,
      tickHz: RULES.tick,
      snapshotHz: RULES.snapshot,
      boss: BOSS,
      heroes: HEROES,
      gpu: GPU,
      skin: process.env.PERF_SKIN,
      // Past the end of the sample, however late it starts.
      tapeSeconds: SETTLE_MS / 1000 + SECONDS + 20,
      pet: process.env.PERF_PET,
    },
  );
  if (GPU) {
    await expect
      .poll(
        () =>
          page.evaluate(
            (heroes) => {
              const rigs = (window as any).__perfGame.scene.getScene(
                "arena",
              ).rigs;
              return heroes.every(
                (hero, i) =>
                  rigs.get(i ? `p${i + 1}` : "me")?.character === hero,
              );
            },
            scenario === "pvp2" ? HEROES.slice(0, 2) : HEROES,
          ),
        {
          timeout: 30_000,
          message: "selected squad art loads before the fight clock starts",
        },
      )
      .toBe(true);
    // What the loading screen makes (docs/match-preload.md) is made, whichever
    // of the two builds has it: a frame's time is the fight's own.
    await page.waitForTimeout(1500);
    await page.waitForFunction(
      () => {
        const { rehearsal } = (window as any).__perfGame.scene.getScene(
          "arena",
        );
        return (
          !rehearsal ||
          (rehearsal.frames > 0 && !rehearsal.waiting.length && !rehearsal.on)
        );
      },
      undefined,
      { timeout: 60_000 },
    );
    await page.evaluate(() => (window as any).__startGpuFight());
  }
}
async function stopFight(page: Page) {
  await page.evaluate(() => clearInterval((window as any).__fight));
}
async function heap(context: BrowserContext, page: Page) {
  const cdp = await context.newCDPSession(page);
  await cdp.send("HeapProfiler.enable");
  await cdp.send("HeapProfiler.collectGarbage");
  await cdp.send("HeapProfiler.collectGarbage");
  const { usedSize } = await cdp.send("Runtime.getHeapUsage");
  const { result } = await cdp.send("Runtime.evaluate", {
    expression: `(() => { const g = window.__perfGame; const s = g?.scene.getScene("arena");
      return { dom: document.getElementsByTagName("*").length,
        sceneObjects: s?.children?.list?.length ?? 0,
        textures: g ? Object.keys(g.textures.list).length : 0,
        tweens: s?.tweens?.getTweens?.().length ?? 0 }; })()`,
    returnByValue: true,
  });
  await cdp.detach();
  return {
    heapMB: Math.round((usedSize / 2 ** 20) * 10) / 10,
    ...result.value,
  };
}
const stats = (values: number[]) => {
  const s = values.slice().sort((a, b) => a - b);
  if (!s.length) return { n: 0, mean: 0, p50: 0, p95: 0, max: 0 };
  const r = (n: number) => Math.round(n * 100) / 100;
  return {
    n: s.length,
    mean: r(s.reduce((a, b) => a + b, 0) / s.length),
    p50: r(s[s.length >> 1]),
    p95: r(s[Math.floor(s.length * 0.95)]),
    max: r(s.at(-1)!),
  };
};


/** What a frozen frame's groups of drawn things cost: the same frame painted with and without each. */
test("scenery probe", async ({ browser }) => {
  test.setTimeout(900_000);
  const context = await phone(browser);
  const page = await context.newPage();
  await instrument(page);
  await openHub(page);
  await enterBattle(page, "pvp4");
  await startFight(page, "pvp4");
  const moments = Number(process.env.PROBE_MOMENTS ?? 1), reps = Number(process.env.PROBE_REPS ?? 0);
  for (let m = 0; m < moments; m++) {
    await page.waitForTimeout(m ? 2500 : 5000);
    console.log("TWEENS " + JSON.stringify(await page.evaluate(() => {
      const scene = (window as any).__perfGame.scene.getScene("arena"), n: any = {};
      for (const t of scene.tweens.getTweens()) for (const o of t.targets ?? []) { const k = (o.type ?? o.constructor?.name) + "|" + (o.type === "Text" ? "text" : (o.texture?.key ?? "").slice(0, 30)); n[k] = (n[k] ?? 0) + 1; }
      const c: any = {}; for (const o of scene.children.list) { const k = o.type + "|" + (o.type === "Text" ? "text" : (o.texture?.key ?? "").slice(0, 30)) + (o.visible ? "" : " hidden"); c[k] = (c[k] ?? 0) + 1; }
      return { n, c };
    })));
    const out = await page.evaluate((reps) => {
      const w = window as any, game = w.__perfGame, scene = game.scene.getScene("arena"), r = game.renderer, gl = r.gl;
      const px = new Uint8Array(4);
      const cb = game.loop.callback; game.loop.callback = () => {};
      const draw = () => { r.preRender(); scene.sys.render(r); r.postRender(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
      const groups = new Map<string, any[]>();
      const view = scene.cameras.main.worldView;
      for (const o of scene.children.list) {
        if (!o.visible || !o.alpha) continue;
        let area = 0;
        try { const b = o.getBounds?.(); if (b) { const x = Math.min(b.right, view.right) - Math.max(b.x, view.x), y = Math.min(b.bottom, view.bottom) - Math.max(b.y, view.y); area = x > 0 && y > 0 ? (x * y) / (view.width * view.height) : 0; } } catch {}
        const key = [o.type, Math.round(o.depth), o.name || "", (o.texture?.key ?? "").slice(0, 40)].join("|");
        let g = groups.get(key); if (!g) groups.set(key, (g = [])); (o as any).__area = area; g.push(o);
      }
      const list = [...groups].map(([k, os]) => ({ k, n: os.length, area: +os.reduce((a, o) => a + o.__area, 0).toFixed(2), blend: os[0].blendMode, alpha: +os[0].alpha.toFixed(2) }));
      const cost: any = {};
      if (reps) {
        const time = () => { const t = performance.now(); draw(); return performance.now() - t; };
        for (let i = 0; i < 5; i++) draw();
        for (const [k, os] of groups) {
          const area = os.reduce((a, o) => a + o.__area, 0);
          if (area < 0.02 && os.every((o: any) => o.type !== "Graphics" && o.type !== "Container")) continue;
          const d: number[] = [];
          for (let i = 0; i < reps; i++) { const a = time(); os.forEach((o: any) => (o.visible = false)); const b = time(); os.forEach((o: any) => (o.visible = true)); d.push(a - b); }
          d.sort((x, y) => x - y); cost[k] = +d[d.length >> 1].toFixed(2);
        }
        const f: number[] = []; for (let i = 0; i < reps; i++) f.push(time()); f.sort((x, y) => x - y); cost.whole = +f[f.length >> 1].toFixed(2);
      }
      game.loop.callback = cb;
      return { list, cost };
    }, reps);
    console.log("PROBE " + JSON.stringify(out));
  }
  await context.close();
});
