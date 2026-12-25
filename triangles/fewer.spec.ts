import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { openHub, skipTour } from "../../../tests/visual/helpers";
import { replayPage, settleFight, startFight, stepFight } from "../../../tests/visual/replayed-fight";
import { EVERY, FIGHT, PLAY_SECONDS, record } from "./settings";
const SETS = ["", "A", "B", "C", "F", "ABCF", "again"];
test("fewer", async ({ browser }) => {
  test.setTimeout(500_000);
  const page = await replayPage(browser, FIGHT.level);
  await page.clock.install(); await skipTour(page); await openHub(page);
  await startFight(page, FIGHT); await settleFight(page);
  await page.evaluate(install);
  const rows: any[] = [];
  for (let i = 0; i < (PLAY_SECONDS * 60) / EVERY; i++) {
    await stepFight(page, EVERY / 2 - 1);
    await page.evaluate(() => void ((window as any).__trialOn = true));
    await stepFight(page, 1);
    await page.evaluate(() => void ((window as any).__trialOn = false));
    const row: any = {};
    for (const set of SETS) {
      const { url, ...n } = await page.evaluate((s) => (window as any).__paintWith(s), set);
      row[set || "as it is"] = n;
      if (process.env.FRAMES && ["", "ABCF"].includes(set)) writeFileSync(`${process.env.FRAMES}/${FIGHT.heroes[0]}-${String(i).padStart(2, "0")}-${set || "now"}.png`, Buffer.from(url.split(",")[1]!, "base64"));
    }
    rows.push(row);
  }
  record({ heroes: FIGHT.heroes, rows });
});
function install() {
  const w = window as any, game = w.__battle, r = game.renderer,
    layer = game.scene.getScene("arena").children.list.find((o: any) => o.type === "Graphics"), proto = Object.getPrototypeOf(layer);
  w.__trial = (g: any, key: string, draw: (few: boolean) => void) => {
    const from = g.commandBuffer.length; draw(false);
    if (!w.__trialOn) return;
    const end = g.commandBuffer.length; draw(true);
    (g.__swaps ??= []).push([key, from, end, g.commandBuffer.splice(end)]);
  };
  const clear = proto.clear;
  proto.clear = function (...a: unknown[]) { this.__swaps = []; return clear.apply(this, a); };
  const entries = r.pipelines.pipelines.entries, pipes = [...new Set(entries.values?.() ?? Object.values(entries))] as any[];
  let sent = 0;
  for (const p of pipes) { const flush = p.flush; p.flush = function (x: unknown) { sent += this.vertexCount; return flush.call(this, x); }; }
  const total = () => pipes.reduce((s, p) => s + p.vertexCount, sent) / 3;
  let first: Uint8Array;
  w.__paintWith = (set: string) => {
    const keys = set === "again" ? "" : set, render = proto.renderWebGL; let swapped = 0;
    w.__fewer = keys;
    proto.renderWebGL = function (...a: unknown[]) {
      const list = this.commandBuffer, swaps = (this.__swaps ?? []).filter((s: any) => keys.includes(s[0]));
      if (swaps.length) {
        const all = [...list], out: number[] = []; let at = 0;
        for (const [, from, end, alt] of swaps) { for (; at < from; at++) out.push(all[at]); for (const n of alt) out.push(n); at = end; swapped++; }
        for (; at < all.length; at++) out.push(all[at]);
        this.commandBuffer = out;
      }
      try { return render.apply(this, a); } finally { this.commandBuffer = list; }
    };
    const from = total();
    try { r.preRender(); game.scene.render(r); r.postRender(); } finally { proto.renderWebGL = render; w.__fewer = ""; }
    const triangles = total() - from, W = r.width, H = r.height, d = new Uint8Array(W * H * 4), gl = r.gl;
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, d);
    if (!set) first = d;
    let any = 0, over8 = 0, over24 = 0, over64 = 0, most = 0, at = 0;
    for (let k = 0; k < d.length; k += 4) {
      const e = Math.max(Math.abs(d[k]! - first[k]!), Math.abs(d[k + 1]! - first[k + 1]!), Math.abs(d[k + 2]! - first[k + 2]!));
      if (e) any++; if (e > 8) over8++; if (e > 24) over24++; if (e > 64) over64++; if (e > most) { most = e; at = k / 4; }
    }
    let url = "";
    if (!set || set === "ABCF") {
      const c = document.createElement("canvas"); c.width = W; c.height = H; const px = new ImageData(W, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W * 4; x += 4) { const s = (H - 1 - y) * W * 4 + x, o = y * W * 4 + x; px.data[o] = d[s]!; px.data[o + 1] = d[s + 1]!; px.data[o + 2] = d[s + 2]!; px.data[o + 3] = 255; }
      c.getContext("2d")!.putImageData(px, 0, 0); url = c.toDataURL("image/png");
    }
    return { triangles, swapped, any, over8, over24, over64, most, x: at % W, y: H - 1 - Math.floor(at / W), url };
  };
}
