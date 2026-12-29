/**
 * The square's ground (owner, 29 Dec: "Đường xá hiện chỉ là 1 lớp tuyết thôi,
 * làm j cho sinh động và vui hơn"): its paving swept clear round the fountain,
 * along the houses and down to us, the snow banked at its edges, and on it
 * what a New Year's night leaves: ice lanterns, a crate of rockets, paper.
 * `paintSquare` is painted once; `squareLive` is what moves there.
 */
import { ground } from "../christmas-reel/backdrop";
import {
  canvas,
  clamp01,
  ellipse,
  glow,
  H,
  hash,
  lerp,
  STILL,
  W,
  wave,
  type G,
} from "../christmas-reel/kit";
import { roundShadow } from "../christmas-reel/shadows";
import { fire, firelight } from "./fire";
import { miniRocket } from "./props";

/** The ring of paving round the fountain: its middle and its outer size. */
const RING = { x: 540, y: 1232, rx: 424, ry: 252 };
/** The way down to us: its middle and half its width at a height. */
const wayX = (y: number) => 556 + 26 * Math.sin((y - 1440) / 170);
const wayHalf = (y: number) => lerp(150, 262, clamp01((y - 1420) / 500));
/** The street along the houses. */
const STREET = { top: 1003, foot: 1062 };

/** An edge that wanders, as a broom leaves it. */
const wander = (k: number, salt: number) =>
  15 * (wave(k / 62, salt) - 0.5) * 2 + 5 * (wave(k / 21, salt + 3) - 0.5) * 2;
/** The swept ground as one shape. */
function swept() {
  const p = new Path2D();
  const n = 360;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 1 + wander((i % n) * 7.3, 7) / 330;
    p.lineTo(
      RING.x + Math.cos(a) * RING.rx * r,
      RING.y + Math.sin(a) * RING.ry * r,
    );
  }
  p.closePath();
  const way = new Path2D();
  for (let y = 1400; y <= H + 20; y += 3)
    way.lineTo(wayX(y) - wayHalf(y) - wander(y, 11), y);
  for (let y = H + 20; y >= 1400; y -= 3)
    way.lineTo(wayX(y) + wayHalf(y) + wander(y, 13), y);
  way.closePath();
  const street = new Path2D();
  for (let x = -20; x <= W + 20; x += 10)
    street.lineTo(x, STREET.top + 0.45 * wander(x, 17));
  for (let x = W + 20; x >= -20; x -= 10)
    street.lineTo(x, STREET.foot + 0.6 * wander(x, 19));
  street.closePath();
  return [p, way, street];
}

