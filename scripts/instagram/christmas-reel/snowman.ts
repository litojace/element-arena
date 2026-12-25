/**
 * The snowman beside Pyranda. `melt` (0 to 1) is how far the tail's heat
 * has got: it slumps, its head sinks and tips, the carrot droops, the hat
 * slides, drops run and the puddle spreads. `cross` is how angry it looks,
 * `look` where its eyes point (-1 left).
 */
import { canvas, clamp01, ellipse, lerp, type G } from "./kit";

export interface SnowmanMood {
  melt: number;
  cross: number;
  /** How far the smile has turned down, 0 to 1. */
  sad: number;
  look: number;
  /** One last drop off the carrot, 0 to 1 (outside that, none). */
  drip: number;
  /** Seconds, for the drops. */
  t: number;
  /** A small shake (px). */
  shake: number;
}
const LINE = "#46587f";

function ball(g: G, x: number, y: number, rx: number, ry: number) {
  const f = g.createRadialGradient(
    x - rx * 0.4,
    y - ry * 0.5,
    rx * 0.1,
    x,
    y,
    rx * 1.12,
  );
  f.addColorStop(0, "#ffffff");
  f.addColorStop(0.5, "#eef3fd");
  f.addColorStop(0.82, "#c9d6f0");
  f.addColorStop(1, "#a3b5dc");
  ellipse(g, x, y, rx, ry, f);
  g.strokeStyle = LINE;
  g.lineWidth = 2.2;
  g.stroke();
}
function twig(g: G, x: number, y: number, a: number, len: number) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  for (const [w, c] of [
    [6.4, "#3a2518"],
    [3.6, "#7a5234"],
  ] as const) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(len * 0.5, -5, len, 0);
    g.moveTo(len * 0.68, -3);
    g.lineTo(len * 0.86, -13);
    g.moveTo(len * 0.72, -2);
    g.lineTo(len * 0.92, 10);
    g.stroke();
  }
  g.restore();
}
/** The skirt's own picture: its box round the foot, and its sharpness. */
const SKIRT = { left: 100, up: 40, w: 200, h: 70, sharp: 3 };
let skirt: ReturnType<typeof canvas> | undefined;
/**
 * Where the bottom has begun to run: soft lumps lying round its foot, over
 * the body (`rx`, `ry`). They are drawn apart and fade in as one piece, and
 * their outline is cut away inside the body: no line shows between them.
 */
function slump(
  g: G,
  x: number,
  foot: number,
  rx: number,
  ry: number,
  m: number,
) {
  const out = lerp(0.4, 1, clamp01(m * 1.8)),
    w = rx * lerp(0.6, 1.04, out),
    n = 7;
  const { left, up, sharp } = SKIRT;
  skirt ??= canvas(SKIRT.w * sharp, SKIRT.h * sharp);
  const s = skirt.g;
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.clearRect(0, 0, skirt.c.width, skirt.c.height);
  // Its origin is the middle of the foot.
  s.setTransform(sharp, 0, 0, sharp, left * sharp, up * sharp);
  const lumps = (grow: number, fill: string | CanvasGradient) => {
    for (let i = 0; i < n; i++) {
      const u = (2 * i) / (n - 1) - 1;
      const r = (15 + 5 * (i % 2)) * lerp(0.6, 1, m);
      ellipse(
        s,
        u * (w - r),
        -3 + 5 * (1 - u * u),
        r * 1.25 + grow,
        r * 0.62 * out + grow,
        fill,
      );
    }
  };
  // One outline round them all; above it they melt into the body.
  s.save();
  s.beginPath();
  s.rect(-left, -7, SKIRT.w, SKIRT.h);
  s.clip();
  lumps(2, LINE);
  s.restore();
  s.globalCompositeOperation = "destination-out";
  ellipse(s, 0, 3 - ry, rx + 1.1, ry + 1.1, "#000");
  s.globalCompositeOperation = "source-over";
  const f = s.createLinearGradient(0, -22 * m, 0, 7);
  f.addColorStop(0, "#e6edfa");
  f.addColorStop(0.5, "#dde6f7");
  f.addColorStop(1, "#b4c4e4");
  lumps(0, f);
  g.save();
  g.globalAlpha *= clamp01(m * 6);
  g.drawImage(skirt.c, x - left, foot - up, SKIRT.w, SKIRT.h);
  g.restore();
}
/** A drop of water, its tip up. */
function drop(g: G, x: number, y: number, r: number, alpha: number) {
  g.save();
  g.globalAlpha = alpha;
  g.beginPath();
  g.moveTo(x, y - r * 1.9);
  g.bezierCurveTo(x + r * 0.5, y - r, x + r, y - r * 0.4, x + r, y + r * 0.1);
  g.arc(x, y + r * 0.1, r, 0, Math.PI);
  g.bezierCurveTo(x - r, y - r * 0.4, x - r * 0.5, y - r, x, y - r * 1.9);
  g.fillStyle = "#a9dcff";
  g.fill();
  g.strokeStyle = "#4a7fb8";
  g.lineWidth = 1.3;
  g.stroke();
  ellipse(g, x - r * 0.35, y, r * 0.24, r * 0.36, "rgba(255,255,255,.95)");
  g.restore();
}

