/**
 * The Christmas picture's scene, painted in a browser page (christmas.spec.ts
 * runs it in the visual harness): the game's own art throughout.
 *
 * - The houses are the Plaza's painted houses (plaza/painted), graded to
 *   night, their windows lit warm, snow laid on their roofs.
 * - The tree is the Plaza's own pine painter (plaza/paint/greenery.ts) made
 *   big, snow lying on its boughs, baubles at the bough tips and lights that
 *   warm the needles round them.
 * - The champions are the game's drawings (creatureSvg at the game's line
 *   weight), Santa hats fitted by head-fit (santa-hat.ts) with ears and
 *   crests poking out over them, a warm edge on the side facing the tree and
 *   their shadows falling away from it.
 *
 * Light: the tree's lights and the windows; cool night everywhere else.
 * Each layer is its own canvas so the Reel can move them.
 */
import {
  creatureSvg,
  CREATURE_VIEWBOX,
  groundEllipse,
} from "../../../apps/client/src/creature-design";
import { pine } from "../../../apps/client/src/plaza/paint/greenery";
import { petSvgById } from "../../../apps/client/src/pets/pet-art";
import { headOutline } from "../../../apps/client/src/skins/head-fit";
import { HEAD_ROW_STEP } from "../../../apps/client/src/skins/head-shape";
import type { CharacterId } from "../../../packages/shared/src/characters";
import type { Facing } from "../../../apps/client/src/animation/controller";
import { santaHatFit } from "./santa-hat";

type Ctx = CanvasRenderingContext2D;
const PAINTED = new URL(
  "../../../apps/client/src/plaza/painted/",
  import.meta.url,
).href;

export interface Layer {
  name: string;
  png: string;
  x: number;
  y: number;
}

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  return c;
};
const ctx = (c: HTMLCanvasElement) => c.getContext("2d")!;
const img = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error(`no picture: ${src.slice(0, 80)}`));
    i.src = src;
  });
let seed = 7;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/** Snow lying on the top edges of what is drawn on `c`: where a pixel is
 * solid and the one `d` above it is empty, a lump of snow, thicker in the
 * middle of long runs. */
function snowOnTops(c: HTMLCanvasElement, d: number, thick: number, warm = 0) {
  const g = ctx(c);
  const { width: w, height: h } = c;
  const a = g.getImageData(0, 0, w, h).data;
  const snow = canvas(w, h);
  const s = ctx(snow);
  const solid = (x: number, y: number) =>
    y >= 0 && y < h && a[(y * w + x) * 4 + 3] > 140;
  for (let x = 0; x < w; x += 2)
    for (let y = d; y < h; y++) {
      if (solid(x, y) && !solid(x, y - d)) {
        const t = thick * (0.65 + 0.35 * Math.sin(x * 0.21 + y * 0.05));
        const grad = s.createLinearGradient(0, y - t * 0.4, 0, y + t);
        grad.addColorStop(
          0,
          `rgb(${255},${252 - warm * 6},${246 - warm * 20})`,
        );
        grad.addColorStop(
          1,
          `rgb(${206 + warm * 20},${218 + warm * 8},${240 - warm * 20})`,
        );
        s.fillStyle = grad;
        s.beginPath();
        s.ellipse(x, y + t * 0.25, 2.6, t * 0.62, 0, 0, Math.PI * 2);
        s.fill();
        y += Math.max(6, d);
      }
    }
  // Only on the thing itself, with a thin pen under its edge.
  s.globalCompositeOperation = "destination-in";
  s.drawImage(c, 0, -thick * 0.45);
  g.drawImage(snow, 0, 0);
}

/** A night grade: multiply toward blue, keeping lights. */
function night(c: HTMLCanvasElement, tint: string, amount: number) {
  const g = ctx(c);
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = amount;
  g.fillStyle = tint;
  g.fillRect(0, 0, c.width, c.height);
  g.restore();
}

/** Each painted house's glass, in the picture's own pixels: its windows'
 * panes and its door's fanlight (found once from the pictures, kept as
 * shapes so the light sits exactly in the glass). */
const GLASS: Record<string, [number, number, number, number, "win" | "fan"][]> =
  {
    "plaza-house-wall-d8f5e4-roof-2a8a7a-shutters-ffd65b-sd-3-w-160-hgt.webp": [
      [85, 281, 123, 344, "win"],
      [277, 281, 315, 344, "win"],
      [173, 316, 227, 343, "fan"],
    ],
    "plaza-house-wall-e2ecff-roof-ef7a3a-shutters-4fae46-sd-5-w-150-hgt.webp": [
      [80, 281, 120, 344, "win"],
      [260, 281, 300, 344, "win"],
      [163, 317, 217, 343, "fan"],
    ],
    "plaza-house-wall-ffd6e0-roof-3f6fd0-shutters-ffffff-sd-2-w-140-win.webp": [
      [97, 281, 134, 340, "win"],
      [187, 317, 240, 343, "fan"],
    ],
    "plaza-house-wall-ffe9c8-roof-e8564a-shutters-5fb3ff-sd-1-w-150-hgt.webp": [
      [80, 278, 120, 347, "win"],
      [260, 278, 300, 347, "win"],
      [163, 317, 217, 343, "fan"],
    ],
    "plaza-house-wall-fff1b8-roof-8a4ad0-shutters-ff9bd2-sd-4-w-150-win.webp": [
      [101, 281, 141, 344, "win"],
      [199, 317, 253, 343, "fan"],
    ],
  };

/** A Plaza house at night: graded to night, its panes lit warm as shapes,
 * a soft pool of light on the wall under each window, snow on its roof. */
async function house(file: string, scale: number) {
  const i = await img(PAINTED.replace(/\/?$/, "/") + file);
  const c = canvas(i.width * scale, i.height * scale);
  const g = ctx(c);
  g.drawImage(i, 0, 0, c.width, c.height);
  g.save();
  g.globalCompositeOperation = "multiply";
  g.fillStyle = "#56628f";
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-in";
  g.drawImage(i, 0, 0, c.width, c.height);
  g.restore();
  for (const [x0, y0, x1, y1, kind] of GLASS[file] ?? []) {
    const x = x0 * scale,
      y = y0 * scale,
      w = (x1 - x0) * scale,
      h = (y1 - y0) * scale;
    // The pool of light on the wall below and round the window.
    const cx = x + w / 2;
    const pool = g.createRadialGradient(
      cx,
      y + h * 0.7,
      2,
      cx,
      y + h * 0.7,
      w * 1.6,
    );
    pool.addColorStop(0, "rgba(255,190,110,.35)");
    pool.addColorStop(1, "rgba(255,190,110,0)");
    g.save();
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = pool;
    g.fillRect(cx - w * 1.6, y - w * 0.4, w * 3.2, h + w * 2.2);
    g.restore();
    // The glass itself, lit from inside: warmer at the bottom.
    const glass = g.createLinearGradient(0, y, 0, y + h);
    glass.addColorStop(0, "#ffd890");
    glass.addColorStop(1, "#ffb45a");
    g.fillStyle = glass;
    g.beginPath();
    if (kind === "fan") {
      g.moveTo(x, y + h);
      g.lineTo(x, y + h * 0.6);
      g.quadraticCurveTo(x + w / 2, y - h * 0.4, x + w, y + h * 0.6);
      g.lineTo(x + w, y + h);
      g.closePath();
    } else g.rect(x, y, w, h);
    g.fill();
    // Its mullions, as the painted frame had them.
    g.strokeStyle = "rgba(70,52,46,.9)";
    g.lineWidth = Math.max(1.2, 2 * scale);
    g.beginPath();
    if (kind === "fan") {
      g.moveTo(cx, y + h);
      g.lineTo(cx, y + h * 0.15);
    } else {
      g.moveTo(cx, y);
      g.lineTo(cx, y + h);
      g.moveTo(x, y + h * 0.5);
      g.lineTo(x + w, y + h * 0.5);
    }
    g.stroke();
  }
  snowOnTops(c, 5, 16 * scale);
  return c;
}