/** The stones' own colors: the Plaza's warm paving under a night sky. */
const TONES = [
  [150, 138, 160],
  [160, 146, 160],
  [138, 130, 160],
  [168, 152, 158],
  [144, 140, 170],
  [154, 136, 150],
];
/** One stone: four soft corners, lit on its upper edge, dark on its lower. */
function stone(
  g: G,
  corners: [number, number][],
  salt: number,
  size: number,
  away: number,
) {
  const mx = corners.reduce((s, c) => s + c[0], 0) / 4,
    my = corners.reduce((s, c) => s + c[1], 0) / 4;
  const shape = (inset: number, dy = 0) => {
    const q = corners.map(([x, y], i) => [
      lerp(x, mx, inset) + (hash(i, salt) - 0.5) * size * 0.1,
      lerp(y, my, inset * 1.25) + (hash(i, salt + 1) - 0.5) * size * 0.07 + dy,
    ]);
    const p = new Path2D();
    q.forEach((c, i) => {
      const next = q[(i + 1) % 4],
        prev = q[(i + 3) % 4];
      const r = 0.24;
      const a = [lerp(c[0], prev[0], r), lerp(c[1], prev[1], r)],
        b = [lerp(c[0], next[0], r), lerp(c[1], next[1], r)];
      if (i) p.lineTo(a[0], a[1]);
      else p.moveTo(a[0], a[1]);
      p.quadraticCurveTo(c[0], c[1], b[0], b[1]);
    });
    p.closePath();
    return p;
  };
  const tone = TONES[Math.floor(hash(salt, 5) * TONES.length)];
  const k = 0.93 + 0.14 * hash(salt, 6);
  const rgb = (m: number, a = 1) =>
    `rgba(${tone.map((v, i) => Math.round(lerp(v * k * m, [120, 130, 184][i], away))).join(",")},${a})`;
  const top = Math.min(...corners.map((c) => c[1])),
    low = Math.max(...corners.map((c) => c[1]));
  // Its thickness, its face, and light along its upper edge.
  g.fillStyle = rgb(0.6);
  g.fill(shape(0.07, size * 0.05));
  const f = g.createLinearGradient(0, top, 0, low);
  f.addColorStop(0, rgb(1.13));
  f.addColorStop(0.5, rgb(1));
  f.addColorStop(1, rgb(0.88));
  g.fillStyle = f;
  const face = shape(0.09);
  g.fill(face);
  g.save();
  g.clip(face);
  // Wear and speckle.
  for (let i = 0; i < 5; i++) {
    const x = mx + (hash(i, salt + 11) - 0.5) * size * 1.6,
      y = my + (hash(i, salt + 12) - 0.5) * size * 0.8;
    ellipse(
      g,
      x,
      y,
      size * (0.05 + 0.13 * hash(i, salt + 13)),
      size * (0.03 + 0.06 * hash(i, salt + 14)),
      i % 2 ? "rgba(255,244,236,.1)" : "rgba(60,56,100,.11)",
    );
  }
  g.lineWidth = Math.max(1, size * 0.05);
  g.strokeStyle = "rgba(255,246,240,.3)";
  g.translate(0, size * 0.03);
  g.stroke(face);
  g.restore();
}

/** Every stone, in courses: the street's and the way's in rows, the ring's
 *  round the fountain. */
function paving(g: G) {
  g.fillStyle = "#6d6c9c";
  g.fillRect(0, 990, W, H - 990);
  // Fine snow has settled in the joints.
  for (let i = 0; i < 2600; i++) {
    const y = 995 + hash(i, 201) * (H - 995);
    ellipse(
      g,
      hash(i, 202) * W,
      y,
      5 + 9 * hash(i, 203),
      2 + 3 * hash(i, 204),
      "rgba(206,216,244,.42)",
    );
  }
  let salt = 1000;
  const rows = (
    y0: number,
    y1: number,
    left: (y: number) => number,
    right: (y: number) => number,
  ) => {
    let y = y0,
      row = 0;
    while (y < y1) {
      const deep = lerp(12, 38, clamp01((y - 1000) / 900));
      let x = left(y) - deep * 2 * hash(row, 21);
      while (x < right(y)) {
        const long = deep * (1.35 + 0.75 * hash(salt, 22));
        stone(
          g,
          [
            [x, y],
            [x + long, y],
            [x + long, y + deep],
            [x, y + deep],
          ],
          salt++,
          deep,
          0.4 * (1 - clamp01((y - 1000) / 160)),
        );
        x += long;
      }
      y += deep;
      row++;
    }
  };
  rows(
    STREET.top - 8,
    STREET.foot + 16,
    () => -20,
    () => W + 20,
  );
  rows(
    1430,
    H + 10,
    (y) => wayX(y) - wayHalf(y) - 40,
    (y) => wayX(y) + wayHalf(y) + 40,
  );
  // The ring's bed, then its courses, a darker kerb as the last.
  g.save();
  g.beginPath();
  g.ellipse(RING.x, RING.y, RING.rx + 14, RING.ry + 9, 0, 0, 7);
  g.clip();
  g.fillStyle = "#6d6c9c";
  g.fillRect(0, 960, W, 560);
  const courses = 6;
  const inner = 0.62;
  for (let c = 0; c < courses; c++) {
    const a0 = lerp(inner, 1.03, c / courses),
      a1 = lerp(inner, 1.03, (c + 1) / courses);
    const n = Math.round(44 + c * 6);
    const off = hash(c, 31);
    for (let i = 0; i < n; i++) {
      const p = ((i + off) / n) * Math.PI * 2,
        q = ((i + 1 + off) / n) * Math.PI * 2;
      const at = (a: number, r: number): [number, number] => [
        RING.x + Math.cos(a) * RING.rx * r,
        RING.y + Math.sin(a) * RING.ry * r,
      ];
      const mid = RING.y + Math.sin((p + q) / 2) * RING.ry * a1;
      stone(
        g,
        [at(p, a1), at(q, a1), at(q, a0), at(p, a0)],
        salt++,
        lerp(20, 34, clamp01((mid - 990) / 500)),
        0.3 * (1 - clamp01((mid - 1000) / 220)) +
          (c === courses - 1 ? 0.12 : 0),
      );
    }
  }
  g.restore();
}

