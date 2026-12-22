/**
 * Things in chapter 3's last panels (docs/story/chapter-3.md on
 * claude/story-design), each a picture of its own over its scene:
 *
 * - `gardens-eight-arms` (panel 13): Shadopus's eight arms, a lit lantern
 *   on each, to stand behind the champion;
 * - `gardens-cup` (panel 14): Mystowl's cup from above, on its table, the
 *   lamp's light a ring in the tea; `gardens-cup-spilt`: tipped over;
 * - `gardens-dusk` (panel 15): the bank of dusk clouds to the north;
 *   `gardens-yawn`: the lilac air that rolls out of it.
 */
import { creaturePalette } from "../../../../creature-palette";
import { FRAME } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  hex,
  ink,
  mix,
  pen,
  rng,
  texture,
  tone,
  valueNoise,
  type Ctx,
} from "./brush";
import { paperLantern } from "./gardens-lanterns";
import { GARDEN } from "./gardens-palette";
import { DEN_SCALE, type ScenePicture } from "./scene-picture";

type Pt = readonly [number, number];

// ── eight arms, eight lanterns ──
const ARMS = { w: 980, h: 660 };
const SHOULDER: Pt = [ARMS.w / 2, 560];
/** Where each arm's tip curls up to, the far ones first. */
const TIPS: readonly Pt[] = [
  [392, 74],
  [588, 74],
  [232, 128],
  [748, 128],
  [120, 250],
  [860, 250],
  [92, 416],
  [888, 416],
];
const LANTERN = 46;

/** Points down an arm from its shoulder to its tip, and how thick it is. */
function armTo([tx, ty]: Pt) {
  const [sx, sy] = SHOULDER;
  const side = Math.sign(tx - sx),
    out = Math.abs(tx - sx);
  // It leaves the body low and comes up under what it holds.
  const a: Pt = [sx + side * out * 0.62, sy + 44 - out * 0.05];
  const b: Pt = [tx + side * 34, ty + (sy - ty) * 0.5];
  return Array.from({ length: 121 }, (_, i) => {
    const t = i / 120,
      u = 1 - t;
    const on = (k: 0 | 1) =>
      u ** 3 * SHOULDER[k] +
      3 * u * u * t * a[k] +
      3 * u * t * t * b[k] +
      t ** 3 * [tx, ty][k];
    return { x: on(0), y: on(1), r: 27 * u ** 0.75 + 7 };
  });
}

function eightArms(c: Ctx) {
  const { light, mid, dark, glow } = creaturePalette.shadopus;
  const [pale, skin, deep, rim] = [light, mid, dark, glow].map(hex);
  const dot = (x: number, y: number, r: number, col: string) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  };
  // The air each lantern lights, under every arm.
  for (const [x, y] of TIPS)
    bloom(c, x, y + LANTERN * 1.3, 92, 92, GARDEN.amber, 0.5);
  for (const tip of TIPS) {
    const arm = armTo(tip),
      side = Math.sign(tip[0] - SHOULDER[0]);
    for (const p of arm) dot(p.x, p.y, p.r + 2.4, css(deep));
    // Lit from its lantern down: warmer and paler toward the tip.
    arm.forEach((p, i) => {
      const near = (i / arm.length) ** 3;
      dot(p.x, p.y, p.r, css(mix(mix(skin, deep, 0.34), skin, near)));
    });
    arm.forEach((p, i) => {
      const near = (i / arm.length) ** 3;
      dot(
        p.x - side * p.r * 0.26,
        p.y - p.r * 0.26,
        p.r * 0.56,
        css(
          mix(mix(skin, pale, 0.12), mix(pale, GARDEN.amber, 0.3), near),
          0.5,
        ),
      );
    });
    // Suckers down its under side.
    for (let i = 26; i < 114; i += 8) {
      const p = arm[i],
        q = arm[i + 2];
      const long = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const nx = (-(q.y - p.y) / long) * side,
        ny = ((q.x - p.x) / long) * side;
      dot(
        p.x + nx * p.r * 0.6,
        p.y + ny * p.r * 0.6,
        p.r * 0.26,
        css(deep, 0.7),
      );
      dot(
        p.x + nx * p.r * 0.6,
        p.y + ny * p.r * 0.6,
        p.r * 0.19,
        css(rim, 0.9),
      );
    }
  }
  TIPS.forEach(([x, y], i) => {
    const cols = GARDEN.lanterns;
    paperLantern(c, x, y, LANTERN, cols[i % cols.length]).shine(c);
    // The tip hooked through its cord.
    c.beginPath();
    c.arc(x, y + 1, 8.5, 0, Math.PI * 2);
    c.fillStyle = css(mix(skin, pale, 0.3));
    c.fill();
    ink(c, 1.8, 0.8);
  });
}

