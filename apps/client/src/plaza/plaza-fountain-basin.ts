/**
 * The wishing fountain's standing water, every frame: the basin's, broken
 * up by what falls in it, and the rings in its two bowls. It is the game's
 * water (../water), small and close. What falls, sprays and turns over it is
 * plaza-fountain-water.ts; the stone and the still water's colour are baked
 * (plaza-fountain-art.ts).
 */
import { GFX } from "../hub-art/gfx";
import { createMeltingLayer } from "../water/melting-layer";
import { LOOP, SHEETS } from "../water/sheets";
import {
  type Box,
  drawLoop,
  drawRings,
  drawSliver,
  sliverAt,
} from "../water/water-marks";
import { fountainBasin, waterOf } from "./plaza-fountain-art";

type G = CanvasRenderingContext2D;
export interface FountainLook {
  /** Low graphics: the swell and fewer rings, no glints. */
  low: boolean;
  /** Reduce motion: one still moment. */
  reduced: boolean;
  /** Sun glints on the basin (by day). */
  glints: boolean;
}
export interface Basin {
  rx: number;
  ry: number;
  wall: number;
}
export interface Bowl {
  /** Its lip's height, and its radii. */
  by: number;
  rx: number;
  ry: number;
}

const FACE = SHEETS["face-day"];
/** A tile of the swell, px wide: finer than the pond's, in so small a
 * basin. */
const TILE_WIDE = 143;
/** The water's pixels for one of the world's (a tile at its own size). */
const SCALE = { full: FACE.w / TILE_WIDE, low: 1.25 } as const;
/** How strong the swell stands. */
const SWELL = 0.62;
/** Rings from where the falls land out to the wall: the ellipse's radii,
 * how many at once and how long each takes. */
const RINGS = { from: 62, to: 112, flat: 0.62, many: 3, seconds: 4.2 } as const;
const GLINTS = 7;

/** Coins on the bottom: where each lies. */
const COINS = Array.from({ length: 16 }, (_, k) => {
  const a = k * 2.399,
    r = 0.42 + ((k * 37) % 50) / 100;
  return { x: Math.cos(a) * 96 * r, y: 2 + Math.sin(a) * 50 * r };
});
/** The coins' faces, each as strong as `shine` says. */
function coinFaces(g: G, color: string, shine: (k: number) => number) {
  g.fillStyle = color;
  const a0 = g.globalAlpha;
  COINS.forEach(({ x, y }, k) => {
    const a = shine(k);
    if (a <= 0) return;
    g.globalAlpha = a0 * a;
    g.beginPath();
    g.ellipse(x - 0.5, y - 0.6, 3.4, 1.9, 0, 0, 7);
    g.fill();
  });
  g.globalAlpha = a0;
}
/** The coins under the swell, each with its dark edge. */
function coins(g: G) {
  g.fillStyle = "rgba(160,110,20,.55)";
  for (const { x, y } of COINS) {
    g.beginPath();
    g.ellipse(x, y, 4.2, 2.4, 0, 0, 7);
    g.fill();
  }
  coinFaces(g, "rgb(255,214,91)", () => 0.7);
}

export function createFountainBasin(F: Basin) {
  const w = waterOf(F),
    fill = (g: G) => g.ellipse(0, w.dy, w.rx, w.ry, 0, 0, Math.PI * 2),
    box = { x: -w.rx, y: w.dy - w.ry, w: w.rx * 2, h: w.ry * 2 },
    layer = createMeltingLayer({
      what: "the fountain's water",
      stripes: 4,
      seconds: LOOP / FACE.frames,
      within: fill,
    }),
    tiles: Box[] = [];
  const tall = (TILE_WIDE * FACE.h) / FACE.w;
  for (let x = box.x; x < w.rx; x += TILE_WIDE)
    for (let y = box.y; y < w.dy + w.ry; y += tall)
      tiles.push([x, y, TILE_WIDE, tall]);

  return {
    /** The basin's water under the falls, round the basin's centre. */
    draw(g: G, t: number, o: FountainLook) {
      layer.lay(
        g,
        { ...box, scale: o.low ? SCALE.low : SCALE.full },
        t,
        (q, moment, rows) => {
          q.translate(-box.x, -box.y);
          q.beginPath();
          fill(q);
          q.clip();
          GFX.blit(q, fountainBasin(F), 0, 0);
          coins(q);
          q.globalAlpha = SWELL;
          drawLoop(q, "face-day", moment, tiles, {
            top: rows.top + box.y,
            end: rows.end + box.y,
          });
        },
      );
      g.save();
      g.beginPath();
      fill(g);
      g.clip();
      // Each coin catches the light in turn.
      if (!o.low)
        coinFaces(g, "rgb(255,244,205)", (k) =>
          Math.max(0, Math.sin(t * 2.2 + k * 5.3) - 0.2),
        );
      const { from, to, flat, many, seconds } = RINGS,
        n = o.low ? 1 : many;
      for (let i = 0; i < n; i++)
        drawRings(
          g,
          "day",
          0,
          w.dy + 2,
          from,
          to,
          flat,
          (t / seconds + i / n) % 1,
          0.75,
        );
      if (!o.low && o.glints)
        for (let i = 0; i < GLINTS; i++) {
          const { u, v, up } = sliverAt(i + 2000, t),
            a = u * Math.PI * 2,
            r = 0.45 + v * 0.45;
          drawSliver(
            g,
            "sun",
            Math.cos(a) * w.rx * r,
            w.dy + Math.sin(a) * w.ry * r,
            4 + v * 3,
            2.4,
            up * 0.9,
          );
        }
      g.restore();
    },
    /** `n` rings at once on bowl `i`'s own water, where the water above
     * lands in it. */
    bowl(g: G, b: Bowl, i: number, t: number, n: number) {
      const rx = b.rx - 7,
        ry = b.ry - 4.5;
      g.save();
      g.beginPath();
      g.ellipse(0, b.by + 1, rx, ry, 0, 0, 7);
      g.clip();
      for (let k = 0; k < n; k++)
        drawRings(
          g,
          "day",
          0,
          b.by + 1,
          rx * 0.25,
          rx * 1.08,
          ry / rx,
          (t * 0.5 + k / n + i * 0.3) % 1,
        );
      g.restore();
    },
    /** The Plaza is closed: let its canvases go. */
    release: layer.release,
  };
}
export type FountainBasin = ReturnType<typeof createFountainBasin>;