/** Where the ice lanterns stand, back to front, along the swept edge. */
const LANTERNS: [x: number, foot: number, size: number][] = [
  [52, 1600, 0.94],
  [1034, 1570, 0.92],
  [262, 1782, 1.12],
  [838, 1830, 1.12],
];
/** A lantern of ice: a frosted round bowl with a hollow top, its light
 *  within; the flame in it is `squareLive`'s. */
function iceLantern(g: G, x: number, foot: number, size: number) {
  g.save();
  g.translate(x, foot);
  g.scale(size, size);
  roundShadow(g, 0, 0, 40);
  const body = new Path2D();
  body.moveTo(-21, -46);
  body.bezierCurveTo(-36, -36, -36, -4, -20, 1);
  body.quadraticCurveTo(0, 7, 20, 1);
  body.bezierCurveTo(36, -4, 36, -36, 21, -46);
  body.closePath();
  const f = g.createRadialGradient(0, -20, 2, 0, -22, 38);
  f.addColorStop(0, "#ffdf92");
  f.addColorStop(0.4, "#ffb565");
  f.addColorStop(0.72, "#d3a6c8");
  f.addColorStop(1, "#93acea");
  g.fillStyle = f;
  g.fill(body);
  g.save();
  g.clip(body);
  // Cracks and bubbles frozen in, and its bright rim of ice.
  g.lineWidth = 1.3;
  g.strokeStyle = "rgba(255,255,255,.55)";
  g.beginPath();
  g.moveTo(-27, -30);
  g.lineTo(-15, -20);
  g.lineTo(-20, -7);
  g.moveTo(-15, -20);
  g.lineTo(-4, -25);
  g.moveTo(26, -34);
  g.lineTo(17, -17);
  g.lineTo(24, -8);
  g.stroke();
  for (let i = 0; i < 9; i++)
    ellipse(
      g,
      (hash(i, 51) - 0.5) * 52,
      -6 - 34 * hash(i, 52),
      1.4,
      1.4,
      "rgba(255,255,255,.6)",
    );
  g.lineWidth = 5;
  g.strokeStyle = "rgba(230,240,255,.5)";
  g.stroke(body);
  g.restore();
  g.lineWidth = 1.7;
  g.strokeStyle = "#55629c";
  g.stroke(body);
  // The hollow: its far wall lit from inside, its lip.
  ellipse(g, 0, -46, 21, 7.5, "#dfeaff");
  ellipse(g, 0, -45, 16, 5, "#ffb968");
  g.lineWidth = 1.5;
  g.beginPath();
  g.ellipse(0, -46, 21, 7.5, 0, 0, 7);
  g.stroke();
  // Snow against its foot.
  ellipse(g, -13, 3, 15, 5, "#e9effc");
  ellipse(g, 11, 4, 18, 5, "#dfe7fa");
  g.restore();
}

