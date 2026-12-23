// The Founder aura's review sheet, drawn in the browser by
// scripts/founder/sheets.spec.ts: the real aura (collection-fx.ts, as every
// screen draws it) round several champions from the front, the side and
// behind, a strip of its motion, and Low and Reduce motion. The champion is
// the game's own SVG (creatureSvg); the aura goes through the canvas
// stand-in the Plaza and the Shop use (fx-canvas.ts), the ring and far
// items behind the champion and the near ones over it, as in a battle.
// Sized as the game sizes an aura (aura-size.ts, ground.ts).
import type { CharacterId } from "@arena/shared";
import {
  creatureSvg,
  groundEllipse,
  CREATURE_VIEWBOX,
} from "../../apps/client/src/creature-design";
import { canvasGraphics } from "../../apps/client/src/skins/fx-canvas";
import { drawCollectionAura } from "../../apps/client/src/skins/collection-fx";
import { AURA_ART_SCALE } from "../../apps/client/src/aura-size";
import { BATTLE_SHADOW_FLAT } from "../../apps/client/src/battle/fighter-shadow";
import { footprintScale } from "../../apps/client/src/ground";

const [VX, VY, VW, VH] = CREATURE_VIEWBOX.split(" ").map(Number);

/** One champion in one view wearing `aura` at `now`, `px` pixels per art unit. */
function cell(
  aura: string,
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
  const [g, f] = [back, front].map((c) => {
    const ctx = c.getContext("2d")!;
    ctx.scale(2 * px, 2 * px);
    ctx.translate(ground.cx - VX, ground.cy - VY);
    const k = AURA_ART_SCALE * footprintScale(id);
    ctx.scale(k, k);
    return canvasGraphics(ctx) as any;
  });
  // A sheet-only aura a script registered (__sheetAuras: a variant to
  // show the owner), or the game's own.
  const extra = (window as any).__sheetAuras?.[aura];
  if (extra)
    extra(
      {
        g,
        front: f,
        x: 0,
        y: 0,
        t: reduced ? 0 : now,
        reduced,
        flat: BATTLE_SHADOW_FLAT,
        lift: 0,
      },
      now,
      lavish,
    );
  else
    drawCollectionAura(
      g,
      aura,
      0,
      0,
      now,
      reduced,
      f,
      BATTLE_SHADOW_FLAT,
      0,
      lavish,
    );
  box.append(back, img, front);
  return box;
}

const label = (text: string, cls = "label") => {
  const el = document.createElement("div");
  el.className = cls;
  el.textContent = text;
  return el;
};

/** The whole sheet for one aura. */
export function renderAuraSheet(
  aura: string,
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
      wrap.append(cell(aura, id, view, 1500, 1.6), label(`${id} · ${name}`));
      grid.append(wrap);
    }
  document.body.append(grid);
  // Motion: one turn of the orbit (9 s, aura-turn.ts) in eight steps.
  document.body.append(
    label("Motion: one 9-second turn, every 1.125 s (front, High)", "sub"),
  );
  const strip = document.createElement("div");
  strip.className = "strip";
  for (let i = 0; i < 8; i++) {
    const wrap = document.createElement("div");
    wrap.append(
      cell(aura, champions[0], "down", i * 1125, 0.85),
      label(`${(i * 1.125).toFixed(2)} s`),
    );
    strip.append(wrap);
  }
  document.body.append(strip);
  document.body.append(
    label("Low graphics (no extra layers) · Reduce motion (still)", "sub"),
  );
  const quiet = document.createElement("div");
  quiet.className = "strip";
  for (const [lavish, reduced, name] of [
    [false, false, "Low"],
    [true, true, "Reduce motion"],
  ] as const) {
    const wrap = document.createElement("div");
    wrap.append(
      cell(aura, champions[0], "down", 1500, 0.85, lavish, reduced),
      label(name),
    );
    quiet.append(wrap);
  }
  document.body.append(quiet);
}
(window as any).renderAuraSheet = renderAuraSheet;
(window as any).sheetReady = true;

/**
 * One frame of the side-by-side clip (scripts/founder/clips.spec.ts): the
 * auras in columns, one champion in one view, at `now`.
 */
export function renderClipFrame(
  auras: [string, string][],
  champion: CharacterId,
  view: "down" | "left" | "up" | "right",
  now: number,
) {
  document.body.innerHTML = "";
  const row = document.createElement("div");
  row.className = "strip";
  for (const [aura, name] of auras) {
    const wrap = document.createElement("div");
    wrap.append(
      label(name, "clip-label"),
      cell(aura, champion, view as any, now, 1.3),
    );
    row.append(wrap);
  }
  document.body.append(row);
}
(window as any).renderClipFrame = renderClipFrame;
