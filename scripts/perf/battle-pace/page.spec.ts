/**
 * What a frame of the same fight costs to draw: draws, triangles, filled area
 * by layer, and the time of a painted frame, stepped on a fake clock.
 * COURT, MODE (duel|teams), LEVEL (low|medium|high), WORN (none|aura|skin|pet|all),
 * AURA, SKIN, PET, SECONDS, EVERY (paint one frame in N), REPS, PACE_OUT (.jsonl).
 */
import { test } from "@playwright/test";
import { appendFileSync, writeFileSync } from "node:fs";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
} from "../../../tests/visual/helpers";
const env = (k: string, d: string) => process.env[k] ?? d;
const LEVEL = env("LEVEL", "low"),
  MODE = env("MODE", "duel"),
  COURT = env("COURT", "ember-forge"),
  WORN = env("WORN", "none");
const SECONDS = Number(env("SECONDS", "16")),
  EVERY = Number(env("EVERY", "10")),
  REPS = Number(env("REPS", "3"));
const cfg = {
  far: env("FAR", ""),
  mode: MODE,
  court: COURT,
  worn: WORN,
  aura: env("AURA", "borealis-aura"),
  skin: env("SKIN", "pyranda-goldmend"),
  pet: env("PET", "pet-quillpup-cometking"),
  all: env("ALLWEAR", "") === "1",
  heroes: env(
    "HEROES",
    MODE === "duel" ? "pyranda,terradon" : "pyranda,mystowl,astrabun,pangrove",
  ).split(","),
};