/** The Plaza's pine, big, with snow on its boughs, baubles and lights. */
function tree(w: number, sd: number, k: number) {
  const H = w * 1.6 * k + 40;
  const c = canvas(w * k + 60, H);
  const g = ctx(c);
  g.translate(c.width / 2, H - 10);
  g.scale(k, k);
  pine(g as never, w, sd);
  g.setTransform(1, 0, 0, 1, 0, 0);
  // Night on the needles, then snow on the boughs.
  night(c, "#2a3a6a", 0.3);
  snowOnTops(c, 10, 8);
  const a = g.getImageData(0, 0, c.width, c.height).data;
  const solid = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < c.width &&
    y < c.height &&
    a[(Math.round(y) * c.width + Math.round(x)) * 4 + 3] > 200;
  // The tip of the tree: its highest solid pixel.
  let tipY = 0,
    tipX = c.width / 2;
  find: for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++)
      if (solid(x, y)) {
        tipY = y;
        tipX = x;
        break find;
      }
  // Bough tips: solid points with open air just below (a bough's lower
  // edge), scattered, never in a line, none too near another.
  const tips: [number, number][] = [];
  for (let k = 0; k < 9000 && tips.length < 400; k++) {
    const x = rnd() * c.width,
      y = tipY + 60 + rnd() * (c.height - tipY - 200);
    if (solid(x, y) && !solid(x, y + 9) && !solid(x, y + 16)) tips.push([x, y]);
  }
  const COLS = [
    "#e8413a",
    "#ffc23d",
    "#e8413a",
    "#ffd65b",
    "#4aa3ff",
    "#b86bff",
    "#e8413a",
    "#ffc23d",
  ];
  const baubles: [number, number, string, number][] = [];
  // And inside the tree, on the boughs there too.
  for (let k = 0; k < 6000 && tips.length < 700; k++) {
    const x = rnd() * c.width,
      y = tipY + 80 + rnd() * (c.height - tipY - 220);
    if (solid(x - 34, y) && solid(x + 34, y) && solid(x, y)) tips.push([x, y]);
  }
  for (const [x, y] of tips) {
    if (baubles.length >= 30) break;
    if (baubles.some(([bx, by]) => Math.hypot(bx - x, by - y) < 62)) continue;
    baubles.push([
      x,
      y + 10,
      COLS[Math.floor(rnd() * COLS.length)],
      7 + rnd() * 5,
    ]);
  }
  // Lights: a few swags across the tree, their bulbs spaced by the tree's
  // width, glowing softly so the needles keep their green.
  const edge = (y: number, side: number) => {
    if (side < 0) {
      for (let x = 0; x < c.width; x++) if (solid(x, y)) return x;
    } else for (let x = c.width - 1; x >= 0; x--) if (solid(x, y)) return x;
    return -1;
  };
  const bulbs: [number, number][] = [];
  for (let y = tipY + 90; y < c.height - 120; y += 74) {
    const l = edge(y, -1) + 22,
      r = edge(y + 30, 1) - 22;
    const n = Math.max(3, Math.round((r - l) / 44));
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      bulbs.push([l + (r - l) * u, y + 30 * u + 16 * Math.sin(Math.PI * u)]);
    }
  }
  const lights = canvas(c.width, c.height);
  const li = ctx(lights);
  li.globalCompositeOperation = "lighter";
  for (const [x, y] of bulbs) {
    const gr = li.createRadialGradient(x, y, 0, x, y, 26);
    gr.addColorStop(0, "rgba(255,200,120,.32)");
    gr.addColorStop(1, "rgba(255,200,120,0)");
    li.fillStyle = gr;
    li.fillRect(x - 26, y - 26, 52, 52);
  }
  li.globalCompositeOperation = "destination-in";
  li.drawImage(c, 0, 0);
  g.save();
  g.globalCompositeOperation = "lighter";
  g.drawImage(lights, 0, 0);
  g.restore();
  for (const [x, y] of bulbs) {
    const gr = g.createRadialGradient(x, y, 0, x, y, 9);
    gr.addColorStop(0, "rgba(255,226,150,.85)");
    gr.addColorStop(1, "rgba(255,226,150,0)");
    g.fillStyle = gr;
    g.fillRect(x - 9, y - 9, 18, 18);
    g.fillStyle = "#fff3c4";
    g.beginPath();
    g.arc(x, y, 3, 0, Math.PI * 2);
    g.fill();
  }
  // Baubles, each hanging from its bough tip: a cap, a highlight up-left
  // toward the tree's own lights, a soft shade down-right.
  for (const [x, y, col, r] of baubles) {
    g.strokeStyle = "rgba(60,40,30,.8)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y - r - 9);
    g.lineTo(x, y - r - 2);
    g.stroke();
    g.fillStyle = "#d9b36a";
    g.fillRect(x - r * 0.3, y - r - 3, r * 0.6, 4);
    const gr = g.createRadialGradient(
      x - r * 0.4,
      y - r * 0.4,
      1,
      x,
      y,
      r * 1.1,
    );
    gr.addColorStop(0, "#ffffff");
    gr.addColorStop(0.25, col);
    gr.addColorStop(1, "#2a1a30");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(70,40,30,.75)";
    g.stroke();
  }
  const top = tipY;
  void tipX;
  return { c, tipY: top, bulbs };
}

/** A star for the treetop. */
function star(r: number) {
  const c = canvas(r * 6, r * 6);
  const g = ctx(c);
  const cx = r * 3,
    cy = r * 3;
  const gl = g.createRadialGradient(cx, cy, 0, cx, cy, r * 3);
  gl.addColorStop(0, "rgba(255,236,170,.85)");
  gl.addColorStop(0.35, "rgba(255,214,120,.3)");
  gl.addColorStop(1, "rgba(255,214,120,0)");
  g.fillStyle = gl;
  g.fillRect(0, 0, c.width, c.height);
  g.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5,
      rr = k % 2 ? r * 0.45 : r;
    g.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
  }
  g.closePath();
  const fill = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  fill.addColorStop(0, "#fff6c8");
  fill.addColorStop(0.5, "#ffd24a");
  fill.addColorStop(1, "#e89a1e");
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = "#6b4426";
  g.lineWidth = 2;
  g.lineJoin = "round";
  g.stroke();
  return c;
}

