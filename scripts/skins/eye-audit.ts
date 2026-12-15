// Audit: every champion's eyes, base and every Shop skin, front view.
// Measures, per skin: the iris ring against the dark eye (INK), the eye's
// edge against the face right round it, how much of the eye shows (not
// covered), and a Legendary/Mythical finish's trim against the ring.
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { CHARACTERS } from "../../packages/shared/src/index";
import {
  creatureLayers,
  creatureSvgRenderer,
  paletteFor,
  lookFor,
} from "../../apps/client/src/creature-design";
import {
  mythicEyeInk,
  legendEyeInk,
} from "../../apps/client/src/skins/mythic-eyes";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";

const INK = "#1b1636";
const VB = "60 70 80 46"; // both eyes (x 79/121, y 93)
const S = 8; // px per unit
const ids = Object.keys(CHARACTERS) as CharacterId[];
type Row = {
  id: string;
  skin: string;
  rarity: string;
  collection: string;
  ring: string;
  trim?: string;
  svgFull: string;
  svgNoEye: string;
  svgEye: string;
};
const rows: Row[] = [];
const hexes = (s: string) =>
  [...s.matchAll(/fill="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/g)].map((m) =>
    m[1].toLowerCase(),
  );
const norm = (c: string) =>
  c.length === 4 ? "#" + [...c.slice(1)].map((x) => x + x).join("") : c;
for (const id of ids) {
  const looks: (null | { skin: string; rarity: string; collection: string })[] =
    [
      null,
      ...CHAMPION_SKINS.filter((s) => s.champion === id).map((s) => ({
        skin: s.id,
        rarity: s.rarity,
        collection: s.collection ?? "",
      })),
    ];
  for (const l of looks) {
    const look = l ? { skin: l.skin, stage: 1 } : null;
    const { layers } = creatureLayers(id, "down", "normal", look) as any;
    const fills = hexes(String(layers.eyes))
      .map(norm)
      .filter((c) => c !== INK && c !== "#ffffff");
    const ring = fills[0] ?? INK;
    const art = look ? SKIN_ART[look.skin] : undefined;
    const ink =
      mythicEyeInk(id, lookFor(id, look) ? art : undefined) ??
      legendEyeInk(lookFor(id, look)?.skin, art);
    const r = creatureSvgRenderer(id, "down", "normal", look);
    const all = Object.keys(layers) as any[];
    rows.push({
      id,
      skin: l?.skin ?? "(base)",
      rarity: l?.rarity ?? "base",
      collection: l?.collection ?? "",
      ring,
      trim: ink?.trim,
      svgFull: r(undefined, VB),
      svgNoEye: r(undefined, VB, ["eyes"]),
      svgEye: r(
        undefined,
        VB,
        all.filter((p: string) => p !== "eyes"),
      ),
    });
  }
}
// Runs in the page (plain JS: no TypeScript, no helpers from Node).
const PAGE_FN = `async ({ full, noEye, eye, W, H }) => {
  const load = (svg) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg", '<svg width="' + W + '" height="' + H + '"')); });
  const px = async (svg) => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.drawImage(await load(svg), 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
  const a = await px(full), b = await px(noEye), e = await px(eye);
  const mask = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) mask[i] = e[i * 4 + 3] > 128 ? 1 : 0;
  let eyeN = 0, shown = 0;
  for (let i = 0; i < W * H; i++) if (mask[i]) { eyeN++; const d = Math.abs(a[i*4]-b[i*4]) + Math.abs(a[i*4+1]-b[i*4+1]) + Math.abs(a[i*4+2]-b[i*4+2]); if (d > 24) shown++; }
  const near = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && mask[Y * W + X]) return true; } return false; };
  let sr = 0, sg = 0, sb = 0, n = 0;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const i = y * W + x; if (mask[i] || b[i*4+3] < 200) continue; if (near(x, y, 5)) { sr += b[i*4]; sg += b[i*4+1]; sb += b[i*4+2]; n++; } }
  return { shown: eyeN ? shown / eyeN : 0, around: n ? [sr / n, sg / n, sb / n] : null };
}`;
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
const page = await browser.newPage();
await page.setContent("<canvas id=c></canvas>");
const W = 80 * S,
  H = 46 * S;
const out: any[] = [];
for (const row of rows) {
  const m: any = await page.evaluate(
    `(${PAGE_FN})(${JSON.stringify({ full: row.svgFull, noEye: row.svgNoEye, eye: row.svgEye, W, H })})`,
  );
  out.push({
    id: row.id,
    skin: row.skin,
    rarity: row.rarity,
    collection: row.collection,
    ring: row.ring,
    trim: row.trim,
    ...m,
  });
}
await browser.close();
writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(out.length, "rows");
