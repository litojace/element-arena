/** where-ms.ts <recording.json> <level>: median ms a tick from 78 to 200: as it is, with every draw call skipped (the processor's part), and without each kind of layer, one tick in turn. */
import { readFileSync } from "node:fs";
import { RaidPlayer, type Level } from "./raid-player";
const [file, level = "low"] = process.argv.slice(2);
const recording = JSON.parse(readFileSync(file, "utf8"));
const KINDS = ["all", "none", "floorSolid", "floor", "ground", "decals", "stands+bands", "top", "images", "court"];
await RaidPlayer.open(recording, level as Level, { width: 844, height: 390, scale: 1 }, false, false, async (raid: any) => {
  await raid.settle(0);
  await raid.p.evaluate(() => { const w = window as any, sc = w.__game.scene.getScene("arena"); w.__hide = "all"; const near = (a: number, b: number) => Math.abs(a - b) < 1e-3;
    const kind = (o: any) => { if (o.commandBuffer) { const d = o.depth; if (near(d, .28)) return "floorSolid"; if (near(d, .3)) return "floor"; if (near(d, -4)) return "ground"; if (near(d, -5)) return "decals"; if (d >= 3.5) return "top"; if (o.__wiped !== undefined && d >= 1) return "stands+bands"; return "other"; } if (o.depth < -5) return "court"; if (o.type === "Image" && /^fx|glow|soft/.test(o.texture?.key ?? "")) return "images"; return "other"; };
    w.__kinds = kind; const P = new Set<any>(); for (const o of sc.children.list) { let p = Object.getPrototypeOf(o); while (p && !Object.prototype.hasOwnProperty.call(p, "renderWebGL")) p = Object.getPrototypeOf(p); if (p) P.add(p); }
    for (const p of P) { const f = p.renderWebGL; p.renderWebGL = function (r: any, s: any, c: any, m: any) { if (w.__hide !== "all" && w.__hide !== "none" && kind(s) === w.__hide) return; f.call(this, r, s, c, m); }; } });
  const by: Record<string, number[]> = {};
  for (let f = 0; f <= 220 && f < recording.snaps.length; f++) {
    const k = KINDS[f % KINDS.length]; await raid.p.evaluate((k: string) => { (window as any).__hide = k; (window as any).__counting = k === "none"; }, k);
    const ms = await raid.time(f); if (f >= 78) (by[k] ??= []).push(ms);
  }
  console.log(KINDS.map((k) => { const v = by[k].sort((a, b) => a - b); return `${k} ${v[v.length >> 1].toFixed(1)}`; }).join(" | "));
});
