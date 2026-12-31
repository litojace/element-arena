/**
 * What a session leaves behind: Plaza, Lobby, two duels, a 2v2 and the Lobby
 * again. For each: live WebGL contexts and their textures, canvas memory,
 * who asks for frames, the page's size.
 */
import { test } from "@playwright/test";
import { openPlaza, skipTour } from "../../../tests/visual/helpers";
import {
  REPLAY_HEROES,
  replayPage,
  startFight,
} from "../../../tests/visual/replayed-fight";
import { countFrameAsks, playLive, stopLive } from "./live-fight";
import { FIGHT, record } from "./settings";

test("session", async ({ browser }) => {
  const page = await replayPage(browser, FIGHT.level);
  await page.addInitScript(countFrameAsks);
  await page.addInitScript(watchCanvases);
  await skipTour(page);
  const rows: object[] = [],
    cdp = await page.context().newCDPSession(page);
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
  const match = async (name: string, mode: "duel" | "teams", court: string) => {
    const heroes = REPLAY_HEROES[mode];
    await startFight(page, { ...FIGHT, mode, court, heroes });
    await playLive(page);
    await page.waitForTimeout(5000);
    await look(name);
    await stopLive(page);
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
  await look("plaza");
  await page.click('#hub-scenes [data-hub-scene="lobby"]');
  await page.waitForTimeout(2500);
  await look("lobby");
  await match("duel 1", "duel", "ember-forge");
  await match("duel 2", "duel", "crystal-hollow");
  await match("teams 3", "teams", "frostbite-lake");
  await look("lobby after");
  record({ rows });
});

/** Runs in the page before its own code: every canvas, its textures, draws. */
function watchCanvases() {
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
}