export function drawSnowman(g: G, x0: number, foot: number, s: SnowmanMood) {
  const m = s.melt,
    x = x0 + s.shake;
  // The puddle: meltwater round it, spreading.
  if (m > 0.02) {
    const w = 90 + 26 * m,
      h = 15 + 9 * m;
    const a = clamp01(m * 3);
    g.save();
    g.globalAlpha = a;
    ellipse(g, x0 + 2, foot - 2, w, h, "#7fa6d8");
    ellipse(g, x0 + 2, foot - 4, w - 5, h - 3.5, "#a8cdf0");
    ellipse(g, x0 - w * 0.42, foot + 2, w * 0.24, 2.6, "rgba(255,255,255,.8)");
    ellipse(g, x0 + 2, foot + 2, 74 + 14 * m, 11, "rgba(58,84,146,.45)");
    g.restore();
  }
  const rx = lerp(69, 80, m),
    ry = lerp(64, 53, m),
    by = foot - ry + 3;
  const hr = lerp(43, 41, m),
    hx = x - 5 * m,
    hy = by - ry - lerp(27, 16, m);
  const tip = -0.17 * m;
  const armY = by - ry * 0.32;
  twig(g, x + rx * 0.82, armY, lerp(-0.85, 0.95, m), 52);
  ball(g, x, by, rx, ry);
  if (m > 0) slump(g, x, foot, rx, ry, m);
  // Coal buttons.
  for (const k of [-0.36, 0.06, 0.46]) {
    const bx = x - 7,
      yy = by + ry * k;
    ellipse(g, bx, yy, 5.2, 5.2, "#262433");
    ellipse(g, bx - 1.6, yy - 1.7, 1.5, 1.3, "rgba(255,255,255,.6)");
  }
  twig(g, x - rx * 0.8, armY + 4, Math.PI - lerp(-0.55, 0.62, m), 54);

  // The head: all of it turns together about where it sits.
  g.save();
  g.translate(hx, hy + hr);
  g.rotate(tip);
  g.translate(0, -hr);
  // The scarf's snow collar: its shade on the body.
  ball(g, 0, 0, hr * (1 + 0.04 * m), hr * (1 - 0.05 * m));
  const lookX = s.look * 5;
  // Eyes: coal, a glint, the lids of a glare.
  for (const side of [-1, 1]) {
    const ex = side * 14 + lookX - 5,
      ey = -8;
    ellipse(g, ex, ey, 5.6, 6.8, "#1f1d2b");
    ellipse(g, ex + s.look * 1.6 - 1, ey - 2.2, 1.8, 2, "#fff");
    // A glare's lid: the eye half shut, on the brow's slant.
    if (s.cross) {
      const cut = lerp(-9, -2.6, s.cross),
        lean = side * 3 * s.cross;
      g.save();
      g.beginPath();
      g.ellipse(ex, ey, 6.6, 7.8, 0, 0, Math.PI * 2);
      g.clip();
      g.beginPath();
      g.moveTo(ex - 9, ey - 12);
      g.lineTo(ex + 9, ey - 12);
      g.lineTo(ex + 9, ey + cut - lean);
      g.lineTo(ex - 9, ey + cut + lean);
      g.closePath();
      g.fillStyle = "#dbe5f7";
      g.fill();
      g.strokeStyle = LINE;
      g.lineWidth = 1.6;
      g.stroke();
      g.restore();
    }
    // Brows: twigs, level and high when content, down hard when cross.
    g.strokeStyle = "#3a2518";
    g.lineWidth = 4;
    g.lineCap = "round";
    const by2 = lerp(-23, -16.5, s.cross) - 3 * s.sad * (1 - s.cross);
    const slope = side * lerp(lerp(0, -0.34, s.sad), 0.55, s.cross); // sad, then cross
    g.beginPath();
    g.moveTo(ex - 8, by2 - 8 * -slope);
    g.lineTo(ex + 8, by2 + 8 * -slope);
    g.stroke();
  }
  // The mouth: coal dots, a smile that turns over.
  const curve = lerp(1, -0.9, s.sad);
  for (let i = -2; i <= 2; i++) {
    const mx = i * 7.2 + lookX - 5 + 6 * m,
      my = 19 + 5 * m + (4 - i * i) * 1.7 * curve - (curve > 0 ? 3 : 0);
    ellipse(g, mx, my, 2.7, 2.7, "#262433");
  }
  // The carrot, drooping as it warms.
  g.save();
  g.translate(lookX - 7, 3);
  g.rotate(Math.PI - 0.06 - m * 0.62);
  const c = g.createLinearGradient(0, -7, 0, 7);
  c.addColorStop(0, "#d9661a");
  c.addColorStop(1, "#ffa04a");
  g.beginPath();
  g.moveTo(0, -7);
  g.quadraticCurveTo(20, -5, 38, 0);
  g.quadraticCurveTo(20, 6, 0, 7);
  g.quadraticCurveTo(-5, 0, 0, -7);
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = "#8d3d10";
  g.lineWidth = 1.8;
  g.stroke();
  g.lineWidth = 1.2;
  for (const k of [9, 18, 26]) {
    g.beginPath();
    g.moveTo(k, 1);
    g.lineTo(k + 1, 5 - k * 0.12);
    g.stroke();
  }
  g.restore();
  // The hat: square on top when content, sliding off the side as it melts.
  g.save();
  g.translate(lerp(3, 23, m), lerp(-hr + 8, -hr + 15, m));
  g.rotate(lerp(0.07, 0.62, m));
  hat(g);
  g.restore();
  g.restore();

  lastDrip(g, hx, hy, foot, s.drip);

  // Drops: from the head and the body, one after another.
  if (m > 0.12)
    for (let i = 0; i < 5; i++) {
      const life = (s.t * 0.62 + i * 0.37) % 1.25;
      if (life > 1) continue;
      const side = [-0.72, 0.36, -0.2, 0.6, 0.15][i];
      const from = i % 2 ? hy + 14 : by - ry * 0.45;
      const px = x + side * (i % 2 ? hr : rx);
      // It gathers and creeps, then runs down to the puddle.
      const y = lerp(from, foot - 5, life ** 2.4);
      drop(
        g,
        px + (i % 2 ? side * 8 * life : 0),
        y,
        3.4 + 1.8 * Math.min(1, life * 3),
        clamp01(life * 5) * clamp01((1 - life) * 7) * clamp01(m * 2.4),
      );
    }
}
/** It gathers at the carrot's tip, falls, and rings the puddle. */
function lastDrip(g: G, hx: number, hy: number, foot: number, k: number) {
  if (k <= 0 || k >= 1) return;
  // It lands in the water, in front of the slumped snow.
  const x = hx - 42,
    from = hy + 43,
    to = foot + 16;
  const hang = 0.45,
    land = 0.68;
  if (k < land) {
    const fall = clamp01((k - hang) / (land - hang)) ** 2;
    drop(g, x, lerp(from, to, fall), 5.4 * clamp01(k / 0.3), 1);
    return;
  }
  const ring = (k - land) / (1 - land);
  g.save();
  g.globalAlpha = 1 - ring;
  g.strokeStyle = "#ffffff";
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(x, to, 4 + 13 * ring, 1.2 + 2.2 * ring, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}
function hat(g: G) {
  g.strokeStyle = "#15121c";
  g.lineWidth = 2;
  g.lineJoin = "round";
  const f = g.createLinearGradient(-26, 0, 26, 0);
  f.addColorStop(0, "#5a5468");
  f.addColorStop(0.4, "#38334a");
  f.addColorStop(1, "#1f1b2a");
  ellipse(g, 0, 0, 38, 8.5, f);
  g.stroke();
  g.beginPath();
  g.moveTo(-23, -2);
  g.lineTo(-26, -44);
  g.quadraticCurveTo(0, -51, 26, -44);
  g.lineTo(23, -2);
  g.quadraticCurveTo(0, 6, -23, -2);
  g.fillStyle = f;
  g.fill();
  g.stroke();
  ellipse(g, 0, -45, 25, 4.6, "#6a647a");
  // Its band.
  g.beginPath();
  g.moveTo(-23.7, -13);
  g.quadraticCurveTo(0, -5, 23.7, -13);
  g.lineTo(23.1, -3);
  g.quadraticCurveTo(0, 5, -23.1, -3);
  g.closePath();
  g.fillStyle = "#c8323c";
  g.fill();
  g.lineWidth = 1.2;
  g.stroke();
  // A little snow left on the crown.
  g.beginPath();
  g.moveTo(-25, -45);
  g.quadraticCurveTo(-12, -56, 2, -52);
  g.quadraticCurveTo(17, -56, 25, -45);
  g.quadraticCurveTo(12, -41, 3, -43);
  g.quadraticCurveTo(-10, -39, -25, -45);
  g.fillStyle = "#f6f9ff";
  g.fill();
  g.strokeStyle = LINE;
  g.stroke();
}
