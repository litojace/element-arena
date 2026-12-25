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

/** A Plaza house at night: graded, its glass lit warm, snow on its roof. */
async function house(file: string, scale: number) {
  const i = await img(PAINTED.replace(/\/?$/, "/") + file);
  const c = canvas(i.width * scale, i.height * scale);
  const g = ctx(c);
  g.drawImage(i, 0, 0, c.width, c.height);
  const raw = g.getImageData(0, 0, c.width, c.height);
  const glass: [number, number][] = [];
  for (let p = 0; p < raw.data.length; p += 4) {
    const [r, gg, b, al] = [
      raw.data[p],
      raw.data[p + 1],
      raw.data[p + 2],
      raw.data[p + 3],
    ];
    if (al > 200 && b > 200 && gg > 195 && r > 170 && b >= r)
      glass.push([(p / 4) % c.width, Math.floor(p / 4 / c.width)]);
  }
  // Night: deep blue over everything, then the windows lit.
  g.save();
  g.globalCompositeOperation = "multiply";
  g.fillStyle = "#56628f";
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-in";
  g.drawImage(i, 0, 0, c.width, c.height);
  g.restore();
  const lit = g.getImageData(0, 0, c.width, c.height);
  for (const [x, y] of glass) {
    const q = (y * c.width + x) * 4;
    const v = 0.75 + (0.25 * ((x * 7 + y * 3) % 5)) / 4;
    lit.data[q] = 255;
    lit.data[q + 1] = Math.round(206 * v);
    lit.data[q + 2] = Math.round(120 * v);
  }
  g.putImageData(lit, 0, 0);
  // The windows' glow on the wall round them.
  const glow = canvas(c.width, c.height);
  const gl = ctx(glow);
  gl.filter = "blur(10px)";
  gl.fillStyle = "rgba(255,190,110,.9)";
  for (let k = 0; k < glass.length; k += 9)
    gl.fillRect(glass[k][0] - 2, glass[k][1] - 2, 5, 5);
  g.save();
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = 0.28;
  g.drawImage(glow, 0, 0);
  g.restore();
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
  // Find the bough tips: the silhouette's ends, row by row.
  const a = g.getImageData(0, 0, c.width, c.height).data;
  const edge = (y: number, side: number) => {
    const row = y * c.width;
    if (side < 0) {
      for (let x = 0; x < c.width; x++)
        if (a[(row + x) * 4 + 3] > 200) return x;
    } else
      for (let x = c.width - 1; x >= 0; x--)
        if (a[(row + x) * 4 + 3] > 200) return x;
    return -1;
  };
  const lights = canvas(c.width, c.height);
  const li = ctx(lights);
  const baubles: [number, number, string][] = [];
  const COLS = [
    "#e8413a",
    "#ffc23d",
    "#4aa3ff",
    "#e8413a",
    "#ffd65b",
    "#b86bff",
  ];
  const top = H * 0.12;
  for (let y = Math.round(top + 70); y < H - 90; y += 46) {
    for (const side of [-1, 1]) {
      const x = edge(y, side);
      if (x < 0) continue;
      baubles.push([
        x - side * (16 + rnd() * 10),
        y + 14,
        COLS[baubles.length % COLS.length],
      ]);
    }
    // And some inside the tree, on the lit side more.
    const l = edge(y, -1),
      r = edge(y, 1);
    if (r - l > 120)
      baubles.push([
        l + (r - l) * (0.3 + rnd() * 0.45),
        y + 22,
        COLS[(baubles.length + 2) % COLS.length],
      ]);
  }
  // Lights: swags of warm bulbs round the tree.
  const bulbs: [number, number][] = [];
  for (let y = Math.round(top + 50); y < H - 110; y += 68) {
    const l = edge(y, -1) + 18,
      r = edge(y + 30, 1) - 18;
    for (let u = 0; u <= 1.001; u += 0.1) {
      const x = l + (r - l) * u,
        yy = y + 30 * u + 14 * Math.sin(Math.PI * u);
      bulbs.push([x, yy]);
    }
  }
  // The bulbs warm the needles round them.
  li.globalCompositeOperation = "lighter";
  for (const [x, y] of bulbs) {
    const gr = li.createRadialGradient(x, y, 0, x, y, 34);
    gr.addColorStop(0, "rgba(255,200,120,.55)");
    gr.addColorStop(1, "rgba(255,200,120,0)");
    li.fillStyle = gr;
    li.fillRect(x - 34, y - 34, 68, 68);
  }
  li.globalCompositeOperation = "destination-in";
  li.drawImage(c, 0, 0);
  g.save();
  g.globalCompositeOperation = "lighter";
  g.drawImage(lights, 0, 0);
  g.restore();
  // The wire, then the bulbs themselves.
  g.strokeStyle = "rgba(30,40,30,.6)";
  g.lineWidth = 1.2;
  for (const [x, y] of bulbs) {
    g.fillStyle = "#fff3c4";
    g.beginPath();
    g.arc(x, y, 3.4, 0, Math.PI * 2);
    g.fill();
    const gr = g.createRadialGradient(x, y, 0, x, y, 10);
    gr.addColorStop(0, "rgba(255,226,150,.9)");
    gr.addColorStop(1, "rgba(255,226,150,0)");
    g.fillStyle = gr;
    g.fillRect(x - 10, y - 10, 20, 20);
  }
  // Baubles: a cap, a highlight up-left, a soft shade down-right.
  for (const [x, y, col] of baubles) {
    g.strokeStyle = "rgba(60,40,30,.8)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y - 18);
    g.lineTo(x, y - 11);
    g.stroke();
    g.fillStyle = "#d9b36a";
    g.fillRect(x - 3, y - 13, 6, 4);
    const gr = g.createRadialGradient(x - 4, y - 4, 1, x, y, 11);
    gr.addColorStop(0, "#ffffff");
    gr.addColorStop(0.25, col);
    gr.addColorStop(1, "#2a1a30");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, 10, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(70,40,30,.75)";
    g.lineWidth = 1;
    g.stroke();
  }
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
  const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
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
    const hatArea = hat.shapes.map((d) => `<path d="${d}" fill="#fff" stroke="#fff" stroke-width="2.4"/>`).join("");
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
    g.fillStyle = "rgba(250,252,255,.95)";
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
  // Sunk in the snow: a drift over its foot.
  g.fillStyle = "#e9eef8";
  g.beginPath();
  g.ellipse(x + w / 2 + d * 0.3, foot + 2, w * 0.7, 9, 0, 0, Math.PI * 2);
  g.fill();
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
  g.save();
  g.translate(x, foot);
  g.rotate(-0.32);
  g.strokeStyle = "#4a2f26";
  g.lineWidth = 2;
  g.fillStyle = col;
  g.fillRect(0, -w, 18, w);
  g.strokeRect(0, -w, 18, w);
  g.fillStyle = rib;
  g.fillRect(0, -w / 2 - 7, 18, 14);
  g.strokeRect(0, -w / 2 - 7, 18, 14);
  g.restore();
}

