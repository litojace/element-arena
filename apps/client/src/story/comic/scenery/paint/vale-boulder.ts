/**
 * The boulder across the road (Terradon asleep: 03-chapter-1.md, panels
 * 1 and 3b), painted in the Vale's look (docs/story-scenery.md). Its mass
 * is the comic's own rock, the Plaza kit's GFX.rock(7) the panels place
 * by `spot`: the same silhouette at the same place in its picture, so the
 * panels' framing, words and motion stay where they are. Only the paint
 * is new: weathered stone lit from the low western sun, a darker east
 * face, cracks and grit, lichen, grass at its foot, its shade cast east; on
 * its crown, the garden Terradon carries (boulder-garden.ts).
 *
 * The picture is wider than GFX.rock's sprite by the same on both sides
 * (room for the shade), so a panel that places it by its centre and
 * height puts the stone exactly where the sprite stood.
 */
import { GFX } from "../../../../hub-art/gfx";
import {
  castShade,
  clamp01,
  css,
  fbm,
  mix,
  pen,
  rng,
  texture,
  tone,
  inkCss,
  type Ctx,
} from "./brush";
import { boulderGarden } from "./boulder-garden";
import { VALE } from "./palette";
import { PAINTED_ROCKS } from "../props";

/**
 * The comic's rock (comic-panel.ts: `GFX.rock(p.rock, ROCK_UNITS)`), the
 * one scenery/props.ts names for this picture.
 */
const SEED = Number(
  Object.entries(PAINTED_ROCKS).find(
    ([, name]) => name === "vale-boulder",
  )?.[0],
);
export const BOULDER_ROCK = { seed: SEED, units: 90 } as const;
/** Picture pixels per sprite unit, and the sprite's size in units. */
const K = 5;
const SPRITE = { w: BOULDER_ROCK.units + 10, h: BOULDER_ROCK.units * 0.8 };
/** Extra width each side, in sprite units (the east shade needs it). */
const SIDE = 20;
export const BOULDER_SIZE = {
  w: (SPRITE.w + SIDE * 2) * K,
  h: SPRITE.h * K,
} as const;

/**
 * The stone's own pixels in the sprite: for each column across the stone
 * (GFX.rock's path runs from -w/2 to w/2 of its anchor), from its first
 * grey pixel (its moss and the grass at its foot are green) down to the
 * path's own foot, a shallow curve 3 units deep in the middle; so the
 * moss patch counts as stone and the foot is smooth where grass crossed
 * it. A column whose stone stands under 4.5 units tall (the sprite's thin
 * lip at its west foot) is left out.
 */
function stoneMask(): HTMLCanvasElement {
  const sprite = GFX.rock(BOULDER_ROCK.seed, BOULDER_ROCK.units).c;
  const mask = document.createElement("canvas");
  mask.width = BOULDER_SIZE.w;
  mask.height = BOULDER_SIZE.h;
  const m = mask.getContext("2d", { willReadFrequently: true });
  if (!m) throw new Error("vale-boulder: no 2D context for its mask");
  m.imageSmoothingQuality = "high";
  m.drawImage(sprite, SIDE * K, 0, SPRITE.w * K, SPRITE.h * K);
  const img = m.getImageData(0, 0, mask.width, mask.height);
  const d = img.data;
  const W = mask.width;
  const half = BOULDER_ROCK.units / 2;
  const anchor = {
    x: (SIDE + SPRITE.w / 2) * K,
    y: BOULDER_ROCK.units * 0.7 * K,
  };
  for (let x = 0; x < W; x++) {
    const t = (x - anchor.x) / (half * K * 2) + 0.5;
    let top = -1;
    if (t > 0 && t < 1)
      for (let y = 0; y < mask.height; y++) {
        const i = (y * W + x) * 4;
        const [r, g, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]];
        if (a > 110 && !(g > r + 18 && g > b + 8)) {
          top = y;
          break;
        }
      }
    const foot = anchor.y + 12 * t * (1 - t) * K;
    const keep = top >= 0 && foot - top > 4.5 * K;
    for (let y = 0; y < mask.height; y++) {
      const i = (y * W + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = 0;
      d[i + 3] = keep && y >= top && y <= foot ? 255 : 0;
    }
  }
  m.putImageData(img, 0, 0);
  return mask;
}

/** The y of the stone's top edge at each x, from its mask. */
function topOf(mask: HTMLCanvasElement) {
  const { width, height } = mask;
  const d = mask
    .getContext("2d", { willReadFrequently: true })!
    .getImageData(0, 0, width, height).data;
  return (x: number) => {
    const column = Math.round(x);
    let y = 0;
    while (y < height && !d[(y * width + column) * 4 + 3]) y++;
    return y;
  };
}

/** The mask's box: the stone's left, right, top and foot, in picture px. */
function boxOf(mask: HTMLCanvasElement) {
  const m = mask.getContext("2d", { willReadFrequently: true })!;
  const d = m.getImageData(0, 0, mask.width, mask.height).data;
  let x0 = mask.width,
    x1 = 0,
    y0 = mask.height,
    y1 = 0;
  for (let y = 0; y < mask.height; y++)
    for (let x = 0; x < mask.width; x++)
      if (d[(y * mask.width + x) * 4 + 3]) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  return { x0, x1, y0, y1 };
}

