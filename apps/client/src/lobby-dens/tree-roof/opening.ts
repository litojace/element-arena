/**
 * The trunk's opening in the roof, painted: a hole cut round, its cut edge
 * at the back, morning sky and the tree's own leaves above it; then, over
 * the trunk, the roof's shade on its bark and a twig hanging in.
 */
import {
  css,
  hex,
  mix,
  rng,
  softShade,
  type Ctx,
  type RGB,
} from "../paint-kit";
import { OPENING, trunkTop, type Ring } from "./geometry";
import { DARK, inked, LIGHT, PEN } from "./timber";

const LEAVES = ["#2c5c33", "#3b7440", "#4f9049", "#6dab56"];
export const oval = (c: Ctx, r: Ring, grow = 0) => {
  c.beginPath();
  c.ellipse(r.cx, r.cy, r.rx + grow, r.ry + grow * 0.3, 0, 0, Math.PI * 2);
};

/** A pointed leaf from its stalk at (x, y) toward `a`, with its midrib. */
export function leaf(
  c: Ctx,
  x: number,
  y: number,
  a: number,
  len: number,
  tone: string,
  pen = 0.9,
) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const w = len * 0.34;
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(len * 0.2, -w, len * 0.7, -w, len, 0);
  c.bezierCurveTo(len * 0.7, w, len * 0.2, w, 0, 0);
  const g = c.createLinearGradient(0, -w, 0, w);
  g.addColorStop(0, css(mix(hex(tone), LIGHT, 0.24)));
  g.addColorStop(1, css(mix(hex(tone), DARK, 0.22)));
  c.fillStyle = g;
  c.fill();
  if (pen) {
    inked(c, pen);
    c.beginPath();
    c.moveTo(len * 0.08, 0);
    c.lineTo(len * 0.82, 0);
    inked(c, pen * 0.7, 0.5);
  }
  c.restore();
}

/** The hole and what shows through it, behind the trunk. */
export function opening(c: Ctx, cut: RGB) {
  const { under, over } = OPENING;
  c.save();
  oval(c, under);
  c.clip();
  // The roof's cut edge at the back, end grain in the shade.
  c.fillStyle = css(mix(cut, DARK, 0.3));
  c.fillRect(under.cx - 130, under.cy - 40, 260, 90);
  c.beginPath();
  for (let i = -9; i <= 9; i++) {
    const a = Math.PI / 2 + i * 0.17;
    c.moveTo(
      under.cx + Math.cos(a) * under.rx,
      under.cy + Math.sin(a) * under.ry,
    );
    c.lineTo(over.cx + Math.cos(a) * over.rx, over.cy + Math.sin(a) * over.ry);
  }
  inked(c, 0.8, 0.5);
  // Out through it: sky between the tree's leaves.
  oval(c, over);
  c.clip();
  const sky = c.createLinearGradient(0, -20, 0, 34);
  sky.addColorStop(0, "#4f86ae");
  sky.addColorStop(1, "#86b4c9");
  c.fillStyle = sky;
  c.fillRect(under.cx - 130, -40, 260, 90);
  const r = rng(71);
  for (let i = 0; i < 74; i++) {
    const x = under.cx - 118 + r() * 236,
      y = -26 + r() * 58,
      k = Math.min(3, Math.floor(r() * 2.2 + i / 45));
    // Some sky stays open at each side of the trunk.
    const open = Math.min(
      Math.hypot((x - 1337) / 1.2, y - 10),
      Math.hypot((x - 1513) / 1.2, y - 8),
    );
    if (open < 9) continue;
    leaf(c, x, y, r() * Math.PI * 2, 13 + r() * 9, LEAVES[k], i > 34 ? 0.6 : 0);
  }
  oval(c, over);
  inked(c, 1.6, 0.8);
  c.restore();
  oval(c, under);
  inked(c, 1.5);
}

/** The roof's shade round the hole, where its rim stands proud. */
export function openingShade(c: Ctx) {
  softShade(
    c,
    (s) => {
      oval(s, OPENING.rim, 3);
      s.fill();
    },
    0.5,
    12,
  );
}

/** Over the trunk: the roof's shade on its bark, and leaves hanging in. */
export function collar(c: Ctx) {
  const bark = () => {
    c.beginPath();
    c.moveTo(1352, trunkTop(1352));
    for (let x = 1352; x <= 1498; x += 4) c.lineTo(x, trunkTop(x));
    c.lineTo(1499, 120);
    c.lineTo(1351, 120);
    c.closePath();
  };
  c.save();
  bark();
  c.clip();
  const g = c.createLinearGradient(0, -16, 0, 112);
  g.addColorStop(0, "rgba(30,16,8,.62)");
  g.addColorStop(0.45, "rgba(30,16,8,.36)");
  g.addColorStop(1, "rgba(30,16,8,0)");
  c.fillStyle = g;
  c.fillRect(1340, -30, 170, 150);
  c.restore();
  // A twig comes in past the bark, over the rim, on the side away from the
  // top bar's coins and gear.
  const twig = (pts: number[], leaves: number[][]) => {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
    c.lineCap = "round";
    c.strokeStyle = PEN;
    c.lineWidth = 3.4;
    c.stroke();
    c.strokeStyle = "#5d7a3c";
    c.lineWidth = 1.8;
    c.stroke();
    for (const [x, y, a, l, k] of leaves) leaf(c, x, y, a, l, LEAVES[k], 1);
  };
  twig(
    [1508, 10, 1520, 32, 1516, 58],
    [
      [1515, 24, 0.35, 18, 1],
      [1517, 38, 2.6, 19, 2],
      [1516, 56, 1.75, 21, 3],
    ],
  );
}