/** A champion, drawn at `size` px wide: hat fitted, ears over the hat. */
async function champion(
  id: CharacterId,
  dir: Facing,
  size: number,
  o: {
    mood?: "normal" | "happy" | "focus";
    hat?: boolean;
    flop?: number;
    poke?: boolean;
  },
) {
  let svg = creatureSvg(id, dir, undefined, CREATURE_VIEWBOX, o.mood);
  // The rig's own ground ellipse is off: this picture draws one shadow
  // system for everything (compose).
  const inner = svg
    .replace(/^<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/<ellipse class="fighter-shadow"[^>]*\/>/, "");
  let extra = "";
  if (o.hat) {
    const hat = santaHatFit(id, dir, o.flop ?? (dir === "left" ? -1 : 1));
    // What pokes out above the brim and past the skull (ears, a crest, a
    // sprig) is drawn again over the hat, as through a real hat's holes.
    const k = {
      id,
      side: dir === "left" ? -1 : dir === "right" ? 1 : 0,
      back: dir === "up",
    };
    const head = headOutline(k as never);
    const rows = head.rows.split(" ").map((p) => p.split(",").map(Number));
    const pad = 2.6;
    const left = rows.map(
      ([l], i) => `${l - pad},${head.top + i * HEAD_ROW_STEP}`,
    );
    const right = rows
      .map(([, r], i) => `${r + pad},${head.top + i * HEAD_ROW_STEP}`)
      .reverse();
    // Only where the hat is and the skull isn't: the copy's edges lie on
    // the hat's own outline, so no seam shows anywhere on the head.
    const skull = `M${left.join("L")}L${right.join("L")}Z`;
    const hatArea = hat.shapes
      .map(
        (d) => `<path d="${d}" fill="#fff" stroke="#fff" stroke-width="2.4"/>`,
      )
      .join("");
    extra = hat.svg;
    if (o.poke !== false)
      extra +=
        `<defs><mask id="poke-${id}-${dir}" maskUnits="userSpaceOnUse" x="-60" y="-80" width="320" height="300">${hatArea}<path d="${skull}" fill="#000"/><rect x="-60" y="${head.top - 40}" width="320" height="40" fill="#000" opacity="0"/></mask></defs>` +
        `<g mask="url(#poke-${id}-${dir})">${inner}</g>`;
  }
  svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CREATURE_VIEWBOX}" width="${size * 2}" height="${size * 2.02}" overflow="visible">${inner}${extra}</svg>`;
  const i = await img(
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg),
  );
  const c = canvas(size, size * 1.01);
  ctx(c).drawImage(i, 0, 0, c.width, c.height);
  return c;
}

/** A warm edge on the side facing the light, cool on the other. */
function rimLight(c: HTMLCanvasElement, towards: number) {
  const g = ctx(c);
  g.save();
  g.globalCompositeOperation = "source-atop";
  const gr = g.createLinearGradient(
    towards < 0 ? 0 : c.width,
    0,
    towards < 0 ? c.width : 0,
    0,
  );
  gr.addColorStop(0, "rgba(255,176,92,.30)");
  gr.addColorStop(0.35, "rgba(255,176,92,0)");
  gr.addColorStop(0.7, "rgba(60,80,150,0)");
  gr.addColorStop(1, "rgba(60,80,150,.22)");
  g.fillStyle = gr;
  g.fillRect(0, 0, c.width, c.height);
  g.restore();
}