/** The crate of rockets kept for later, in the snow on the right. */
const CRATE = { x: 966, foot: 1842, w: 150, h: 70 };
function crate(g: G) {
  const { x, foot, w, h } = CRATE;
  const l = x - w / 2;
  g.save();
  g.filter = "blur(7px)";
  ellipse(g, x, foot + 2, w * 0.6, 17, "rgba(46,58,116,.6)");
  g.filter = "none";
  const ink = "#3a2a24";
  g.lineJoin = "round";
  // Its inside, then what stands in it, then its front.
  g.fillStyle = "#4b3230";
  g.strokeStyle = ink;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(l + 9, foot - h - 20);
  g.lineTo(l + w - 9, foot - h - 20);
  g.lineTo(l + w, foot - h);
  g.lineTo(l, foot - h);
  g.closePath();
  g.fill();
  g.stroke();
  miniRocket(g, x - 46, foot - h + 18, 0.78, -0.13, "blue");
  miniRocket(g, x + 48, foot - h + 18, 0.75, 0.15, "green");
  miniRocket(g, x + 2, foot - h + 20, 0.88, 0.02, "violet");
  for (let i = 0; i < 3; i++) {
    const y = foot - h + (i * h) / 3;
    const f = g.createLinearGradient(0, y, 0, y + h / 3);
    f.addColorStop(0, "#c08e60");
    f.addColorStop(1, "#94633f");
    g.fillStyle = f;
    g.beginPath();
    g.roundRect(l, y, w, h / 3 - 1.5, 2);
    g.fill();
    g.save();
    g.clip();
    g.lineWidth = 1.2;
    for (let n = 0; n < 4; n++) {
      const gy = y + 4 + n * 5 + 2 * hash(n, i + 60);
      g.strokeStyle = "rgba(84,48,30,.45)";
      g.beginPath();
      g.moveTo(l, gy);
      g.bezierCurveTo(l + 40, gy - 3, l + 90, gy + 4, l + w, gy - 1);
      g.stroke();
    }
    g.restore();
    g.lineWidth = 2;
    g.stroke();
  }
  for (const px of [l + 5, l + w - 19]) {
    const f = g.createLinearGradient(px, 0, px + 14, 0);
    f.addColorStop(0, "#d0a070");
    f.addColorStop(1, "#8d5c3a");
    g.fillStyle = f;
    g.fillRect(px, foot - h - 3, 14, h + 3);
    g.lineWidth = 2;
    g.strokeRect(px, foot - h - 3, 14, h + 3);
    for (const y of [foot - h + 10, foot - 12])
      ellipse(g, px + 7, y, 2, 2, "#4b3230");
  }
  // A paper star nailed to its front, snow on its rim and round its foot.
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      r = i % 2 ? 9 : 21;
    g.lineTo(x + Math.cos(a) * r, foot - h / 2 + Math.sin(a) * r);
  }
  g.closePath();
  g.fillStyle = "#ffd65b";
  g.fill();
  g.lineWidth = 1.8;
  g.stroke();
  for (let i = 0; i < 9; i++)
    ellipse(
      g,
      l - 6 + (i * (w + 12)) / 8,
      foot + 3 + 3 * hash(i, 71),
      15 + 7 * hash(i, 72),
      6 + 3 * hash(i, 73),
      i % 2 ? "#e9effc" : "#dbe4f8",
    );
  for (let i = 0; i < 5; i++)
    ellipse(g, l + 26 + i * 25, foot - h - 1, 15, 4, "#f1f5ff");
  g.restore();
}

/** Snow swept into a heap: one lumpy dome, half its width `r`, its foot
 *  melting into what it lies on, its crest lit and its right side in shade. */