// ── the cup from above ──
const CUP = { x: FRAME.w / 2, y: 452, r: 300 };
/** The table's lamp, up and to the left of the cup. */
const LAMP: Pt = [CUP.x - 760, -120];

/** Boards seen from above, lit from the lamp's side. */
function tableTop(c: Ctx) {
  texture(c, 0, 0, FRAME.w, FRAME.h, 2, (x, y) => {
    const board = Math.floor((y + 40) / 236),
      along = x / 90 + board * 37;
    const streak = fbm(along, (y + 40) / 3.4, 31 + board, 3);
    const ring = fbm(x / 210 + board * 9, y / 26, 60 + board, 3);
    let col = mix(
      GARDEN.timberLit,
      GARDEN.timberDeep,
      streak * 0.8 + ring * 0.25,
    );
    const seam = Math.abs(((y + 40) % 236) - 1.5);
    if (seam < 4) col = tone(col, -0.55 + seam * 0.1);
    const far = Math.hypot(x - LAMP[0], (y - LAMP[1]) * 1.2) / 2100;
    col = mix(col, [30, 18, 40], clamp01(far - 0.08) * 0.9);
    return mix(col, GARDEN.amber, clamp01(0.42 - far) * 0.55);
  });
}

function cupAbove(c: Ctx) {
  tableTop(c);
  const { x, y, r } = CUP;
  const circle = (k: number, dx = 0, dy = 0) => {
    c.beginPath();
    c.arc(x + dx, y + dy, r * k, 0, Math.PI * 2);
  };
  // Its shade, away from the lamp.
  bloom(c, x + 74, y + 60, r * 1.34, r * 1.28, [18, 8, 20], 0.72);
  // The glaze: a thick rim that turns over, and its wall going down.
  const glaze = c.createLinearGradient(x - r, y - r, x + r, y + r);
  glaze.addColorStop(0, css(mix(GARDEN.paper, GARDEN.amber, 0.2)));
  glaze.addColorStop(0.5, css(GARDEN.paperShade));
  glaze.addColorStop(1, css(tone(GARDEN.paperShade, -0.5)));
  circle(1);
  c.fillStyle = glaze;
  c.fill();
  ink(c, 3.4, 0.8);
  const wall = c.createLinearGradient(x - r, y - r, x + r, y + r);
  wall.addColorStop(0, css(tone(GARDEN.paperShade, -0.62)));
  wall.addColorStop(1, css(mix(GARDEN.paper, GARDEN.amber, 0.12)));
  circle(0.9);
  c.fillStyle = wall;
  c.fill();
  ink(c, 2, 0.6);
  // Specks the kiln left in the rim.
  const s = rng(21);
  for (let i = 0; i < 46; i++) {
    const a = s() * Math.PI * 2,
      out = r * (0.92 + s() * 0.065);
    c.beginPath();
    c.arc(x + Math.cos(a) * out, y + Math.sin(a) * out, 1 + s() * 2.6, 0, 7);
    c.fillStyle = css(GARDEN.timber, 0.35);
    c.fill();
  }
  // The tea: deep in the middle, clear and golden where it thins.
  circle(0.79, 6, 6);
  const tea = c.createRadialGradient(
    x - 30,
    y - 40,
    20,
    x + 6,
    y + 6,
    r * 0.79,
  );
  tea.addColorStop(0, css([92, 48, 22]));
  tea.addColorStop(0.72, css([138, 76, 28]));
  tea.addColorStop(0.94, css([204, 134, 54]));
  tea.addColorStop(1, css([236, 184, 98]));
  c.fillStyle = tea;
  c.fill();
  ink(c, 1.8, 0.55);
  c.save();
  circle(0.79, 6, 6);
  c.clip();
  // The lamp's light lying on it, a broken ring; and the rim's own shade.
  bloom(c, x - r * 0.62, y - r * 0.62, r * 0.6, r * 0.6, [30, 12, 10], 0.5);
  for (const [k, from, to, w, a] of [
    [0.52, 0.55, 2.7, 15, 0.8],
    [0.52, 3.1, 4.15, 9, 0.6],
    [0.6, 0.9, 1.9, 5, 0.5],
    [0.43, 4.6, 5.5, 6, 0.42],
  ] as const) {
    c.beginPath();
    c.arc(x + 6, y + 6, r * k, from, to);
    c.lineWidth = pen(w);
    c.lineCap = "round";
    c.strokeStyle = css(GARDEN.flame, a);
    c.stroke();
    c.lineWidth = pen(w * 2.6);
    c.strokeStyle = css(GARDEN.amber, a * 0.28);
    c.stroke();
  }
  bloom(c, x + 40, y + 96, 54, 40, GARDEN.flame, 0.6);
  c.restore();
}