/** The snowman: round, slumping into its puddle, one arm drooping, its
 * little hat sliding off, frowning (at a tail flame). */
function snowman(g: Ctx, x: number, foot: number, k: number, melt = 1) {
  g.save();
  g.translate(x, foot);
  g.scale(k, k);
  g.lineWidth = 2;
  g.strokeStyle = "#4a3a46";
  // Puddle.
  g.fillStyle = "rgba(150,190,240,.6)";
  g.beginPath();
  g.ellipse(-4, 4, 70 + 22 * melt, 14 + 4 * melt, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "rgba(80,100,150,.5)";
  g.stroke();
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
  g.fillStyle = "#bfe0ff";
  for (const [dx, dy] of [
    [34, -150],
    [-34, -118],
  ]) {
    g.beginPath();
    g.moveTo(dx, dy);
    g.quadraticCurveTo(dx + 5, dy + 12, dx, dy + 18);
    g.quadraticCurveTo(dx - 5, dy + 12, dx, dy);
    g.fill();
    g.stroke();
  }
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
  g.fillStyle = "rgba(190,205,235,.8)";
  g.beginPath();
  g.ellipse(
    x - track * r * 1.2,
    foot + 2,
    r * 1.3,
    r * 0.16,
    0,
    0,
    Math.PI * 2,
  );
  g.fill();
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
    my = Math.max(y0, y1) + 40;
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
  { id: "voltkit", dir: "left", x: 200, y: 1318, size: 290, mood: "happy" },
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
  { id: "astrabun", dir: "down", x: 360, y: 1440, size: 300, mood: "happy" },
  { id: "glacelle", dir: "right", x: 140, y: 1545, size: 320, mood: "happy" },
  {
    id: "wombolder",
    dir: "right",
    x: 430,
    y: 1578,
    size: 340,
    hat: true,
    poke: false,
  },
  {
    id: "pyranda",
    dir: "down",
    x: 740,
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
  shadow(g, TREE_X, TREE_FOOT, 520, TREE_X);
  seed = 5;
  const tr = tree(170, 41, 3.0);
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
    treeTop + A.tree.tipY - A.star.height / 2 + 6,
  );
  g.restore();
  if (lit > 0.4) {
    g.save();
    g.globalCompositeOperation = "lighter";
    const sx = TREE_X,
      sy = treeTop + A.tree.tipY + 6;
    const gr = g.createRadialGradient(sx, sy, 0, sx, sy, 220);
    gr.addColorStop(0, `rgba(255,226,150,${0.35 * (lit - 0.35)})`);
    gr.addColorStop(1, "rgba(255,226,150,0)");
    g.fillStyle = gr;
    g.fillRect(sx - 220, sy - 220, 440, 440);
    g.restore();
  }
  // The Sproutling peeks out from the trunk and back, slowly.
  const peek = 10 * Math.sin((t * 2 * Math.PI) / 5);
  shadow(g, TREE_X + 104, TREE_FOOT + 2, 100, TREE_X);
  g.drawImage(A.pet, TREE_X + 44 + peek, TREE_FOOT - 104);
  present(g, 690, TREE_FOOT + 40, 150, 90, 34, "#e8413a", "#ffd65b", {
    flat: true,
  });
  present(g, 380, TREE_FOOT + 30, 104, 74, 28, "#ffc23d", "#e8413a");
  present(g, 860, TREE_FOOT + 56, 80, 56, 22, "#b86bff", "#fff3c4");
  const order = [...CAST].sort((a, b) => a.y - b.y);
  CAST.forEach((a, i) => ((a as Placed & { i: number }).i = i));
  for (const a of order) {
    const c = A.champs.get(a.id)!;
    const i = (a as Placed & { i: number }).i;
    // Breathing: a slow squash and stretch from the feet, each its own pace.
    const br = Math.sin((t * 2 * Math.PI) / (2.6 + i * 0.23) + i);
    const sy = 1 + 0.014 * br,
      sx = 1 - 0.008 * br;
    let ox = 0;
    if (a.id === "wombolder") ox = 22 * ease(t / end);
    if (a.id === "astrabun") {
      lidLeaning(g, a.x + 118, a.y + 14, 120, "#4aa3ff", "#ffd65b");
    }
    shadow(g, a.x + ox, a.y, a.size, TREE_X);
    if (a.id === "pyranda") {
      const melt = ease(t / end);
      snowman(g, 925, 1508, 0.95, melt);
    }
    // Astrabun bobs up out of its box and back.
    const rise =
      a.id === "astrabun"
        ? -14 * (0.5 + 0.5 * Math.sin((t * 2 * Math.PI) / 3.4))
        : 0;
    g.save();
    g.translate(a.x + ox, a.y + rise);
    g.scale(sx, sy);
    const s = a.size / 200;
    g.drawImage(c, -100 * s, -(176 + 12) * s);
    g.restore();
    if (a.id === "astrabun")
      present(g, a.x - 112, a.y + 26, 200, 128, 40, "#4aa3ff", "#ffd65b", {
        open: true,
      });
    if (a.id === "wombolder")
      snowball(g, a.x + 150 + ox, a.y + 6, 78, 1, t * 0.6);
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
      const fx = a.x + 112 + 26 * Math.sin(t * 1.6) * (1 - f),
        fy = a.y - 178 - 260 * (1 - f);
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
