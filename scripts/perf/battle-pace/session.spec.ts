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
  openPlaza,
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

test("session", async ({ browser }) => {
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

  await context.addInitScript(() => {
    const w = window as any;
    w.__gls = [];
    w.__c2d = [];
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: any,
      kind: any,
      ...a: any[]
    ) {
      const c: any = (get as any).call(this, kind, ...a);
      if (c && !c.__seen) {
        try {
          c.__seen = true;
        } catch {}
        if (/webgl/.test(kind)) {
          const at = (new Error().stack ?? "")
            .split("\n")
            .slice(2, 9)
            .map((l) =>
              l
                .trim()
                .replace(/^at /, "")
                .replace(
                  /\(?http.*?\/(src\/|deps\/)?([\w.-]+\.(ts|js))[^)]*\)?/,
                  "$2",
                ),
            )
            .join(" < ");
          const rec: any = {
            canvas: new WeakRef(this),
            gl: new WeakRef(c),
            at: at.slice(0, 160),
            tex: new Map(),
            draws: 0,
          };
          w.__gls.push(rec);
          let bound: any = null;
          const bind = c.bindTexture;
          c.bindTexture = (t: any, x: any) => {
            bound = x;
            bind.call(c, t, x);
          };
          const up = c.texImage2D;
          c.texImage2D = (...p: any[]) => {
            const src = p.length > 6 ? { width: p[3], height: p[4] } : p[5];
            if (bound && src) {
              bound.__id ??= Symbol();
              rec.tex.set(
                bound.__id,
                (src.width || src.videoWidth || 0) *
                  (src.height || src.videoHeight || 0) *
                  4,
              );
            }
            up.apply(c, p as any);
          };
          const del = c.deleteTexture;
          c.deleteTexture = (x: any) => {
            if (x?.__id) rec.tex.delete(x.__id);
            del.call(c, x);
          };
          const dr = c.drawArrays;
          c.drawArrays = (...p: any[]) => {
            rec.draws++;
            dr.apply(c, p as any);
          };
        } else w.__c2d.push(new WeakRef(this));
      }
      return c;
    };
    const di = CanvasRenderingContext2D.prototype.drawImage;
    w.__di = 0;
    CanvasRenderingContext2D.prototype.drawImage = function (...a: any[]) {
      w.__di++;
      return (di as any).apply(this, a);
    };
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log("[page error] " + e.message));
  await exposeBattleGame(page, "__battle");
  await skipTour(page);
  const rows: any[] = [],
    cdp = await context.newCDPSession(page);
  const look = async (at: string) => {
    await page.evaluate(() => {
      const w = window as any;
      w.__raf.clear();
      w.__di = 0;
      w.__gls.forEach((g: any) => (g.draws = 0));
    });
    const t0 = Date.now();
    await page.waitForTimeout(4000);
    const dt = (Date.now() - t0) / 1000;
    await cdp.send("HeapProfiler.collectGarbage");
    const r = await page.evaluate((dt) => {
      const w = window as any,
        c2 = w.__c2d.map((r: any) => r.deref()).filter(Boolean);
      const raf: any = [...w.__raf]
        .map(([k, n]: any) => [Math.round((n / dt) * 10) / 10, k])
        .filter((x: any) => x[0] > 0.5)
        .sort((a: any, b: any) => b[0] - a[0])
        .slice(0, 8);
      return {
        raf,
        di: Math.round(w.__di / dt),
        c2dN: c2.length,
        c2dMB: Math.round(
          c2.reduce((a: number, c: any) => a + c.width * c.height * 4, 0) / 1e6,
        ),
        c2dBig: c2
          .filter((c: any) => c.width * c.height > 4e5)
          .map((c: any) => `${c.width}x${c.height}${c.isConnected ? "+" : ""}`)
          .slice(0, 30),
        gls: w.__gls.map((g: any) => {
          const c = g.canvas.deref(),
            gl = g.gl.deref();
          return !gl
            ? "gone"
            : {
                lost: gl.isContextLost(),
                size: c && `${c.width}x${c.height}`,
                on: c?.isConnected,
                tex: g.tex.size,
                MB: Math.round(
                  [...g.tex.values()].reduce((a: any, b: any) => a + b, 0) /
                    1e6,
                ),
                drawsPerS: Math.round(g.draws / dt),
                at: g.at,
              };
        }),
        dom: document.querySelectorAll("*").length,
        anims: document.getAnimations().filter((a) => a.playState === "running")
          .length,
        top: w.__battle?.scene?.getScene("arena")?.children?.length,
        heap: Math.round((performance as any).memory.usedJSHeapSize / 1e6),
      };
    }, dt);
    rows.push({ at, ...r });
  };
  const match = async (name: string, mode: string, court: string) => {
    const c2 = {
      ...cfg,
      mode,
      court,
      heroes:
        mode === "duel"
          ? ["pyranda", "terradon"]
          : ["pyranda", "mystowl", "astrabun", "pangrove"],
    };
    await page.evaluate(
      (c) =>
        (window as any).__room("pvp", {
          mode: c.mode,
          phase: "playing",
          arena: c.court,
        }),
      c2,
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
    }, c2);
    await page.evaluate(() => {
      const w = window as any;
      w.__loop = setInterval(() => w.__tick(), 33);
    });
    await page.waitForTimeout(5000);
    await look(name);
    await page.evaluate(() => clearInterval((window as any).__loop));
    await page.click("#battle-menu");
    await page.click("#exit-room");
    await page.evaluate(() => {
      const d = document.querySelector<HTMLDialogElement>("#dialog");
      if (d?.open)
        document.querySelector<HTMLButtonElement>("#close-dialog")?.click();
    });
    await page.locator("#lobby-play").waitFor({ timeout: 20000 });
    await page.waitForTimeout(1500);
  };
  await openPlaza(page);
  await page.waitForTimeout(2000);
  if (env("PLAZA", "1") === "1") await look("plaza");
  await page.click('#hub-scenes [data-hub-scene="lobby"]');
  await page.waitForTimeout(2500);
  await look("lobby");
  await match("duel 1", "duel", "ember-forge");
  await match("duel 2", "duel", "crystal-hollow");
  await match("teams 3", "teams", "frostbite-lake");
  await look("lobby after");
  appendFileSync(
    process.env.PACE_OUT!,
    JSON.stringify({ tag: env("TAG", ""), level: LEVEL, rows }) + "\n",
  );
});