/** A soft shadow on the snow, falling away from the tree at (tx, ty). */
function shadow(g: Ctx, x: number, y: number, w: number, tx: number) {
  const away = Math.sign(x - tx) || 1;
  const len = w * (0.45 + Math.min(1, Math.abs(x - tx) / 700) * 0.4);
  g.save();
  g.filter = "blur(7px)";
  g.fillStyle = "rgba(48,60,110,.42)";
  g.beginPath();
  g.ellipse(
    x + away * len * 0.35,
    y + 2,
    len * 0.75,
    w * 0.07,
    0,
    0,
    Math.PI * 2,
  );
  g.fill();
  g.filter = "blur(2px)";
  g.fillStyle = "rgba(40,50,96,.5)";
  g.beginPath();
  g.ellipse(x, y, w * 0.26, w * 0.05, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** A wrapped present seen from a little above: front, side and top faces,
 * ribbon over the edges, a bow, snow on its lid, sunk in the snow. */
function present(
  g: Ctx,
  x: number,
  foot: number,
  w: number,
  h: number,
  d: number,
  col: string,
  rib: string,
  o: { open?: boolean; flat?: boolean } = {},
) {
  const top = foot - h;
  const dk = (c: string, f: number) => {
    const n = parseInt(c.slice(1), 16);
    const r = (n >> 16) & 255,
      gg = (n >> 8) & 255,
      b = n & 255;
    return `rgb(${Math.round(r * f)},${Math.round(gg * f)},${Math.round(b * f)})`;
  };
  g.save();
  g.lineJoin = "round";
  g.strokeStyle = "#4a2f26";
  g.lineWidth = 2;
  // Side face (right, away from the tree's light when left of it).
  g.fillStyle = dk(col, 0.62);
  g.beginPath();
  g.moveTo(x + w, top);
  g.lineTo(x + w + d, top - d * 0.6);
  g.lineTo(x + w + d, foot - d * 0.6);
  g.lineTo(x + w, foot);
  g.closePath();
  g.fill();
  g.stroke();
  // Front face.
  const fr = g.createLinearGradient(x, top, x + w, foot);
  fr.addColorStop(0, dk(col, 1.08));
  fr.addColorStop(1, dk(col, 0.82));
  g.fillStyle = fr;
  g.fillRect(x, top, w, h);
  g.strokeRect(x, top, w, h);
  // Ribbon down the front and side.
  g.fillStyle = rib;
  g.fillRect(x + w / 2 - 7, top, 14, h);
  g.strokeRect(x + w / 2 - 7, top, 14, h);
  g.fillStyle = dk(rib, 0.7);
  g.beginPath();
  g.moveTo(x + w, top + h / 2 - 7);
  g.lineTo(x + w + d, top + h / 2 - 7 - d * 0.6);
  g.lineTo(x + w + d, top + h / 2 + 7 - d * 0.6);
  g.lineTo(x + w, top + h / 2 + 7);
  g.closePath();
  g.fill();
  g.stroke();
  if (!o.open) {
    // Top face with its ribbon cross, snow on it, a bow.
    g.fillStyle = dk(col, 1.2);
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(x + d, top - d * 0.6);
    g.lineTo(x + w + d, top - d * 0.6);
    g.lineTo(x + w, top);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = rib;
    g.beginPath();
    g.moveTo(x + w / 2 - 7, top);
    g.lineTo(x + w / 2 - 7 + d, top - d * 0.6);
    g.lineTo(x + w / 2 + 7 + d, top - d * 0.6);
    g.lineTo(x + w / 2 + 7, top);
    g.closePath();
    g.fill();
    g.stroke();
    // Snow on the lid (none where someone sits on it).
    g.fillStyle = o.flat ? "rgba(0,0,0,0)" : "rgba(250,252,255,.95)";
    g.beginPath();
    g.ellipse(
      x + w * 0.35 + d * 0.5,
      top - d * 0.32,
      w * 0.3,
      d * 0.22,
      -0.2,
      0,
      Math.PI * 2,
    );
    g.fill();
    const bx = x + w / 2 + d / 2,
      by = top - d * 0.3;
    g.fillStyle = rib;
    if (!o.flat)
      for (const s of [-1, 1]) {
        g.beginPath();
        g.ellipse(bx + s * 13, by - 8, 14, 9, s * 0.5, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
    if (!o.flat) {
      g.beginPath();
      g.arc(bx, by - 4, 5.5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  } else {
    // Open: the dark inside, the far rim.
    g.fillStyle = dk(col, 0.35);
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(x + d, top - d * 0.6);
    g.lineTo(x + w + d, top - d * 0.6);
    g.lineTo(x + w, top);
    g.closePath();
    g.fill();
    g.stroke();
  }
  // A thin dark line of contact along its base, front and side.
  g.strokeStyle = "rgba(46,50,112,.45)";
  g.lineWidth = 3;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(x - 1, foot + 1.5);
  g.lineTo(x + w, foot + 1.5);
  g.lineTo(x + w + d, foot - d * 0.6 + 1.5);
  g.stroke();
  g.restore();
}

/** The open box's lid, leaning on its side. */
function lidLeaning(
  g: Ctx,
  x: number,
  foot: number,
  w: number,
  col: string,
  rib: string,
) {
  // The lid stands on its rim on the snow, its top face toward us, tipped
  // back against the box's side: a slab with the ribbon's cross and a bow.
  const h = w * 0.62,
    rim = 16;
  g.save();
  g.translate(x, foot);
  g.rotate(-0.22);
  g.strokeStyle = "#4a2f26";
  g.lineWidth = 2;
  g.lineJoin = "round";
  g.fillStyle = "#2f6fb0";
  g.fillRect(-w / 2 + 6, -h - rim + 8, w, rim);
  g.strokeRect(-w / 2 + 6, -h - rim + 8, w, rim);
  const face = g.createLinearGradient(-w / 2, -h, w / 2, 0);
  face.addColorStop(0, col);
  face.addColorStop(1, "#2f6fb0");
  g.fillStyle = face;
  g.fillRect(-w / 2, -h, w, h);
  g.strokeRect(-w / 2, -h, w, h);
  g.fillStyle = rib;
  g.fillRect(-7, -h, 14, h);
  g.strokeRect(-7, -h, 14, h);
  g.fillRect(-w / 2, -h / 2 - 7, w, 14);
  g.strokeRect(-w / 2, -h / 2 - 7, w, 14);
  for (const sx of [-1, 1]) {
    g.beginPath();
    g.ellipse(sx * 13, -h / 2 - 2, 14, 9, sx * 0.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.beginPath();
  g.arc(0, -h / 2, 5.5, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = "rgba(250,252,255,.95)";
  g.beginPath();
  g.ellipse(0, -h - rim + 8, w * 0.48, 5, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** The snowman: round, slumping into its puddle, one arm drooping, its
 * little hat sliding off, frowning (at a tail flame). */
/** The snowman's puddle, on the ground under every shadow. */
function snowmanPuddle(g: Ctx, x: number, foot: number, k: number, melt = 1) {
  g.save();
  g.translate(x, foot);
  g.scale(k, k);
  g.fillStyle = "rgba(150,190,240,.6)";
  g.beginPath();
  g.ellipse(-4, 4, 70 + 22 * melt, 14 + 4 * melt, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "rgba(80,100,150,.5)";
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}

function snowman(g: Ctx, x: number, foot: number, k: number, melt = 1) {
  g.save();
  g.translate(x, foot);
  g.scale(k, k);
  g.lineWidth = 2;
  g.strokeStyle = "#4a3a46";
  g.strokeStyle = "#4a3a46";
  const ball = (cx: number, cy: number, r: number) => {
    const gr = g.createRadialGradient(
      cx - r * 0.4,
      cy - r * 0.5,
      r * 0.1,
      cx,
      cy,
      r,
    );
    gr.addColorStop(0, "#ffffff");
    gr.addColorStop(0.7, "#e6edf8");
    gr.addColorStop(1, "#b7c6e4");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  };
  // Body slumped wide (melting), head round on top.
  g.save();
  g.scale(1.06 + 0.12 * melt, 0.96 - 0.1 * melt);
  ball(0, -54, 60);
  g.restore();
  g.save();
  g.translate(0, 10 * melt - 8);
  ball(6, -128, 40);
  // Drips.
  // Sweat drops, filled like Pyranda's: blue, a highlight, an outline.
  for (const [dx, dy] of [
    [36, -152],
    [-36, -120],
  ]) {
    const gr = g.createLinearGradient(dx, dy, dx, dy + 20);
    gr.addColorStop(0, "#c8ecff");
    gr.addColorStop(1, "#6fbcf0");
    g.fillStyle = gr;
    g.strokeStyle = "#3d6a96";
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(dx, dy);
    g.quadraticCurveTo(dx + 8, dy + 12, dx, dy + 20);
    g.quadraticCurveTo(dx - 8, dy + 12, dx, dy);
    g.fill();
    g.stroke();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.ellipse(dx - 2, dy + 12, 1.6, 3, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = "#4a3a46";
  g.lineWidth = 2;
  // Face: frowning to its left (at the flame), the carrot drooping.
  g.fillStyle = "#2b2430";
  for (const ex of [-8, 16]) {
    g.beginPath();
    g.arc(ex - 6, -136, 4, 0, Math.PI * 2);
    g.fill();
  }
  g.lineWidth = 3;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-22, -149);
  g.lineTo(-8, -144);
  g.moveTo(16, -146);
  g.lineTo(4, -143);
  g.stroke();
  g.beginPath();
  g.moveTo(-12, -112);
  g.quadraticCurveTo(-2, -118, 8, -113);
  g.stroke();
  g.lineWidth = 2;
  g.fillStyle = "#ff8a3d";
  g.beginPath();
  g.moveTo(-2, -128);
  g.quadraticCurveTo(-26, -120, -34, -100);
  g.quadraticCurveTo(-18, -114, 2, -121);
  g.closePath();
  g.fill();
  g.stroke();
  // Arms: the left one up, the right drooping to the snow.
  g.strokeStyle = "#6b4630";
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-58, -70);
  g.lineTo(-96, -92);
  g.moveTo(-84, -85);
  g.lineTo(-88, -102);
  g.moveTo(62, -52);
  g.lineTo(96, -8);
  g.stroke();
  // Its little hat sliding off to the right, further as it melts.
  g.save();
  g.translate(34, -166);
  g.rotate(0.25 + 0.3 * melt);
  g.fillStyle = "#2a2632";
  g.strokeStyle = "#141018";
  g.lineWidth = 2;
  g.fillRect(-15, -26, 30, 26);
  g.strokeRect(-15, -26, 30, 26);
  g.beginPath();
  g.ellipse(0, 0, 25, 6, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = "#c33";
  g.fillRect(-15, -8, 30, 5);
  g.restore();
  g.restore();
  g.restore();
}

/** The snowball's rolled track behind it: a flattened, slightly sunk strip
 * of snow, soft, drawn under every shadow. */
function snowTrack(g: Ctx, x: number, foot: number, r: number) {
  g.save();
  g.filter = "blur(5px)";
  const tr = g.createLinearGradient(x - r * 4, 0, x, 0);
  tr.addColorStop(0, "rgba(160,176,214,0)");
  tr.addColorStop(1, "rgba(160,176,214,.6)");
  g.fillStyle = tr;
  g.beginPath();
  g.ellipse(x - r * 1.9, foot + 4, r * 2.2, r * 0.13, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** A big snowball, a flattened track behind it. */
function snowball(
  g: Ctx,
  x: number,
  foot: number,
  r: number,
  track: number,
  roll = 0,
) {
  g.save();
  // Its own contact shadow, right under it.
  g.filter = "blur(4px)";
  g.fillStyle = "rgba(40,50,96,.45)";
  g.beginPath();
  g.ellipse(x + 6, foot + 2, r * 0.82, r * 0.14, 0, 0, Math.PI * 2);
  g.fill();
  g.filter = "none";
  void track;
  const gr = g.createRadialGradient(
    x - r * 0.45,
    foot - r * 1.4,
    r * 0.1,
    x,
    foot - r,
    r,
  );
  gr.addColorStop(0, "#ffffff");
  gr.addColorStop(0.7, "#e6edf8");
  gr.addColorStop(1, "#b0c0e0");
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, foot - r, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#4a3a46";
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = "rgba(150,170,210,.7)";
  g.lineWidth = 3;
  g.lineCap = "round";
  for (const [a, b] of [
    [-0.4, 0.5],
    [0.7, 1.4],
    [2.2, 2.8],
  ]) {
    g.beginPath();
    g.arc(x, foot - r, r * 0.7, a + roll, b + roll);
    g.stroke();
  }
  g.restore();
}

/** A string of lights from Voltkit's tail to the tree, its bulbs glowing. */
function lightString(
  g: Ctx,
  from: [number, number],
  to: [number, number],
  t = 0,
) {
  const [x0, y0] = from,
    [x1, y1] = to;
  const mx = (x0 + x1) / 2,
    my = Math.max(y0, y1) + 70;
  g.save();
  g.strokeStyle = "rgba(34,44,34,.85)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(mx, my, x1, y1);
  g.stroke();
  const cols = ["#ffd24a", "#ff6b6b", "#7ad7ff"];
  for (let j = 1; j < 8; j++) {
    const t = j / 8,
      x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1,
      y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1 + 5;
    const c = cols[j % 3];
    const gr = g.createRadialGradient(x, y, 0, x, y, 16);
    gr.addColorStop(0, c);
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.globalAlpha = 0.3 + 0.25 * (0.5 + 0.5 * Math.sin(t * 2.4 + j * 1.3));
    g.fillStyle = gr;
    g.fillRect(x - 16, y - 16, 32, 32);
    g.globalAlpha = 1;
    g.fillStyle = c;
    g.strokeStyle = "rgba(60,40,30,.8)";
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(x, y, 4, 6, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  // A little spark where the tail plugs in.
  g.strokeStyle = "#fff3a0";
  g.lineWidth = 2;
  g.beginPath();
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    g.moveTo(x0 + Math.cos(a) * 5, y0 + Math.sin(a) * 5);
    g.lineTo(x0 + Math.cos(a) * 11, y0 + Math.sin(a) * 11);
  }
  g.stroke();
  g.restore();
}

/** A small sleepy "z", in the theme's Anton (loaded in the page). */
function sleepyZ(g: Ctx, x: number, y: number, t = 0) {
  g.save();
  g.fillStyle = "#fff6e6";
  g.strokeStyle = "rgba(60,40,50,.7)";
  g.lineWidth = 3;
  // Each z rises and fades on a slow loop.
  for (const [ph, size] of [
    [0.3, 24],
    [0.75, 34],
  ] as const) {
    const p = (t / 2.5 + ph) % 1;
    g.globalAlpha = Math.sin(Math.PI * p);
    g.font = `400 ${size}px Anton`;
    const zx = x + 22 * p,
      zy = y - 40 * p;
    g.strokeText("z", zx, zy);
    g.fillText("z", zx, zy);
  }
  g.restore();
}

/** A snowflake. */
function flake(g: Ctx, x: number, y: number, r: number, spin = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(spin);
  g.strokeStyle = "#ffffff";
  g.lineWidth = Math.max(1.6, r / 6);
  g.lineCap = "round";
  g.shadowColor = "rgba(170,210,255,.9)";
  g.shadowBlur = 8;
  for (let a = 0; a < 3; a++) {
    g.rotate(Math.PI / 3);
    g.beginPath();
    g.moveTo(-r, 0);
    g.lineTo(r, 0);
    for (const s of [-1, 1]) {
      g.moveTo(s * r * 0.55, -r * 0.28);
      g.lineTo(s * r * 0.78, 0);
      g.lineTo(s * r * 0.55, r * 0.28);
    }
    g.stroke();
  }
  g.restore();
}

export interface Placed {
  id: CharacterId;
  dir: Facing;
  x: number;
  y: number;
  size: number;
  mood?: "normal" | "happy" | "focus";
  hat?: boolean;
  flop?: number;
  rotate?: number;
  poke?: boolean;
}

const W = 1080,
  H = 1920,
  TREE_X = 540,
  TREE_FOOT = 1300;

const CAST: Placed[] = [
  { id: "voltkit", dir: "left", x: 168, y: 1300, size: 290, mood: "happy" },
  {
    id: "sunbara",
    dir: "down",
    x: 760,
    y: TREE_FOOT - 50,
    size: 250,
    hat: true,
    flop: -1,
    poke: false,
  },
  { id: "astrabun", dir: "down", x: 392, y: 1440, size: 300, mood: "happy" },
  { id: "glacelle", dir: "right", x: 182, y: 1581, size: 320, mood: "happy" },
  {
    id: "wombolder",
    dir: "right",
    x: 480,
    y: 1578,
    size: 340,
    hat: true,
    poke: false,
  },
  {
    id: "pyranda",
    dir: "down",
    x: 790,
    y: 1562,
    size: 350,
    mood: "happy",
    hat: true,
    flop: -1,
  },
];

/** What doesn't change from frame to frame, painted once. */
interface Assets {
  back: HTMLCanvasElement;
  tree: { c: HTMLCanvasElement; tipY: number; bulbs: [number, number][] };
  star: HTMLCanvasElement;
  pet: HTMLCanvasElement;
  champs: Map<string, HTMLCanvasElement>;
}
let cached: Assets | undefined;

async function assets(): Promise<Assets> {
  if (cached) return cached;
  // The sleepy "z" is drawn in Anton: wait for it, never a fallback.
  await document.fonts.load("400 34px Anton");
  if (!document.fonts.check("400 34px Anton"))
    throw new Error("Anton not loaded");
  const back = canvas(W, H);
  const g = ctx(back);
  // Sky: deep night, soft stars.
  const sky = g.createLinearGradient(0, 0, 0, 1100);
  sky.addColorStop(0, "#0f1430");
  sky.addColorStop(0.6, "#243063");
  sky.addColorStop(1, "#3f4a84");
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  seed = 11;
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W,
      y = rnd() * 760,
      r = rnd() < 0.15 ? 1.8 : 1;
    g.fillStyle = `rgba(255,246,221,${0.3 + rnd() * 0.5})`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  // The Plaza's houses along the back, at night.
  const houses = [
    "plaza-house-wall-ffe9c8-roof-e8564a-shutters-5fb3ff-sd-1-w-150-hgt.webp",
    "plaza-house-wall-d8f5e4-roof-2a8a7a-shutters-ffd65b-sd-3-w-160-hgt.webp",
    "plaza-house-wall-ffd6e0-roof-3f6fd0-shutters-ffffff-sd-2-w-140-win.webp",
    "plaza-house-wall-fff1b8-roof-8a4ad0-shutters-ff9bd2-sd-4-w-150-win.webp",
    "plaza-house-wall-e2ecff-roof-ef7a3a-shutters-4fae46-sd-5-w-150-hgt.webp",
  ];
  const hx = [-120, 150, 420, 690, 950];
  for (let i = 0; i < houses.length; i++) {
    const c = await house(houses[i], 0.78);
    g.drawImage(c, hx[i], 1010 - c.height + 8);
  }
  const hz = g.createLinearGradient(0, 760, 0, 1040);
  hz.addColorStop(0, "rgba(90,104,160,0)");
  hz.addColorStop(1, "rgba(120,134,190,.45)");
  g.fillStyle = hz;
  g.fillRect(0, 760, W, 280);
  // The snow, textured, and the tree's warm pool on it.
  const snow = g.createLinearGradient(0, 990, 0, H);
  snow.addColorStop(0, "#c6d1ea");
  snow.addColorStop(0.4, "#dfe6f4");
  snow.addColorStop(1, "#b5c3e2");
  g.fillStyle = snow;
  g.beginPath();
  g.moveTo(0, 1010);
  g.bezierCurveTo(300, 985, 700, 1000, W, 990);
  g.lineTo(W, H);
  g.lineTo(0, H);
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(74,47,38,.35)";
  g.lineWidth = 1.4;
  g.stroke();
  seed = 23;
  for (let i = 0; i < 900; i++) {
    const x = rnd() * W,
      y = 1000 + rnd() * (H - 1000);
    g.fillStyle =
      rnd() < 0.5 ? "rgba(255,255,255,.35)" : "rgba(120,140,190,.12)";
    g.fillRect(x, y, 2 + rnd() * 3, 1.2);
  }
  // Soft drifts and a few trails of footprints, very light.
  seed = 47;
  g.save();
  g.filter = "blur(6px)";
  for (let i = 0; i < 14; i++) {
    const x = rnd() * W,
      y = 1060 + rnd() * (H - 1080),
      w = 120 + rnd() * 220;
    const dr = g.createRadialGradient(x, y - 6, 4, x, y, w);
    dr.addColorStop(0, "rgba(255,255,255,.55)");
    dr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = dr;
    g.beginPath();
    g.ellipse(x, y, w, w * 0.14, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(120,138,190,.14)";
    g.beginPath();
    g.ellipse(x + w * 0.1, y + w * 0.09, w * 0.8, w * 0.05, 0, 0, Math.PI * 2);
    g.fill();
  }
  for (const [x0, y0, dx, dy] of [
    [60, 1700, 70, -18],
    [700, 1760, 64, -26],
    [880, 1150, -40, 20],
    [300, 1840, 76, -8],
  ]) {
    for (let k = 0; k < 7; k++) {
      const x = x0 + dx * k,
        y = y0 + dy * k + (k % 2 ? 10 : -10);
      g.fillStyle = "rgba(110,128,180,.13)";
      g.beginPath();
      g.ellipse(x, y, 9, 5, Math.atan2(dy, dx), 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  const pool = g.createRadialGradient(
    TREE_X,
    TREE_FOOT + 40,
    20,
    TREE_X,
    TREE_FOOT + 40,
    520,
  );
  pool.addColorStop(0, "rgba(255,214,150,.55)");
  pool.addColorStop(0.5, "rgba(255,200,130,.2)");
  pool.addColorStop(1, "rgba(255,200,130,0)");
  g.fillStyle = pool;
  g.fillRect(0, 900, W, H - 900);
  seed = 5;
  const tr = tree(170, 41, 2.6);
  const st = star(40);
  const petSvg = petSvgById("pet-sproutling-frost", {
    scope: "xmas",
    view: "front3q",
    shadow: false,
  });
  const pi = await img(
    "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(
        petSvg.replace(/<svg/, '<svg width="240" height="240"'),
      ),
  );
  const pet = canvas(120, 120);
  ctx(pet).drawImage(pi, 0, 0, 120, 120);
  rimLight(pet, -1);
  const champs = new Map<string, HTMLCanvasElement>();
  for (const a of CAST) {
    const c = await champion(a.id, a.dir, a.size, a);
    rimLight(c, Math.sign(TREE_X - a.x) || -1);
    champs.set(a.id, c);
  }
  cached = { back, tree: tr, star: st, pet, champs };
  return cached;
}

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));

/* ---------- One shadow system (owner and lead, 25 Dec) ----------
 * One light: the tree. Each thing has exactly one contact shadow (soft,
 * no line, darkest under the soles, about 1.1x what touches the ground) and
 * one cast shadow: its own silhouette laid on the snow, running away from
 * the trunk's foot, about 0.6 of its height, fading to nothing. All in the
 * same cool blue-violet at 35%. The rigs' own ellipse is off. */
const SHADOW_RGB = "46,50,112";
const SHADOW_ALPHA = 0.35;
let scratch: HTMLCanvasElement | undefined;
let stage: HTMLCanvasElement | undefined;

/** Where a cast shadow's far end lands, from a foot at (fx, fy). */
function castTip(fx: number, fy: number, h: number): [number, number] {
  const dx = fx - TREE_X,
    dy = (fy - TREE_FOOT) * 2 + 80;
  const n = Math.hypot(dx, dy) || 1;
  const L = 0.6 * h;
  return [(dx / n) * L, (dy / n) * L * 0.5];
}

/** The cast shadow of whatever `draw` paints (in picture coordinates),
 * standing on (fx, fy), `h` tall. */
function castShadow(
  g: Ctx,
  draw: (s: Ctx) => void,
  fx: number,
  fy: number,
  h: number,
  clip?: [number, number][],
) {
  scratch ??= canvas(W, H);
  stage ??= canvas(W, H);
  const s = ctx(scratch);
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.clearRect(0, 0, W, H);
  const [Lx, Ly] = castTip(fx, fy, h);
  // Lay the silhouette down on the snow: its feet stay, its top goes to
  // the far end.
  const c = -Lx / h,
    d = -Ly / h;
  s.setTransform(1, 0, c, d, -c * fy, fy * (1 - d));
  draw(s);
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = "source-in";
  s.fillStyle = `rgb(${SHADOW_RGB})`;
  s.fillRect(0, 0, W, H);
  // Fading out along its length.
  s.globalCompositeOperation = "destination-in";
  const fade = s.createLinearGradient(fx, fy, fx + Lx, fy + Ly);
  fade.addColorStop(0, "rgba(0,0,0,1)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  s.fillStyle = fade;
  s.fillRect(0, 0, W, H);
  s.globalCompositeOperation = "source-over";
  g.save();
  if (clip) {
    g.beginPath();
    clip.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.clip();
  }
  g.globalAlpha = SHADOW_ALPHA;
  g.filter = "blur(2.5px)";
  g.drawImage(scratch, 0, 0);
  g.restore();
}

/** The contact shadow: soft, darkest in the middle, `half` wide each side. */
function contactShadow(
  g: Ctx,
  x: number,
  y: number,
  half: number,
  o: { light?: boolean; clip?: [number, number][] } = {},
) {
  const rx = half * 1.1 * (o.light ? 0.8 : 1),
    ry = rx * 0.2;
  const a = SHADOW_ALPHA * (o.light ? 0.6 : 1);
  g.save();
  if (o.clip) {
    g.beginPath();
    o.clip.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.clip();
  }
  g.translate(x, y);
  g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  gr.addColorStop(0, `rgba(${SHADOW_RGB},${a})`);
  gr.addColorStop(0.6, `rgba(${SHADOW_RGB},${a * 0.6})`);
  gr.addColorStop(1, `rgba(${SHADOW_RGB},0)`);
  g.fillStyle = gr;
  g.beginPath();
  g.arc(0, 0, rx, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Where a champion's soles meet the ground, and how wide they are. */
function footing(a: Placed, ox = 0) {
  const s = a.size / 200;
  const gr = groundEllipse(a.id);
  return {
    x: a.x + ox + (gr.cx - 100) * s,
    y: a.y + (gr.cy - 176) * s,
    half: gr.rx * s,
  };
}

interface Box {
  x: number;
  foot: number;
  w: number;
  h: number;
  d: number;
}
const boxFoot = (b: Box) => ({
  x: b.x + (b.w + b.d) / 2,
  y: b.foot - b.d * 0.3,
  half: (b.w + b.d) / 2,
  h: b.h + b.d * 0.6,
});
const boxTop = (b: Box): [number, number][] => [
  [b.x, b.foot - b.h],
  [b.x + b.d, b.foot - b.h - b.d * 0.6],
  [b.x + b.w + b.d, b.foot - b.h - b.d * 0.6],
  [b.x + b.w, b.foot - b.h],
];

/** One moment of the scene. `t` in seconds of the Reel; the still is its
 * last moment (the star lit). Everything moves slowly and fades: nothing
 * blinks (CLAUDE.md, "Effects fade in and out"). */
function compose(g: Ctx, A: Assets, t: number, end: number) {
  g.save();
  // One gentle push in over the whole Reel.
  const push = 1 + 0.035 * ease(t / end);
  g.translate(W / 2, 1150);
  g.scale(push, push);
  g.translate(-W / 2, -1150);
  g.drawImage(A.back, 0, 0);
  const treeTop = TREE_FOOT - A.tree.c.height + 10;
  g.drawImage(A.tree.c, TREE_X - A.tree.c.width / 2, treeTop);
  // A small mound of snow at the trunk's foot.
  snowMound(g, TREE_X, TREE_FOOT + 4, 46);
  // The bulbs breathe softly, each in its own time (slower than once a second).
  g.save();
  g.globalCompositeOperation = "lighter";
  A.tree.bulbs.forEach(([bx, by], i) => {
    const k =
      0.5 +
      0.5 * Math.sin((t * 2 * Math.PI) / (2.2 + (i % 5) * 0.37) + i * 1.7);
    const x = TREE_X - A.tree.c.width / 2 + bx,
      y = treeTop + by;
    const gr = g.createRadialGradient(x, y, 0, x, y, 16);
    gr.addColorStop(0, `rgba(255,220,140,${0.35 * k})`);
    gr.addColorStop(1, "rgba(255,220,140,0)");
    g.fillStyle = gr;
    g.fillRect(x - 16, y - 16, 32, 32);
  });
  g.restore();
  // The star lights up as the end beat.
  const lit = 0.35 + 0.65 * ramp(t, end - 3.2, end - 2.2);
  g.save();
  g.globalAlpha = lit;
  g.drawImage(
    A.star,
    TREE_X - A.star.width / 2,
    treeTop + A.tree.tipY - A.star.height / 2 - 12,
  );
  g.restore();
  if (lit > 0.4) {
    g.save();
    g.globalCompositeOperation = "lighter";
    const sx = TREE_X,
      sy = treeTop + A.tree.tipY - 12;
    const gr = g.createRadialGradient(sx, sy, 0, sx, sy, 220);
    gr.addColorStop(0, `rgba(255,226,150,${0.35 * (lit - 0.35)})`);
    gr.addColorStop(1, "rgba(255,226,150,0)");
    g.fillStyle = gr;
    g.fillRect(sx - 220, sy - 220, 440, 440);
    g.restore();
  }

  // Where everything stands this moment.
  const by = (id: string) => CAST.find((a) => a.id === id)!;
  const wom = by("wombolder"),
    ast = by("astrabun"),
    sun = by("sunbara");
  const ox = 22 * ease(t / end);
  const peek = 10 * Math.sin((t * 2 * Math.PI) / 5);
  const melt = ease(t / end);
  const yellow: Box = { x: 380, foot: TREE_FOOT + 30, w: 104, h: 74, d: 28 };
  const green: Box = { x: 690, foot: TREE_FOOT + 40, w: 150, h: 90, d: 34 };
  const purple: Box = { x: 860, foot: TREE_FOOT + 56, w: 80, h: 56, d: 22 };
  const open: Box = { x: ast.x - 112, foot: ast.y + 26, w: 200, h: 128, d: 40 };
  const ball = { x: wom.x + 150 + ox, foot: wom.y + 6, r: 78 };
  const man = { x: 962, foot: 1512, k: 0.88 };
  const lid = { x: ast.x - 42, foot: ast.y + 40, w: 118 };
  const pet = { x: TREE_X + 44 + peek, y: TREE_FOOT - 104 };
  const champAt = (a: Placed, dx = 0) => {
    const s = a.size / 200;
    return [a.x + dx - 100 * s, a.y - (176 + 12) * s] as const;
  };

  // The ground first: the ball's track and the snowman's puddle, then
  // every shadow, then the things themselves, back to front.
  snowTrack(g, ball.x, ball.foot, ball.r);
  snowmanPuddle(g, man.x, man.foot, man.k, melt);
  const ground: [number, number, number, number, (s: Ctx) => void][] = [];
  const addBox = (b: Box, draw: (s: Ctx) => void) => {
    const f = boxFoot(b);
    ground.push([f.x, f.y, f.half, f.h, draw]);
  };
  addBox(yellow, (s) =>
    present(
      s,
      yellow.x,
      yellow.foot,
      yellow.w,
      yellow.h,
      yellow.d,
      "#000",
      "#000",
    ),
  );
  addBox(green, (s) =>
    present(s, green.x, green.foot, green.w, green.h, green.d, "#000", "#000", {
      flat: true,
    }),
  );
  addBox(purple, (s) =>
    present(
      s,
      purple.x,
      purple.foot,
      purple.w,
      purple.h,
      purple.d,
      "#000",
      "#000",
    ),
  );
  addBox(open, (s) =>
    present(s, open.x, open.foot, open.w, open.h, open.d, "#000", "#000", {
      open: true,
    }),
  );
  ground.push([
    lid.x,
    lid.foot,
    lid.w * 0.5,
    lid.w * 0.7,
    (s) => lidLeaning(s, lid.x, lid.foot, lid.w, "#000", "#000"),
  ]);
  ground.push([
    ball.x,
    ball.foot,
    ball.r * 0.72,
    ball.r * 2,
    (s) => snowball(s, ball.x, ball.foot, ball.r, 1),
  ]);
  ground.push([
    man.x,
    man.foot,
    62 * man.k,
    175 * man.k,
    (s) => snowman(s, man.x, man.foot, man.k, melt),
  ]);
  ground.push([
    pet.x + 60,
    TREE_FOOT + 2,
    34,
    100,
    (s) => s.drawImage(A.pet, pet.x, pet.y),
  ]);
  for (const a of CAST) {
    if (a.id === "astrabun" || a.id === "sunbara") continue;
    const f = footing(a, a.id === "wombolder" ? ox : 0);
    const [dx, dy] = champAt(a, a.id === "wombolder" ? ox : 0);
    const c = A.champs.get(a.id)!;
    const hgt = a.size * 0.82;
    if (a.id === "glacelle") {
      // It floats: one smaller, lighter ellipse under its tip, no cast.
      contactShadow(g, f.x, f.y, f.half, { light: true });
      continue;
    }
    ground.push([f.x, f.y, f.half, hgt, (s) => s.drawImage(c, dx, dy)]);
  }
  for (const [x, y, half, h, draw] of ground) {
    castShadow(g, draw, x, y, h);
    contactShadow(g, x, y, half);
  }

  // The things, back to front.
  g.drawImage(A.pet, pet.x, pet.y);
  present(
    g,
    yellow.x,
    yellow.foot,
    yellow.w,
    yellow.h,
    yellow.d,
    "#ffc23d",
    "#e8413a",
  );
  present(
    g,
    green.x,
    green.foot,
    green.w,
    green.h,
    green.d,
    "#3f9a5a",
    "#fff3c4",
    { flat: true },
  );
  present(
    g,
    purple.x,
    purple.foot,
    purple.w,
    purple.h,
    purple.d,
    "#b86bff",
    "#fff3c4",
  );
  // Sunbara asleep on the green box: its shadows stay on the box's top.
  {
    const f = footing(sun);
    const top = boxTop(green);
    const [dx, dy] = champAt(sun);
    const c = A.champs.get(sun.id)!;
    castShadow(
      g,
      (s) => s.drawImage(c, dx, dy),
      f.x,
      f.y,
      sun.size * 0.82,
      top,
    );
    contactShadow(g, f.x, f.y, f.half, { clip: top });
  }
  const order = [...CAST].sort((a, b) => a.y - b.y);
  CAST.forEach((a, i) => ((a as Placed & { i: number }).i = i));
  for (const a of order) {
    const c = A.champs.get(a.id)!;
    const i = (a as Placed & { i: number }).i;
    // Breathing: a slow squash and stretch from the feet, each its own pace.
    const br = Math.sin((t * 2 * Math.PI) / (2.6 + i * 0.23) + i);
    const sy = 1 + 0.014 * br,
      sx = 1 - 0.008 * br;
    const dx = a.id === "wombolder" ? ox : 0;
    if (a.id === "pyranda") snowman(g, man.x, man.foot, man.k, melt);
    // Astrabun bobs up out of its box and back.
    const rise =
      a.id === "astrabun"
        ? -14 * (0.5 + 0.5 * Math.sin((t * 2 * Math.PI) / 3.4))
        : 0;
    g.save();
    g.translate(a.x + dx, a.y + rise);
    g.scale(sx, sy);
    const s = a.size / 200;
    g.drawImage(c, -100 * s, -(176 + 12) * s);
    g.restore();
    if (a.id === "astrabun") {
      present(
        g,
        open.x,
        open.foot,
        open.w,
        open.h,
        open.d,
        "#4aa3ff",
        "#ffd65b",
        { open: true },
      );
      lidLeaning(g, lid.x, lid.foot, lid.w, "#4aa3ff", "#ffd65b");
    }
    if (a.id === "wombolder")
      snowball(g, ball.x, ball.foot, ball.r, 1, t * 0.6);
    if (a.id === "voltkit") {
      const sc = a.size / 200;
      lightString(
        g,
        [a.x + 66 * sc, a.y - 52 * sc],
        [TREE_X - 150, TREE_FOOT - 330],
        t,
      );
    }
    if (a.id === "sunbara") sleepyZ(g, a.x + 64, a.y - 168, t);
    if (a.id === "pyranda")
      tailGlow(g, a.x + 0.33 * a.size, a.y - 0.42 * a.size, t);
    if (a.id === "glacelle") {
      // A flake drifts down to just in front of its face, and settles there.
      const f = ramp(t, 0, 3.2);
      const fx = a.x + 96 + 26 * Math.sin(t * 1.6) * (1 - f),
        fy = a.y - 168 - 260 * (1 - f);
      flake(g, fx, fy, 16, t * 0.5 * (1 - f));
    }
  }
  // Falling snow over everything, drifting down; it wraps, so the Reel loops.
  seed = 31;
  for (let i = 0; i < 120; i++) {
    const x0 = rnd() * W,
      y0 = rnd() * H,
      r = 1.6 + rnd() * 3.2,
      v = 40 + r * 22,
      a = 0.4 + rnd() * 0.45;
    const y = (y0 + v * t) % H,
      x = x0 + 14 * Math.sin(t * 0.8 + i);
    g.fillStyle = `rgba(255,255,255,${a})`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** A small mound of snow where the trunk meets the ground. */
function snowMound(g: Ctx, x: number, y: number, r: number) {
  g.save();
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 2, x, y, r * 1.2);
  gr.addColorStop(0, "#ffffff");
  gr.addColorStop(0.6, "#e8eef9");
  gr.addColorStop(1, "#bdc9e4");
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(x - r * 1.2, y + 4);
  g.quadraticCurveTo(x - r * 0.9, y - r * 0.45, x - r * 0.3, y - r * 0.38);
  g.quadraticCurveTo(x, y - r * 0.55, x + r * 0.35, y - r * 0.36);
  g.quadraticCurveTo(x + r * 0.95, y - r * 0.4, x + r * 1.2, y + 4);
  g.quadraticCurveTo(x, y + r * 0.22, x - r * 1.2, y + 4);
  g.fill();
  g.restore();
}

/** Pyranda's tail flame, warm on the snowman next to it. */
function tailGlow(g: Ctx, x: number, y: number, t: number) {
  const k = 0.8 + 0.2 * Math.sin(t * 2 * Math.PI * 0.9);
  g.save();
  g.globalCompositeOperation = "lighter";
  const gr = g.createRadialGradient(x, y, 0, x, y, 90);
  gr.addColorStop(0, `rgba(255,170,80,${0.32 * k})`);
  gr.addColorStop(1, "rgba(255,170,80,0)");
  g.fillStyle = gr;
  g.fillRect(x - 90, y - 90, 180, 180);
  g.restore();
}

/** The picture as a still: the Reel's last moment (the star lit). */
export async function paintChristmas() {
  const A = await assets();
  const out = canvas(W, H);
  compose(ctx(out), A, REEL_SECONDS, REEL_SECONDS);
  return [
    { name: "flat", png: out.toDataURL("image/png"), x: 0, y: 0 },
  ] as Layer[];
}

export const REEL_SECONDS = 10;

/** Frames of the Reel, from frame `from`, `count` of them, as JPEGs. The
 * title (`title`, a picture of the page's own words with their snow) fades
 * in after the star. */
export async function reelFrames(
  from: number,
  count: number,
  fps: number,
  title: string,
) {
  const A = await assets();
  const words = await img(title);
  const out = canvas(W, H);
  const g = ctx(out);
  const frames: string[] = [];
  for (let f = from; f < from + count; f++) {
    const t = f / fps;
    compose(g, A, t, REEL_SECONDS);
    g.save();
    g.globalAlpha = ramp(t, REEL_SECONDS - 2.4, REEL_SECONDS - 1.4);
    g.drawImage(words, 0, 0);
    g.restore();
    frames.push(out.toDataURL("image/jpeg", 0.93));
  }
  return frames;
}

/** The painted-once parts as PNGs, for a film built on this scene: the
 * back (sky, houses, snow), the tree (with its baubles and lights), the
 * star, the pet and each champion as drawn (hat and warm edge on), with
 * where each goes in the 1080 x 1920 picture. */
export async function exportLayers() {
  const A = await assets();
  const treeTop = TREE_FOOT - A.tree.c.height + 10;
  const out: (Layer & { note?: string })[] = [
    { name: "back", png: A.back.toDataURL("image/png"), x: 0, y: 0 },
    {
      name: "tree",
      png: A.tree.c.toDataURL("image/png"),
      x: TREE_X - A.tree.c.width / 2,
      y: treeTop,
    },
    {
      name: "star",
      png: A.star.toDataURL("image/png"),
      x: TREE_X - A.star.width / 2,
      y: treeTop + A.tree.tipY - A.star.height / 2 - 12,
    },
    {
      name: "pet-sproutling",
      png: A.pet.toDataURL("image/png"),
      x: TREE_X + 44,
      y: TREE_FOOT - 104,
    },
  ];
  for (const a of CAST) {
    const c = A.champs.get(a.id)!;
    const s = a.size / 200;
    out.push({
      name: `champion-${a.id}`,
      png: c.toDataURL("image/png"),
      x: a.x - 100 * s,
      y: a.y - (176 + 12) * s,
      note: `feet at ${a.x},${a.y}, ${a.size} px wide, facing ${a.dir}`,
    });
  }
  return out;
}