export function snowHeap(
  g: G,
  x: number,
  foot: number,
  r: number,
  salt: number,
) {
  const top = (k: number) =>
    foot -
    r *
      0.62 *
      Math.sin(Math.PI * k) ** 0.75 *
      (0.72 + 0.42 * wave(k * 5 + salt, salt) + 0.1 * wave(k * 13, salt + 2));
  const p = new Path2D();
  const n = 48;
  for (let i = 0; i <= n; i++) p.lineTo(x - r + (2 * r * i) / n, top(i / n));
  p.bezierCurveTo(
    x + r * 1.02,
    foot + r * 0.24,
    x - r * 1.02,
    foot + r * 0.24,
    x - r,
    foot,
  );
  p.closePath();
  g.save();
  g.filter = "blur(5px)";
  ellipse(g, x + 3, foot + r * 0.1, r * 1.12, r * 0.2, "rgba(66,78,140,.5)");
  g.filter = "blur(.7px)";
  const f = g.createLinearGradient(0, foot - r * 0.66, 0, foot + r * 0.2);
  f.addColorStop(0, "#ffffff");
  f.addColorStop(0.4, "#e8eefc");
  f.addColorStop(0.8, "#c3cfef");
  f.addColorStop(1, "#aab8e2");
  g.fillStyle = f;
  g.fill(p);
  g.clip(p);
  g.filter = "blur(4px)";
  // Lumps: each a small lit crest over its own shade.
  for (let i = 0; i < 6; i++) {
    const k = 0.14 + 0.72 * hash(i, salt + 5);
    const lx = x - r + 2 * r * k,
      ly = lerp(top(k), foot, 0.3 + 0.5 * hash(i, salt + 6));
    ellipse(g, lx + 3, ly + 5, r * 0.24, r * 0.08, "rgba(120,138,200,.42)");
    ellipse(g, lx, ly - 2, r * 0.2, r * 0.08, "rgba(255,255,255,.8)");
  }
  g.restore();
}

/** Two rows of small feet over the snow, from one place to another. */
function steps(g: G, from: [number, number], to: [number, number], n: number) {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1),
      side = i % 2 ? 1 : -1;
    const y = lerp(from[1], to[1], k) + Math.cos(a) * side * 6;
    const x =
      lerp(from[0], to[0], k) -
      Math.sin(a) * side * 9 +
      8 * Math.sin(k * 5 + from[0]);
    const s = lerp(0.8, 1.4, clamp01((y - 1080) / 800));
    ellipse(g, x, y, 7 * s, 4.4 * s, "rgba(104,120,182,.5)");
    ellipse(g, x, y + 2 * s, 6 * s, 2.6 * s, "rgba(244,248,255,.7)");
  }
}

export const PAPER = [
  "255,96,96",
  "255,206,84",
  "96,214,170",
  "110,160,255",
  "226,130,255",
];

/** The square under everybody, painted once. */
export function paintSquare(g: G) {
  const cut = canvas(W * STILL, H * STILL);
  const c = cut.g;
  c.scale(STILL, STILL);
  ground(c);
  // The broom's way through the snow, its edge crumbled.
  const paths = swept();
  c.globalCompositeOperation = "destination-out";
  c.filter = "blur(1.4px)";
  for (const p of paths) c.fill(p);
  c.filter = "none";
  c.globalCompositeOperation = "source-over";
  const shade = canvas(W * STILL, H * STILL);
  shade.g.drawImage(cut.c, 0, 0);
  shade.g.globalCompositeOperation = "source-in";
  shade.g.fillStyle = "#8c9bd0";
  shade.g.fillRect(0, 0, shade.c.width, shade.c.height);

  g.save();
  g.beginPath();
  // Only under the snow line: the street begins at the houses' feet.
  g.rect(0, 990, W, H - 990);
  g.clip();
  paving(g);
  g.restore();
  // The bank's shade on the stones, its cut side, then the snow itself.
  g.save();
  g.filter = "blur(7px) brightness(.62)";
  g.globalAlpha = 0.75;
  g.drawImage(shade.c, 0, 7, W, H);
  g.restore();
  g.drawImage(shade.c, 0, 8, W, H);
  g.drawImage(shade.c, 0, 4, W, H);
  g.drawImage(cut.c, 0, 0, W, H);

  // Snow the broom heaped by the edge.
  snowHeap(g, 74, 1124, 50, 81);
  snowHeap(g, 1014, 1126, 54, 82);
  snowHeap(g, 128, 1512, 58, 83);

  steps(g, [40, 1330], [250, 1424], 9);
  steps(g, [1064, 1450], [866, 1448], 8);
  steps(g, [30, 1700], [250, 1610], 9);
  steps(g, [1066, 1770], [850, 1690], 8);

  // Bits of paper already on the ground, flat and small.
  for (let i = 0; i < 90; i++) {
    const y = 1070 + 840 * hash(i, 91) ** 0.8,
      x = hash(i, 92) * W;
    const s = lerp(3, 7, clamp01((y - 1050) / 850));
    g.save();
    g.translate(x, y);
    g.scale(1, 0.55);
    g.rotate(hash(i, 93) * 6);
    g.fillStyle = `rgba(${PAPER[i % PAPER.length]},.8)`;
    g.fillRect(-s, -s * 0.5, s * 2, s);
    g.restore();
  }
  crate(g);
  for (const [x, foot, size] of LANTERNS) iceLantern(g, x, foot, size);
}

