import { SKETCHES } from "/home/user/element-arena/apps/client/src/skins/mythic-moments/sketches";
import { voidTone, goldTone, mythicScene } from "/home/user/element-arena/apps/client/src/skins/mythic-moments";
import { SKIN_ART } from "/home/user/element-arena/apps/client/src/skins/skin-art";
import { GOLDMEND_LOOK } from "/home/user/element-arena/apps/client/src/skins/goldmend-look";
import { LEGEND_VICTORIES } from "/home/user/element-arena/apps/client/src/skins/legend-victories";
import { cornerCounter, recorder } from "/home/user/element-arena/tests/unit/fx-recorder";
const V = voidTone(SKIN_ART["mystowl-oracle"])!, G = goldTone(GOLDMEND_LOOK.voltkit!);
const all: Record<string, any> = Object.fromEntries(Object.entries(SKETCHES).map(([id, s]) => [id, { length: s.length, draw: (g: any, t: number, p: boolean) => (s as any).draw(g, g, 0, 0, 1, t, 0.4, p, /gate|sword/.test(id) ? V : G) }]));
for (const slot of ["entrance", "victory"] as const) for (const k of ["voltkit-stormcrown", "voltkit-goldmend"]) { const m = mythicScene(slot, SKIN_ART[k])!; all[`now ${k} ${slot}`] = { length: m.length, draw: (g: any, t: number, p: boolean) => m.draw(g, g, t, 0.4, p) }; }
for (const [id, l] of Object.entries(LEGEND_VICTORIES)) all[id] = { length: l.length, draw: (g: any, t: number, p: boolean) => l.draw(g, 0, 0, 1, t, 0.4, p) };
for (const [id, s] of Object.entries(all)) {
  const most = [0, 0], r = recorder(0.2);
  for (let t = 0; t <= s.length; t += 1 / 60) for (const p of [0, 1]) { const c = cornerCounter(); s.draw(c.g, t, !!p); most[p] = Math.max(most[p], c.corners()); if (!p) s.draw(r.g, t, false); }
  const b = r.bounds();
  console.log(id.padEnd(34), "corners", most, "x", b.minX.toFixed(0), b.maxX.toFixed(0), "top", (21 - b.minY).toFixed(0), "below floor", (b.maxY - 21).toFixed(0));
}
