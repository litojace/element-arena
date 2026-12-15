// The Founder aura review sheet, drawn in the browser by
// scripts/founder/sheets.spec.ts: each candidate around several champions
// from the front, the side and behind, and a strip of its motion. The
// champion is the game's own SVG (creatureSvg) and the aura goes through the
// canvas stand-in the Plaza and the Shop use (fx-canvas.ts), behind the
// champion for the ring and far items and over it for the near ones, as in
// a battle. Sized as the game sizes an aura (aura-size.ts, ground.ts).
import type { CharacterId } from "@arena/shared";
import {
  creatureSvg,
  groundEllipse,
  CREATURE_VIEWBOX,
} from "../../apps/client/src/creature-design";
import { canvasGraphics } from "../../apps/client/src/skins/fx-canvas";
import { AURA_ART_SCALE } from "../../apps/client/src/aura-size";
import {
  BATTLE_GROUND_FLAT,
  footprintScale,
} from "../../apps/client/src/ground";
import {
  heartAura,
  keystoneAura,
  sproutAura,
  type AuraOption,
  type FounderPalette,
} from "./aura-options";

export const PALETTES: Record<string, FounderPalette> = {
  keystone: { main: 0x8c9bff, deep: 0x2b3480, shine: 0xeef2fb },
  heart: { main: 0xff7aa6, deep: 0xa3265c, shine: 0xfff3e6 },
  sprout: { main: 0x3fd6a4, deep: 0x13704f, shine: 0xffd65b },
};
const OPTIONS: Record<string, (p: FounderPalette) => AuraOption> = {
  keystone: keystoneAura,
  heart: heartAura,
  sprout: sproutAura,
};
const [VX, VY, VW, VH] = CREATURE_VIEWBOX.split(" ").map(Number);

/** One champion in one view with the aura at `now`, `px` pixels per art unit. */
function cell(
  option: string,
  id: CharacterId,
  view: "down" | "left" | "up",
  now: number,
  px: number,
  lavish = true,
  reduced = false,
) {
  // Room below the art for the ring in front of the feet.
  const w = Math.round(VW * px),
    h = Math.round((VH + 34) * px);
  const box = document.createElement("div");
  box.className = "cell";
  box.style.cssText = `position:relative;width:${w}px;height:${h}px`;
  const layer = () => {
    const c = document.createElement("canvas");
    c.width = w * 2;
    c.height = h * 2;
    c.style.cssText = `position:absolute;inset:0;width:${w}px;height:${h}px`;
    return c;
  };
  const back = layer(),
    front = layer();
  const img = document.createElement("img");
  img.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(creatureSvg(id, view));
  img.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${Math.round(VH * px)}px`;
  const ground = groundEllipse(id);
  const draw = OPTIONS[option](PALETTES[option]);
  const ctxs = [back, front].map((c) => {
    const ctx = c.getContext("2d")!;
    ctx.scale(2 * px, 2 * px);
    ctx.translate(ground.cx - VX, ground.cy - VY);
    const k = AURA_ART_SCALE * footprintScale(id);
    ctx.scale(k, k);
    return canvasGraphics(ctx) as any;
  });
  draw(ctxs[0], now, reduced, ctxs[1], BATTLE_GROUND_FLAT, lavish);
  box.append(back, img, front);
  return box;
}

const label = (text: string, cls = "label") => {
  const el = document.createElement("div");
  el.className = cls;
  el.textContent = text;
  return el;
};

/** The whole sheet for one candidate. */
export function renderAuraSheet(
  option: string,
  title: string,
  champions: CharacterId[],
) {
  document.body.innerHTML = "";
  document.body.append(label(title, "title"));
  const grid = document.createElement("div");
  grid.className = "grid";
  grid.style.gridTemplateColumns = "repeat(6, auto)";
  for (const id of champions)
    for (const [view, name] of [
      ["down", "front"],
      ["left", "side"],
      ["up", "back"],
    ] as const) {
      const wrap = document.createElement("div");
      wrap.append(cell(option, id, view, 1500, 1.6), label(`${id} · ${name}`));
      grid.append(wrap);
    }
  document.body.append(grid);
  // Motion: one turn of the orbit (9 s, aura-turn.ts) in eight steps.
  document.body.append(
    label("Motion: one 9-second turn, every 1.125 s (front view, High)", "sub"),
  );
  const strip = document.createElement("div");
  strip.className = "strip";
  for (let i = 0; i < 8; i++) {
    const wrap = document.createElement("div");
    wrap.append(
      cell(option, champions[0], "down", i * 1125, 0.85),
      label(`${(i * 1.125).toFixed(2)} s`),
    );
    strip.append(wrap);
  }
  document.body.append(strip);
  // Low graphics and Reduce motion: no glints, a still frame.
  document.body.append(
    label("Low graphics (no glints) · Reduce motion (still)", "sub"),
  );
  const quiet = document.createElement("div");
  quiet.className = "strip";
  for (const [lavish, reduced, name] of [
    [false, false, "Low"],
    [true, true, "Reduce motion"],
  ] as const) {
    const wrap = document.createElement("div");
    wrap.append(
      cell(option, champions[0], "down", 1500, 0.85, lavish, reduced),
      label(name),
    );
    quiet.append(wrap);
  }
  document.body.append(quiet);
}
(window as any).renderAuraSheet = renderAuraSheet;
(window as any).sheetReady = true;