/** The tea on the boards, its edge thick and bright. */
function spill(c: Ctx) {
  const shape = (grow: number) => {
    const lobes = 90;
    c.beginPath();
    for (let i = 0; i <= lobes; i++) {
      const a = (i / lobes) * Math.PI * 2;
      const n = fbm(Math.cos(a) * 1.5 + 4, Math.sin(a) * 1.5 + 4, 77, 1) - 0.5;
      const k = 1 + n * 0.72;
      const px = CUP.x - 250 + Math.cos(a) * (430 * k + grow),
        py = CUP.y + 90 + Math.sin(a) * (270 * k + grow);
      if (i) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    c.closePath();
  };
  shape(9);
  c.fillStyle = css([24, 10, 12], 0.42);
  c.fill();
  shape(0);
  const [x, y] = [CUP.x - 250, CUP.y + 90];
  const tea = c.createLinearGradient(x - 430, y - 270, x + 430, y + 270);
  tea.addColorStop(0, css([198, 122, 46], 0.84));
  tea.addColorStop(0.5, css([134, 72, 28], 0.86));
  tea.addColorStop(1, css([92, 46, 24], 0.9));
  c.fillStyle = tea;
  c.fill();
  c.save();
  shape(0);
  c.clip();
  shape(-9);
  c.lineWidth = pen(9);
  c.strokeStyle = css(GARDEN.amber, 0.5);
  c.stroke();
  for (const [dx, dy, rx, ry, a] of [
    [-210, -110, 130, 22, 0.6],
    [-110, -74, 70, 11, 0.7],
    [60, 90, 100, 14, 0.35],
  ] as const)
    bloom(c, x + dx, y + dy, rx, ry, GARDEN.flame, a);
  c.restore();
}

/** The same cup on its side, its mouth in what it spilt. */
function cupSpilt(c: Ctx) {
  tableTop(c);
  spill(c);
  c.save();
  c.translate(CUP.x + 60, CUP.y - 40);
  c.rotate(-0.42);
  // Its shade on the boards, away from the lamp.
  bloom(c, 200, 96, 330, 250, [18, 8, 20], 0.66);
  // Its wall, from its mouth (left) to its foot: a rounded cone.
  const wall = (grow: number) => {
    c.beginPath();
    c.moveTo(0, -270 - grow);
    c.bezierCurveTo(190, -262 - grow, 330, -220 - grow, 372, -132);
    c.lineTo(372 + grow, 132);
    c.bezierCurveTo(330, 220 + grow, 190, 262 + grow, 0, 270 + grow);
    c.closePath();
  };
  const round = c.createLinearGradient(0, -270, 0, 270);
  round.addColorStop(0, css(mix(GARDEN.paper, GARDEN.amber, 0.1)));
  round.addColorStop(0.28, css(mix(GARDEN.paper, GARDEN.amber, 0.24)));
  round.addColorStop(0.62, css(GARDEN.paperShade));
  round.addColorStop(1, css(tone(GARDEN.paperShade, -0.55)));
  wall(0);
  c.fillStyle = round;
  c.fill();
  ink(c, 3.4, 0.8);
  // The ring it stands on.
  c.beginPath();
  c.ellipse(376, 0, 30, 134, 0, 0, Math.PI * 2);
  c.fillStyle = css(tone(GARDEN.paperShade, -0.28));
  c.fill();
  ink(c, 2.4, 0.7);
  c.beginPath();
  c.ellipse(382, 0, 18, 104, 0, 0, Math.PI * 2);
  c.fillStyle = css(tone(GARDEN.paperShade, -0.5));
  c.fill();
  // Its mouth: the rim, then the dark inside with tea still in it.
  const mouth = (k: number) => {
    c.beginPath();
    c.ellipse(0, 0, 92 * k, 272 * k, 0, 0, Math.PI * 2);
  };
  mouth(1);
  c.fillStyle = css(mix(GARDEN.paper, GARDEN.amber, 0.14));
  c.fill();
  ink(c, 3.2, 0.8);
  mouth(0.86);
  const inside = c.createLinearGradient(0, -230, 0, 230);
  inside.addColorStop(0, css(tone(GARDEN.paperShade, -0.72)));
  inside.addColorStop(0.55, css(tone(GARDEN.paperShade, -0.4)));
  inside.addColorStop(1, css([150, 84, 34]));
  c.fillStyle = inside;
  c.fill();
  ink(c, 2, 0.6);
  // The lamp down its upper side.
  bloom(c, 170, -160, 120, 24, GARDEN.flame, 0.55);
  c.restore();
}

// ── dusk from the north ──
const DUSK_BOX = { w: 2700, h: 420 };

/** A heap of cloud: round billows, each lit on top, in rows to the front. */
interface Billow {
  x: number;
  y: number;
  r: number;
}

/** One row of the bank: big billows in its middle, small ones on them. */
function billowRow(seed: number, foot: number, size: number): Billow[] {
  const r = rng(seed);
  const out: Billow[] = [];
  for (let x = 40; x < DUSK_BOX.w - 40; x += size * (0.5 + r() * 0.5)) {
    const heap = Math.max(0.16, 1 - Math.abs(x / DUSK_BOX.w - 0.5) * 1.9);
    const big = size * (0.55 + r() * 0.5) * (0.45 + heap * 0.65);
    const y = foot - heap * size * 0.5;
    out.push({ x, y, r: big });
    for (let k = 0; k < 4; k++) {
      const a = -Math.PI * (0.12 + r() * 0.76);
      out.push({
        x: x + Math.cos(a) * big * 0.8,
        y: y + Math.sin(a) * big * 0.75,
        r: big * (0.28 + r() * 0.26),
      });
    }
  }
  return out;
}

/**
 * Height of the billows over a spot, 0 where there is only sky. They melt
 * into each other where they meet (a fourth-power sum, no crease).
 */
function heightOf(row: readonly Billow[], x: number, y: number) {
  let sum = 0;
  for (const b of row) {
    const d = ((x - b.x) ** 2 + (y - b.y) ** 2) / (b.r * b.r);
    if (d < 1) sum += ((1 - d) * b.r) ** 4;
  }
  return sum ** 0.25;
}

function dusk(c: Ctx) {
  const rows = [
    { row: billowRow(3, 236, 138), low: "#43357c", lit: "#8b74c6" },
    { row: billowRow(8, 285, 118), low: "#54418f", lit: "#ab8fdc" },
    { row: billowRow(14, 345, 84), low: "#6a53a6", lit: "#d3b6f2" },
  ];
  for (const { row, low, lit } of rows) {
    const [deep, pale] = [hex(low), hex(lit)];
    texture(c, 0, 0, DUSK_BOX.w, DUSK_BOX.h, 3, (px, py) => {
      // The edges wander, so it is vapour and not balls.
      const x = px + (fbm(px / 34, py / 34, 21, 3) - 0.5) * 34,
        y = py + (fbm(px / 34, py / 34, 22, 3) - 0.5) * 30;
      const h = heightOf(row, x, y);
      if (!h) return [0, 0, 0, 0];
      // The moon stands high to one side of the bank.
      const toMoon = h - heightOf(row, x - 7, y - 10);
      const light = clamp01(0.3 + toMoon * 0.042);
      const below = clamp01((DUSK_BOX.h - py) / 150),
        ends = clamp01(Math.min(px, DUSK_BOX.w - px) / 260);
      return [...mix(deep, pale, light), clamp01(h / 34) * below * ends * 255];
    });
  }
}

/** Snoozaku's lilac (its raid's). */
const LILAC = hex("#c9a3ff");
const YAWN = { w: 1500, h: 760 };
/** A roll of air: bands that bow the way it goes, thick in the middle. */
function yawn(c: Ctx) {
  texture(c, 0, 0, YAWN.w, YAWN.h, 3, (x, y) => {
    const v = y / YAWN.h - 0.5;
    const bow = Math.cos(v * Math.PI) * 330;
    const u = (x - bow + fbm(x / 160, y / 90, 8, 3) * 90) / 900;
    const roll = clamp01(1 - Math.abs(u - 0.5) * 2);
    const bands =
      0.55 + 0.45 * Math.sin(u * 21 + valueNoise(x / 80, y / 40, 3));
    const ends = clamp01((0.5 - Math.abs(v)) * 3.2);
    const a = roll ** 1.4 * ends * bands * 0.9;
    const [r, g, b] = mix(LILAC, [255, 240, 255], bands * roll * 0.5);
    return [r, g, b, a * 255];
  });
}

const big = (
  box: { w: number; h: number },
  paint: ScenePicture["paint"],
): ScenePicture => ({ ...box, scale: DEN_SCALE, paint });

export const FINALE: Record<string, ScenePicture> = {
  "gardens-eight-arms": { ...ARMS, paint: eightArms },
  "gardens-cup": { ...big(FRAME, cupAbove), opaque: true },
  "gardens-cup-spilt": { ...big(FRAME, cupSpilt), opaque: true },
  "gardens-dusk": big(DUSK_BOX, dusk),
  "gardens-yawn": big(YAWN, yawn),
};
