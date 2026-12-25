/**
 * What a frame of the same fight costs to draw: draws, triangles, filled area
 * by layer, and the time of a painted frame, stepped on a fake clock.
 * COURT, MODE (duel|teams), LEVEL (low|medium|high), WORN (none|aura|skin|pet|all),
 * AURA, SKIN, PET, SECS, EVERY (paint one frame in N), REPS, PACE_OUT (.jsonl).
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
const SECONDS = Number(env("SECS", "16")),
  EVERY = Number(env("EVERY", "10")),
  REPS = Number(env("REPS", "3"));
const cfg = {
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

test("worn", async ({ browser }) => {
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
    let s = 0x5eed;
    Math.random = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    w.__reseed = (n: number) => (s = n);
    localStorage.setItem("ea-perf", "1");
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
  await page.clock.install();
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
      p.x = 700 + (i % 2) * 330;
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
          dx: 0,
          dy: 0,
          aimX: foe.x,
          aimY: foe.y,
          basic: false,
          skill: -1,
        });
      });
      a.tick();
      Math.random = visual;
      w.__snap = structuredClone(m.packSnapshot(a.snapshot()));
      w.__push();
    };
  }, cfg);
  // The looks' art loads in real time.
  for (let i = 0; i < 4; i++) {
    for (let k = 0; k < 6; k++) {
      await page.evaluate(() => (window as any).__tick());
      await page.clock.runFor(33);
    }
    await page.waitForTimeout(700);
  }
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
  await page.evaluate(() => {
    const w = window as any,
      game = w.__battle,
      r = game.renderer,
      gl = r.gl;
    let on = false,
      cur = "none",
      rec: any = null;
    const clip = (p: number[]) => {
      const lim = [0, r.width, 0, r.height];
      for (let e = 0; e < 4; e++) {
        const ax = e >> 1,
          L = lim[e]!,
          s = e & 1 ? -1 : 1,
          out: number[] = [];
        for (let i = 0; i < p.length; i += 2) {
          const j = (i + 2) % p.length,
            a = s * (p[i + ax]! - L),
            b = s * (p[j + ax]! - L);
          if (a >= 0) out.push(p[i]!, p[i + 1]!);
          if (a >= 0 !== b >= 0) {
            const t = a / (a - b);
            out.push(
              p[i]! + t * (p[j]! - p[i]!),
              p[i + 1]! + t * (p[j + 1]! - p[i + 1]!),
            );
          }
        }
        p = out;
        if (!p.length) return 0;
      }
      let A = 0;
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length;
        A += p[i]! * p[j + 1]! - p[j]! * p[i + 1]!;
      }
      return Math.abs(A) / 2;
    };
    const take = (P: any, a: number, b: number) => {
      if (b <= a) return;
      const f = P.vertexViewF32,
        n = P.currentShader.vertexSize / 4,
        k = (rec.by[cur] ??= [0, 0]);
      let A = 0;
      for (let v = a; v + 2 < b; v += 3) {
        const i = v * n;
        A += clip([
          f[i],
          f[i + 1],
          f[i + n],
          f[i + n + 1],
          f[i + 2 * n],
          f[i + 2 * n + 1],
        ]);
      }
      k[0] += A / (r.width * r.height);
      k[1] += (b - a) / 3;
    };
    const pipes = [
      ...new Set([
        ...(r.pipelines.pipelines.entries.values?.() ??
          Object.values(r.pipelines.pipelines.entries)),
      ]),
    ] as any[];
    for (const P of pipes) {
      const flush = P.flush;
      P.flush = function (x: any) {
        if (on && this.vertexCount > 0)
          take(this, this.__from ?? 0, this.vertexCount);
        this.__from = 0;
        return flush.call(this, x);
      };
    }
    const draw = gl.drawArrays;
    let mode = "none";
    gl.drawArrays = function (m: number, f: number, c: number) {
      if (on) {
        rec.draws++;
      }
      if (mode !== "none") draw.call(this, m, f, c);
    };
    const count = (name: string, key: string) => {
      const f = gl[name];
      gl[name] = function (...a: any[]) {
        if (on) rec[key]++;
        else if (w.__live) w.__live[key] = (w.__live[key] ?? 0) + 1;
        return f.apply(this, a);
      };
    };
    count("bindTexture", "binds");
    count("texImage2D", "uploads");
    count("texSubImage2D", "uploads");
    count("bindFramebuffer", "targets");
    count("useProgram", "programs");
    const settle = () => {
      for (const P of pipes)
        if (P.vertexCount > (P.__from ?? 0)) {
          take(P, P.__from ?? 0, P.vertexCount);
          P.__from = P.vertexCount;
        }
    };
    const wrap = (o: any) => {
      if (o.__cost) return;
      o.__cost = true;
      const f = o.renderWebGL;
      o.renderWebGL = function (...a: any[]) {
        if (!on) return f.apply(this, a);
        settle();
        const was = cur;
        cur = `${o.type}|${(+o.depth).toFixed(2)}|${o.blendMode}|${o.texture?.key ?? ""}`;
        f.apply(this, a);
        settle();
        cur = was;
      };
    };
    const paint = () => {
      r.preRender();
      game.scene.render(r);
      r.postRender();
    };
    const px = new Uint8Array(4),
      sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    // Our own step, timed on the real clock.
    w.__steps = [];
    const cb = game.loop.callback;
    game.loop.callback = (t: number, d: number) => {
      const a = w.__now();
      cb(t, d);
      w.__steps.push(w.__now() - a);
    };
    w.__cost = (reps: number) => {
      let shown = 0,
        all = 0;
      const walk = (l: any[], v: boolean) => {
        for (const o of l) {
          all++;
          const s = v && o.visible && o.alpha > 0;
          if (s) shown++;
          if (o.list) walk(o.list, s);
        }
      };
      for (const s of game.scene.scenes)
        if (s.sys.isActive()) {
          walk(s.children.list, true);
          for (const o of s.children.list) wrap(o);
        }
      const top = game.scene.getScene("arena").children.length;
      rec = { by: {}, draws: 0, binds: 0, uploads: 0, targets: 0, programs: 0 };
      on = true;
      cur = "none";
      for (const P of pipes) P.__from = 0;
      paint();
      on = false;
      const t: number[] = [],
        js: number[] = [];
      for (let i = 0; i < reps; i++)
        for (const m of ["all", "none"]) {
          mode = m;
          sync();
          const a = w.__now();
          paint();
          sync();
          (m === "all" ? t : js).push(w.__now() - a);
        }
      mode = "none";
      const q = w.__arenaPerf;
      return {
        w: r.width,
        h: r.height,
        zoom: game.scene.getScene("arena").cameras.main.zoom,
        top,
        all,
        shown,
        ms: Math.min(...t),
        js: Math.min(...js),
        quality: q?.quality(),
        fx: q?.fx(),
        ...rec,
      };
    };
    w.__picture = () => {
      mode = "all";
      paint();
      const u = game.canvas.toDataURL("image/jpeg", 0.85);
      mode = "none";
      return u;
    };
    w.__reseed(77);
  });
  const AURAS = [
    "none",
    "candy",
    "retro",
    "garden",
    "seaside",
    "firefly",
    "music",
    "festival",
    "winter",
    "steamworks",
    "crystal",
    "rune",
    "galaxy",
    "borealis",
    "mountain",
    "lullaby",
    "astral",
    "halo",
    "ember",
    "tidal",
    "trailblazer",
    "spark",
    "solar",
    "founder",
  ];
  const LOOKS = [
    ...AURAS.map((a) => ({
      name: a,
      aura: a === "none" ? undefined : a + "-aura",
    })),
    ...(process.env.SKINS ?? "")
      .split(",")
      .filter(Boolean)
      .map((k) => ({ name: k, skin: k })),
    { name: "pet", pet: cfg.pet },
  ] as any[];
  for (const look of LOOKS) {
    await page.evaluate((l) => {
      const w = window as any,
        me = w.__arena.players[0];
      me.raidLook = l.aura ? { aura: l.aura } : undefined;
      me.championLooks = l.skin
        ? { pyranda: { skin: l.skin, stage: 3 } }
        : undefined;
      me.pet = l.pet
        ? { species: l.pet.split("-")[1], skin: l.pet, power: false }
        : undefined;
      w.__arena.players[1].x = me.x + 330;
    }, look);
    const step = async (n: number) => {
      for (let k = 0; k < n; k++) {
        await page.evaluate(() => (window as any).__tick());
        await page.clock.runFor(34);
      }
    };
    await step(4);
    if (look.skin || look.pet) {
      await page.waitForTimeout(700);
      await step(4);
      await page.waitForTimeout(500);
      await step(4);
    }
    const rows: any[] = [];
    for (let k = 0; k < 8; k++) {
      await step(6);
      rows.push(
        await page.evaluate(
          (n) => ({ ...(window as any).__cost(n), live: null, steps: [0] }),
          REPS,
        ),
      );
    }
    appendFileSync(
      process.env.PACE_OUT!,
      JSON.stringify({
        tag: env("TAG", ""),
        level: LEVEL,
        ...cfg,
        worn: look.name,
        rows,
      }) + "\n",
    );
  }
});