export function boulder(c: Ctx) {
  const mask = stoneMask();
  const { x0, x1, y0, y1 } = boxOf(mask);
  const cx = (x0 + x1) / 2,
    w = x1 - x0,
    h = y1 - y0;
  const r = rng(BOULDER_ROCK.seed);
  // Its shade on the ground, long and east, ending well inside the
  // picture (its blur too), so no edge of the picture shows.
  const blur = h * 0.04;
  const east = x1 + (c.canvas.width - x1) * 0.8 - blur * 2;
  const west = x0 + w * 0.3;
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(
        (west + east) / 2,
        y1 - h * 0.02,
        (east - west) / 2,
        h * 0.08,
        0,
        0,
        Math.PI * 2,
      );
      g.fill();
    },
    blur,
  );
  // The stone, painted on a picture of its own, then cut to its mask.
  const stone = document.createElement("canvas");
  stone.width = c.canvas.width;
  stone.height = c.canvas.height;
  const s = stone.getContext("2d")!;
  texture(s, x0 - 2, y0 - 2, w + 4, h + 4, 1.5, (x, y) => {
    const u = (x - cx) / (w / 2),
      v = (y - y0) / h;
    // Broad facets, each turned its own way to the western sun.
    const facet = fbm(x / (w * 0.22), y / (h * 0.3), 31, 2);
    let light = 0.3 - u * 0.42 - v * 0.38 + (facet - 0.5) * 0.5;
    // The east face, turned away: a soft turn, not a cut.
    const edge = 0.15 + (fbm(y / 40, 0, 32, 2) - 0.5) * 0.25;
    light -= 0.3 * clamp01((u - edge) / 0.3);
    // Darker toward the ground, where the light can't reach under it.
    light -= clamp01((v - 0.78) / 0.22) * 0.25;
    let col = tone(mix(VALE.pebble, VALE.stone, 0.25), light);
    // Grit and pores.
    col = tone(col, (fbm(x / 3.5, y / 3.5, 33, 2) - 0.5) * 0.28);
    // Moss on the crown, where rain sits; lichen spots round it.
    const crown =
      clamp01(1 - v * 3.2) * (fbm(x / 22, y / 14, 34, 3) > 0.46 ? 1 : 0);
    if (crown > 0) col = mix(col, tone(VALE.moss, light * 0.5), 0.8 * crown);
    if (fbm(x / 6, y / 6, 35, 2) > 0.8 && v < 0.7 && u < 0.2)
      col = mix(col, [228, 214, 150], 0.45);
    return [...col, 255] as [number, number, number, number];
  });
  // Cracks: two that wander down from the crown, lit on their west lip.
  s.lineCap = "round";
  s.lineJoin = "round";
  for (const [sx, len, seed] of [
    [-0.22, 0.55, 41],
    [0.3, 0.42, 42],
  ] as const) {
    s.beginPath();
    let x = cx + sx * w,
      y = y0 + h * (0.12 + r() * 0.1);
    s.moveTo(x, y);
    for (let k = 0; k < 8; k++) {
      x += (fbm(k, seed, seed, 2) - 0.5) * w * 0.08;
      y += (h * len) / 8;
      s.lineTo(x, y);
    }
    s.lineWidth = pen(1.6) * 2;
    s.strokeStyle = css(tone(VALE.pebbleShade, -0.35), 0.85);
    s.stroke();
    s.translate(-1.5, 0);
    s.lineWidth = pen(1);
    s.strokeStyle = css(tone(VALE.pebble, 0.4), 0.6);
    s.stroke();
    s.setTransform(1, 0, 0, 1, 0, 0);
  }
  s.globalCompositeOperation = "destination-in";
  s.drawImage(mask, 0, 0);
  // Its rim: the mask, grown by the pen, in the warm ink, under the stone.
  const rim = pen(2.6);
  const outline = document.createElement("canvas");
  outline.width = c.canvas.width;
  outline.height = c.canvas.height;
  const o = outline.getContext("2d")!;
  for (let a = 0; a < 16; a++) {
    const t = (a / 16) * Math.PI * 2;
    o.drawImage(mask, Math.cos(t) * rim, Math.sin(t) * rim);
  }
  o.globalCompositeOperation = "source-in";
  o.fillStyle = inkCss(0.85);
  o.fillRect(0, 0, outline.width, outline.height);
  c.drawImage(outline, 0, 0);
  c.drawImage(stone, 0, 0);
  boulderGarden(c, { x: cx, w, h, topAt: topOf(mask) });
  // Grass grown up round its foot, in clumps.
  for (let k = 0; k < 9; k++) {
    const gx = x0 - w * 0.04 + (k / 8) * w * 1.08 + (r() - 0.5) * w * 0.05;
    const foot = y1 + h * 0.03;
    for (let i = 0; i < 7; i++) {
      const x = gx + (r() - 0.5) * w * 0.05,
        len = h * (0.07 + r() * 0.13),
        lean = (i / 6 - 0.5) * 1.1 + (r() - 0.5) * 0.3,
        wid = w * 0.008;
      const tipX = x + Math.sin(lean) * len,
        tipY = foot - Math.cos(lean) * len;
      c.beginPath();
      c.moveTo(x - wid, foot);
      c.quadraticCurveTo(x + (tipX - x) * 0.3, foot - len * 0.6, tipX, tipY);
      c.quadraticCurveTo(
        x + (tipX - x) * 0.3 + wid,
        foot - len * 0.6,
        x + wid,
        foot,
      );
      c.closePath();
      const base =
        i === 0 ? VALE.grassDeep : i % 2 ? VALE.grass : VALE.grassGreen;
      c.fillStyle = css(tone(base, (r() - 0.4) * 0.35));
      c.fill();
    }
  }
}