/** What moves on the square, under everybody: the lanterns' light. */
export function squareLive(g: G, t: number) {
  LANTERNS.forEach(([x, foot, size], i) => {
    const beat = 0.8 + 0.2 * wave(t * 3.1 + i * 7, 5 + i);
    firelight(g, x, foot - 12 * size, 150 * size, 0.36 * beat);
    glow(g, x, foot - 22 * size, 30 * size, "255,196,110", 0.2 * beat);
    fire(g, x, foot - 43 * size, 19 * size, 40 * size, t, {
      salt: 20 + i,
      fast: 1.7,
    });
  });
}

/** Light snow over the whole picture, slow, never thick. */
export function flakes(g: G, t: number) {
  for (let i = 0; i < 70; i++) {
    const near = hash(i, 101);
    const speed = 34 + 46 * near;
    const y = ((((hash(i, 102) * 2000 + t * speed) % 2000) + 2000) % 2000) - 40;
    const x =
      hash(i, 103) * W + 22 * Math.sin(t * (0.5 + 0.5 * hash(i, 104)) + i);
    const r = 1.3 + 2.1 * near;
    ellipse(g, x, y, r, r, `rgba(255,255,255,${0.35 + 0.35 * near})`);
  }
}

/** Paper falling over the square after the big burst (at `from`), each piece
 *  turning as it comes down; it lies where it lands. `near` picks the half
 *  that falls in front of everybody. */
export function confetti(g: G, t: number, from: number, near: boolean) {
  for (let i = 0; i < 150; i++) {
    if ((i % 3 === 0) !== near) continue;
    const s = t - from - 1.7 * hash(i, 111);
    if (s <= 0) continue;
    const land = near ? 1770 + 140 * hash(i, 112) : 1090 + 640 * hash(i, 112);
    const v = 250 + 130 * hash(i, 113);
    const y0 = 690 + 160 * hash(i, 114);
    const y = Math.min(land, y0 + v * s);
    const down = y >= land;
    const stop = Math.min(s, (land - y0) / v);
    const x =
      hash(i, 115) * W + 26 * Math.sin(stop * (2 + 2 * hash(i, 116)) + i);
    const size = near ? 9 : lerp(4, 7, clamp01((land - 1090) / 640));
    const spin = stop * (5 + 4 * hash(i, 117)) + i;
    g.save();
    g.globalAlpha = clamp01(s / 0.25);
    g.translate(x, y);
    g.rotate(down ? spin * 0.3 : spin * 0.4);
    g.scale(1, down ? 0.5 : 0.25 + 0.75 * Math.abs(Math.cos(spin)));
    g.fillStyle = `rgb(${PAPER[i % PAPER.length]})`;
    g.fillRect(-size / 2, -size * 0.36, size, size * 0.72);
    g.fillStyle = `rgba(255,255,255,${0.35 * Math.abs(Math.sin(spin))})`;
    g.fillRect(-size / 2, -size * 0.36, size, size * 0.72);
    g.restore();
  }
}