test("page", async ({ browser }) => {
  test.setTimeout(600_000);
  const context = await browser.newContext({
    viewport: { width: 965, height: 434 },
    deviceScaleFactor: 2.81,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (Linux; Android 15; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
  });
  await context.addInitScript((level) => {
    const w = window as any;
    w.__now ??= performance.now.bind(performance);
    w.__raf = new Map();
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => {
      const at = (new Error().stack ?? "")
        .split("\n")
        .slice(2, 5)
        .map((l) =>
          l
            .replace(/^.*?\/(src|node_modules|deps)\//, "")
            .replace(/\?[^:]*/, "")
            .trim(),
        )
        .join(" < ");
      w.__raf.set(at, (w.__raf.get(at) ?? 0) + 1);
      return raf(f);
    };
    let s = 0x5eed;
    Math.random = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    w.__reseed = (n: number) => (s = n);
    if (level === "medium") {
      w.__graphicsAuto = true;
      localStorage.setItem("ea-battle-learned", "2");
      localStorage.setItem("ea-battle-quality", "medium");
      localStorage.setItem(
        "ea-battle-ceiling",
        JSON.stringify({ level: "medium", at: Date.now() }),
      );
    } else localStorage.setItem("ea-graphics", level);
  }, LEVEL);
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log("[page error] " + e.message));
  await exposeBattleGame(page, "__battle");
  await skipTour(page);
  await openHub(page);
  await page.evaluate(
    (c) =>
      (window as any).__room("pvp", {
        mode: c.mode,
        phase: "playing",
        arena: c.court,
      }),
    cfg,
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate(async (c) => {
    const w = window as any,
      m = await import("/rooms.ts" as string);
    const a = new m.Arena("PVP123", c.mode);
    a.serial = w.__arena?.serial ?? 0;
    c.heroes.forEach((h: string, i: number) =>
      a.add(i ? `p${i + 1}` : "me", `Player ${i + 1}`, h),
    );
    a.start();
    a.arenaId = c.court;
    a.phase = "playing";
    a.deadline = a.time + 1e6;
    a.players.forEach((p: any, i: number) => {
      p.x = 700 + (i % 2) * (Number(c.far) || 330);
      p.y = 420 + Math.floor(i / 2) * 170;
      if (c.mode === "teams") p.team = i < 2 ? 0 : 1;
      if (i && !c.all) return;
      const on = (k: string) => c.worn === k || c.worn === "all";
      if (on("aura")) p.raidLook = { aura: c.aura };
      if (on("skin"))
        p.championLooks = {
          [p.character]: {
            skin: c.skin.replace("pyranda", p.character),
            stage: 3,
          },
        };
      if (on("pet"))
        p.pet = { species: c.pet.split("-")[1], skin: c.pet, power: false };
    });
    w.__arena = a;
    let tick = 0;
    w.__tick = () => {
      tick++;
      const visual = Math.random;
      let s = 0x51a7 + tick * 7919;
      Math.random = () =>
        (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
      a.players.forEach((p: any, i: number) => {
        p.hp = Math.max(p.hp, 500);
        p.ult = 100;
        if (p.lives) p.lives = 9;
        const n = a.players.length,
          foe = n === 2 ? a.players[1 - i] : a.players[(i + 2) % n];
        a.submit(p, {
          ...m.blankInput(),
          seq: p.ack + 1,
          dx: Math.cos(tick / 20 + i),
          dy: Math.sin(tick / 20 + i),
          aimX: foe.x,
          aimY: foe.y,
          basic: true,
          skill: (tick + i * 11) % 60 === 0 ? ((tick / 60 + i) | 0) % 4 : -1,
        });
      });
      a.tick();
      Math.random = visual;
      w.__snap = structuredClone(m.packSnapshot(a.snapshot()));
      w.__push();
    };
  }, cfg);

  const HZ = 30;
  await page.evaluate((hz) => {
    const w = window as any;
    let from = performance.now(),
      n = 0;
    w.__loop = setInterval(() => {
      const due = Math.floor(((performance.now() - from) * hz) / 1000);
      if (due - n > 5) n = due - 5;
      while (n < due) {
        n++;
        w.__tick();
      }
    }, 1000 / hz);
  }, HZ);
  await page.waitForTimeout(6000);
  const cdp = await context.newCDPSession(page);
  // Layers
  await cdp.send("DOM.enable");
  await cdp.send("DOM.getDocument", { depth: 0 });
  const paints = new Map<string, number>();
  let layers: any[] = [],
    changes = 0;
  cdp.on("LayerTree.layerTreeDidChange", (e: any) => {
    if (e.layers) {
      layers = e.layers;
      changes++;
    }
  });
  cdp.on("LayerTree.layerPainted", (e: any) =>
    paints.set(e.layerId, (paints.get(e.layerId) ?? 0) + 1),
  );
  await cdp.send("LayerTree.enable");
  await page.waitForTimeout(3000);
  const named: any[] = [];
  for (const l of layers) {
    let name = "";
    if (l.backendNodeId)
      try {
        const { node } = await cdp.send("DOM.describeNode", {
          backendNodeId: l.backendNodeId,
        });
        const a = node.attributes ?? [];
        const g = (k: string) => {
          const i = a.indexOf(k);
          return i < 0 ? "" : a[i + 1];
        };
        name =
          node.localName +
          (g("id") ? "#" + g("id") : "") +
          (g("class") ? "." + g("class").trim().replace(/\s+/g, ".") : "");
      } catch {}
    let why: string[] = [];
    try {
      why = (
        (await cdp.send("LayerTree.compositingReasons", {
          layerId: l.layerId,
        })) as any
      ).compositingReasonIds;
    } catch {}
    named.push({
      name,
      w: l.width,
      h: l.height,
      draws: l.drawsContent,
      painted: l.paintCount,
      inWindow: paints.get(l.layerId) ?? 0,
      why,
    });
  }
  await cdp.send("LayerTree.disable");
  const page1 = await page.evaluate(() => {
    const w = window as any,
      id = (e: any) =>
        e
          ? e.localName +
            (e.id ? "#" + e.id : "") +
            (e.classList?.length ? "." + [...e.classList].join(".") : "")
          : "?";
    const vis = (e: any) =>
      e.checkVisibility?.({
        opacityProperty: true,
        visibilityProperty: true,
      }) ?? true;
    return {
      body: document.body.className,
      canvases: [...document.querySelectorAll("canvas")].map((c) => ({
        at:
          id(c) +
          " in " +
          id(c.parentElement) +
          " < " +
          id(c.parentElement?.parentElement),
        w: c.width,
        h: c.height,
        vis: vis(c),
      })),
      anims: document
        .getAnimations()
        .filter((a) => a.playState === "running")
        .map(
          (a: any) =>
            `${a.animationName ?? a.transitionProperty ?? "js"} on ${id(a.effect?.target)}${a.effect?.pseudoElement ?? ""} vis=${vis(a.effect?.target)}`,
        ),
      nodes: document.querySelectorAll("*").length,
      attrs: w.__battle.renderer.gl.getContextAttributes(),
      quality: w.__arenaPerf?.quality(),
      wh: [w.__battle.renderer.width, w.__battle.renderer.height],
      scale: getComputedStyle(w.__battle.canvas).cssText.length,
    };
  });
  await page.evaluate(() => (window as any).__raf.clear());
  // A trace of 6 s of play.
  const events: any[] = [];
  cdp.on("Tracing.dataCollected", (e: any) => events.push(...e.value));
  await cdp.send("Tracing.start", {
    traceConfig: {
      includedCategories: [
        "devtools.timeline",
        "disabled-by-default-devtools.timeline",
        "cc",
        "viz",
        "disabled-by-default-viz.quads",
      ],
      recordMode: "recordAsMuchAsPossible",
    },
  } as any);
  await page.waitForTimeout(6000);
  const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.end");
  await done;
  const sum: Record<string, [number, number]> = {};
  for (const e of events)
    if (e.ph === "X") {
      const s = (sum[e.name] ??= [0, 0]);
      s[0]++;
      s[1] += (e.dur ?? 0) / 1000;
    }
  // What the browser draws for each frame it shows: quads by kind, and their area in device pixels.
  const quads: any = {
    frames: 0,
    tiles: 0,
    area: 0,
    solid: 0,
    mem: 0,
    byLayer: {},
  };
  for (const e of events)
    if (/viz.quads/.test(e.cat) && e.args?.snapshot?.active_tiles) {
      const seen = new Set<string>();
      quads.frames++;
      for (const t of e.args.snapshot.active_tiles) {
        if (
          seen.has(t.id) ||
          t.combined_priority.priority_bin !== "NOW" ||
          t.combined_priority.distance_to_visible
        )
          continue;
        seen.add(t.id);
        quads.mem += t.gpu_memory_usage ?? 0;
        if (t.draw_info.is_solid_color || t.draw_info.is_transparent) {
          quads.solid++;
          continue;
        }
        const [, , w, h] = t.content_rect;
        quads.tiles++;
        quads.area += w * h;
        quads.byLayer[t.layer_id] = (quads.byLayer[t.layer_id] ?? 0) + w * h;
      }
    }
  const raf = await page.evaluate(() => [...(window as any).__raf]);
  if (process.env.SHOT)
    await page.screenshot({ path: process.env.SHOT, scale: "css" });
  appendFileSync(
    process.env.PACE_OUT!,
    JSON.stringify({
      tag: env("TAG", ""),
      level: LEVEL,
      ...cfg,
      quads,
      layers: named,
      changes,
      page: page1,
      raf,
      trace: Object.fromEntries(
        Object.entries(sum)
          .sort((a, b) => b[1][1] - a[1][1])
          .slice(0, 70),
      ),
    }) + "\n",
  );
});
