
/** floor-count.ts <recording.json> <level> [frames=130] [time]: commands and written points of each effect layer, tick by tick; with BY=1 callers on the floor layers at the given ticks. */
import { readFileSync } from "node:fs";
import { RaidPlayer, type Level } from "./raid-player";
const [file, level = "low", upto = "130", timed] = process.argv.slice(2);
const recording = JSON.parse(readFileSync(file, "utf8")), last = Math.min(Number(upto), recording.snaps.length - 1);
await RaidPlayer.open(recording, level as Level, { width: 844, height: 390, scale: 1 }, !timed, false, async (raid: any) => {
  await raid.settle(0);
  const rows: any[] = [];
  for (let f = 0; f <= last; f++) {
    if (timed) { rows.push([f, await raid.time(f)]); continue; }
    await raid.step(f);
    rows.push([f, await raid.p.evaluate(() => { const sc = (window as any).__game.scene.getScene("arena"), l: any = {}; let all = 0;
      for (const o of sc.children.list) if (o.commandBuffer) { all += o.commandBuffer.length; const d = Math.abs(o.depth - 0.28) < 1e-3 ? "floorSolid" : Math.abs(o.depth - 0.3) < 1e-3 ? "floor" : Math.abs(o.depth + 4) < 1e-3 ? "ground" : "rest"; l[d] = (l[d] ?? 0) + o.commandBuffer.length; }
      return { all, ...l }; })]);
  }
  if (timed) { const q = (a: number, b: number) => { const v = rows.filter((r) => r[0] >= a && r[0] < b).map((r) => r[1]).sort((x, y) => x - y); return v[v.length >> 1]?.toFixed(1); };
    for (let a = 0; a < last; a += 26) console.log("ticks", a, "-", a + 26, "median ms", q(a, a + 26)); }
  else for (const [f, r] of rows) if (f % 13 === 0) console.log(f, JSON.stringify(r));
});
