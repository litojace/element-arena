/*
 * The Plaza's surroundings, drawn (plaza-surround.ts says what and where).
 *
 * The Plaza's ground picture reaches PLAZA_MARGIN past each edge, with every
 * prop there that can never be drawn over a walker already in it
 * (scripts/plaza-blender/ground_cut.py). Here is what a walker can pass
 * behind, and the park's kites and balloon, which move: they are drawn every
 * frame, under everyone (they never reach a walker's picture).
 */
import { GFX as GFX0 } from "../hub-art/gfx";
import { PLAZA } from "../../../../packages/shared/src/plaza";
import {
  KITES,
  LIVE,
  PLAZA_SCALE,
  SURROUND,
  balloonAt,
  propBox,
  type SurroundProp,
} from "./plaza-surround";
import { spot, type Drawable } from "./plaza-depth";

// The hub art is ported, untyped drawing code.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const GFX: any = GFX0;
type Ctx = CanvasRenderingContext2D;
const H = PLAZA.height;

const TREE_KINDS = ["round", "mint", "lime", "autumn", "apple", "cherry"];
const treeSprite = (p: SurroundProp) =>
  p.kind === "pine"
    ? GFX.tree("pine", 40 + (p.v % 4), Math.round(p.s * 8) / 8)
    : GFX.tree(
        TREE_KINDS[p.v % TREE_KINDS.length],
        50 + (p.v % 5),
        Math.round(p.s * 8) / 8,
      );

/** Draw one prop at rest. */
export function drawProp(g: Ctx, p: SurroundProp, time = 0) {
  switch (p.kind) {
    case "tree":
    case "pine":
      GFX.drawTree(g, treeSprite(p), p.x, p.y, time, p.v);
      return;
    case "bush":
      GFX.shadow(g, p.x, p.y + 2, 32 * p.s, 10 * p.s);
      GFX.blit(
        g,
        GFX.bush(
          p.v % 3 ? "green" : "flower",
          60 + (p.v % 6),
          Math.round(70 * p.s),
        ),
        p.x,
        p.y + 4,
      );
      return;
    case "rock":
      GFX.shadow(g, p.x, p.y + 2, 24 * p.s, 8 * p.s);
      GFX.blit(g, GFX.rock(70 + (p.v % 4), Math.round(46 * p.s)), p.x, p.y + 4);
      return;
    case "gazebo":
      GFX.shadow(g, p.x, p.y + 4, 120, 26);
      blitSprite(g, gazebo(), p.x, p.y, p.s);
      return;
    case "balloon":
      // Only its shadow on the meadow: the balloon itself floats, drawn
      // every frame (drawFieldLife).
      GFX.shadow(g, p.x, p.y, 38 * p.s, 10 * p.s, 0.16);
      return;
    case "picnic":
      blitSprite(g, picnic(p.v), p.x, p.y, p.s);
      return;
    case "bench":
      GFX.shadow(g, p.x, p.y + 2, 44, 9);
      GFX.blit(g, GFX.bench(), p.x, p.y + 4, p.s);
      return;
    case "lamp":
      GFX.shadow(g, p.x, p.y + 2, 12, 5);
      GFX.blit(g, GFX.lamp(), p.x, p.y + 4, PLAZA_SCALE.lamp * p.s);
      return;
  }
}

/* ---------- the park's own pictures (painted once each) ---------- */
interface Spr {
  c: HTMLCanvasElement;
  w: number;
  h: number;
  ax: number;
  ay: number;
}
/**
 * Made once each, through GFX's cache (key "park:<name>"), from their
 * modeled pictures when those loaded (plaza-painted.ts).
 */
function sprite(
  key: string,
  w: number,
  h: number,
  ax: number,
  ay: number,
  fn: (g: Ctx) => void,
): Spr {
  return GFX.memo(`park:${key}`, () => GFX.sprite(w, h, ax, ay, fn)) as Spr;
}
function blitSprite(g: Ctx, s: Spr, x: number, y: number, k = 1) {
  g.drawImage(s.c, x - s.ax * k, y - s.ay * k, s.w * k, s.h * k);
}
const vgrad = (g: Ctx, y0: number, y1: number, a: string, b: string) => {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, a);
  gr.addColorStop(1, b);
  return gr;
};
/** The bandstand: a stone base, six white columns, a scalloped roof in
 * teal and cream with a gold finial, and bunting between the columns. */
function gazebo() {
  return sprite("gazebo", 240, 230, 120, 214, (g) => {
    // Base: two steps of stone.
    g.fillStyle = "#b9b0a0";
    g.beginPath();
    g.ellipse(0, -6, 104, 24, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#e6dfd0";
    g.beginPath();
    g.ellipse(0, -14, 98, 21, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f4efe4";
    g.beginPath();
    g.ellipse(0, -18, 92, 18, 0, 0, Math.PI * 2);
    g.fill();
    // Columns: the far three, then the floor's shade, then the near three.
    const col = (x: number, y: number, far: boolean) => {
      g.fillStyle = far ? "#d9d4ca" : vgrad(g, -140, 0, "#ffffff", "#e3ddd2");
      g.fillRect(x - 4.5, y - 128, 9, 128);
      g.fillStyle = far ? "#c9c2b6" : "#cfc7b9";
      g.fillRect(x - 6, y - 6, 12, 6);
      g.fillRect(x - 6, y - 130, 12, 5);
    };
    for (const [x, y] of [
      [-60, -28],
      [0, -36],
      [60, -28],
    ])
      col(x, y, true);
    // Bunting along the far side.
    const bunting = (pts: number[][], far: boolean) => {
      const C = ["#ff6f9a", "#ffd65b", "#4fb3ff", "#8fe36a"];
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i],
          [x1, y1] = pts[i + 1];
        g.strokeStyle = far ? "#bdb6aa" : "#ffffff";
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x0, y0);
        g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 10, x1, y1);
        g.stroke();
        for (let k = 1; k < 5; k++) {
          const t = k / 5,
            x = x0 + (x1 - x0) * t,
            y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 9;
          g.fillStyle = C[(i + k) % 4];
          g.globalAlpha = far ? 0.6 : 1;
          g.beginPath();
          g.moveTo(x - 4, y);
          g.lineTo(x + 4, y);
          g.lineTo(x, y + 8);
          g.closePath();
          g.fill();
          g.globalAlpha = 1;
        }
      }
    };
    bunting(
      [
        [-90, -138],
        [-60, -150],
        [0, -158],
        [60, -150],
        [90, -138],
      ],
      true,
    );
    for (const [x, y] of [
      [-90, -14],
      [-32, -4],
      [32, -4],
      [90, -14],
    ])
      col(x, y, false);
    bunting(
      [
        [-90, -132],
        [-32, -122],
        [32, -122],
        [90, -132],
      ],
      false,
    );
    // Roof: a cone in panels, cream and teal, scalloped at its edge.
    const eave = -140,
      top = -205;
    g.fillStyle = "rgba(0,0,0,.18)";
    g.beginPath();
    g.ellipse(0, eave + 4, 112, 22, 0, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 8; i++) {
      const a0 = Math.PI + (i / 8) * Math.PI,
        a1 = Math.PI + ((i + 1) / 8) * Math.PI;
      g.fillStyle = i % 2 ? "#2fa59a" : "#f7f0dd";
      g.beginPath();
      g.moveTo(0, top);
      g.lineTo(Math.cos(a0) * 110, eave + Math.sin(a0) * -20 * -1);
      g.lineTo(Math.cos(a1) * 110, eave + Math.sin(a1) * -20 * -1);
      g.closePath();
      g.fill();
    }
    // The front of the cone (toward the viewer), panels again.
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI,
        a1 = ((i + 1) / 8) * Math.PI;
      g.fillStyle = i % 2 ? "#249086" : "#efe6cf";
      g.beginPath();
      g.moveTo(0, top);
      g.lineTo(Math.cos(a0) * 110, eave + Math.sin(a0) * 20);
      g.lineTo(Math.cos(a1) * 110, eave + Math.sin(a1) * 20);
      g.closePath();
      g.fill();
    }
    // Scallops round the eave.
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI;
      g.fillStyle = i % 2 ? "#249086" : "#efe6cf";
      g.beginPath();
      g.arc(Math.cos(a) * 106, eave + Math.sin(a) * 20 + 2, 7, 0, Math.PI);
      g.fill();
    }
    // A light from the top left, and the finial.
    const sh = g.createLinearGradient(-110, 0, 110, 0);
    sh.addColorStop(0, "rgba(255,255,255,.18)");
    sh.addColorStop(0.6, "rgba(0,0,0,0)");
    sh.addColorStop(1, "rgba(0,0,0,.18)");
    g.fillStyle = sh;
    g.beginPath();
    g.moveTo(0, top);
    g.lineTo(-110, eave);
    g.ellipse(0, eave, 110, 20, 0, Math.PI, 0, true);
    g.closePath();
    g.fill();
    g.fillStyle = "#e0a020";
    g.fillRect(-1.5, top - 12, 3, 12);
    g.fillStyle = "#ffd65b";
    g.beginPath();
    g.arc(0, top - 14, 5, 0, Math.PI * 2);
    g.fill();
  });
}
/** A picnic: a chequered blanket, a basket, and something on a plate. */
function picnic(v: number) {
  const C = [
    ["#ef4f61", "#fff6f0"],
    ["#4fb3ff", "#f4fbff"],
    ["#ffd65b", "#fffaf0"],
    ["#8fe36a", "#f6fff0"],
  ][v % 4];
  return sprite(`picnic:${v % 4}`, 110, 60, 55, 40, (g) => {
    g.save();
    g.scale(1, 0.5);
    g.rotate(((v % 3) - 1) * 0.12);
    g.fillStyle = "rgba(0,0,0,.18)";
    g.fillRect(-44, -28, 92, 64);
    g.fillStyle = C[1];
    g.fillRect(-46, -32, 92, 64);
    g.fillStyle = C[0];
    for (let i = 0; i < 6; i++) {
      g.globalAlpha = 0.75;
      g.fillRect(-46 + i * 16 + 4, -32, 8, 64);
      g.fillRect(-46, -32 + i * 12 + 3, 92, 6);
    }
    g.globalAlpha = 1;
    g.restore();
    // The basket, lid open.
    g.fillStyle = vgrad(g, -22, 0, "#d9a066", "#9a6a3a");
    g.beginPath();
    g.roundRect(-36, -20, 26, 18, 4);
    g.fill();
    g.strokeStyle = "#7a4e26";
    g.lineWidth = 1;
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.moveTo(-34, -16 + k * 4);
      g.lineTo(-12, -16 + k * 4);
      g.stroke();
    }
    g.strokeStyle = "#7a4e26";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(-23, -20, 9, Math.PI, 0);
    g.stroke();
    // A plate with a slice of cake, and a cup.
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.ellipse(14, -4, 11, 5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffd0de";
    g.beginPath();
    g.moveTo(8, -6);
    g.lineTo(20, -9);
    g.lineTo(18, -3);
    g.closePath();
    g.fill();
    g.fillStyle = "#ff6f9a";
    g.beginPath();
    g.arc(18, -9, 1.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f4f1ea";
    g.fillRect(30, -12, 7, 9);
    g.fillStyle = "#a0653a";
    g.fillRect(31, -11, 5, 2);
  });
}
/** The hot-air balloon: striped envelope, ropes and a wicker basket. */
function balloon() {
  return sprite("balloon", 120, 170, 60, 160, (g) => {
    const C = ["#ef4f61", "#ffd65b", "#4fb3ff", "#ffffff", "#8fe36a"];
    // Basket and ropes.
    g.strokeStyle = "#6a4a2c";
    g.lineWidth = 1.2;
    for (const x of [-12, 12]) {
      g.beginPath();
      g.moveTo(x * 2.6, -64);
      g.lineTo(x, -18);
      g.stroke();
    }
    g.fillStyle = vgrad(g, -20, 0, "#d9a066", "#8a5a30");
    g.beginPath();
    g.roundRect(-14, -20, 28, 20, 3);
    g.fill();
    g.fillStyle = "#6a4a2c";
    g.fillRect(-15, -21, 30, 3);
    // Envelope: gores in colour, round at the top, tapering down.
    const env = () => {
      g.beginPath();
      g.moveTo(-14, -60);
      g.bezierCurveTo(-58, -80, -60, -150, 0, -156);
      g.bezierCurveTo(60, -150, 58, -80, 14, -60);
      g.closePath();
    };
    g.save();
    env();
    g.clip();
    for (let i = -3; i <= 3; i++) {
      g.fillStyle = C[(i + 5) % C.length];
      g.beginPath();
      g.moveTo(i * 4, -60);
      g.bezierCurveTo(i * 16 - 8, -100, i * 20 - 10, -150, 0, -158);
      g.bezierCurveTo(i * 20 + 10, -150, i * 16 + 8, -100, i * 4 + 4, -60);
      g.closePath();
      g.fill();
    }
    const sh = g.createRadialGradient(-20, -125, 4, 0, -110, 70);
    sh.addColorStop(0, "rgba(255,255,255,.45)");
    sh.addColorStop(0.5, "rgba(255,255,255,0)");
    sh.addColorStop(1, "rgba(0,0,30,.28)");
    g.fillStyle = sh;
    g.fillRect(-60, -160, 120, 100);
    g.restore();
    g.fillStyle = "#7a4e26";
    g.fillRect(-14, -62, 28, 4);
  });
}
/** A diamond kite and its tail, dancing; its string down to a picnic. */
function drawKite(
  g: Ctx,
  k: (typeof KITES)[number],
  t: number,
  reduced: boolean,
) {
  const sway = reduced ? 0 : Math.sin(t * 0.9 + k.ph),
    x = k.x + sway * 14,
    y = k.y + (reduced ? 0 : Math.sin(t * 1.4 + k.ph) * 8),
    tilt = sway * 0.18;
  g.strokeStyle = "rgba(255,255,255,.75)";
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(k.at.x, k.at.y - 12);
  g.quadraticCurveTo((x + k.at.x) / 2 + 20, (y + k.at.y) / 2 + 24, x, y + 16);
  g.stroke();
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  // Tail: bows on a wavy line.
  g.strokeStyle = "rgba(255,255,255,.8)";
  g.beginPath();
  g.moveTo(0, 16);
  for (let i = 1; i <= 4; i++)
    g.lineTo(Math.sin(t * 4 + i + k.ph) * 5, 16 + i * 9);
  g.stroke();
  for (let i = 1; i <= 4; i++) {
    g.fillStyle = k.c[i % 2];
    const bx = Math.sin(t * 4 + i + k.ph) * 5,
      by = 16 + i * 9;
    g.beginPath();
    g.moveTo(bx - 4, by - 2);
    g.lineTo(bx + 4, by + 2);
    g.lineTo(bx + 4, by - 2);
    g.lineTo(bx - 4, by + 2);
    g.closePath();
    g.fill();
  }
  // The kite: four panels in two colours.
  const quad = (pts: number[][], c: string) => {
    g.fillStyle = c;
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.fill();
  };
  quad(
    [
      [0, -18],
      [12, -2],
      [0, 0],
    ],
    k.c[0],
  );
  quad(
    [
      [0, -18],
      [-12, -2],
      [0, 0],
    ],
    k.c[1],
  );
  quad(
    [
      [0, 16],
      [12, -2],
      [0, 0],
    ],
    k.c[1],
  );
  quad(
    [
      [0, 16],
      [-12, -2],
      [0, 0],
    ],
    k.c[0],
  );
  g.strokeStyle = "rgba(60,30,20,.5)";
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(0, -18);
  g.lineTo(0, 16);
  g.moveTo(-12, -2);
  g.lineTo(12, -2);
  g.stroke();
  g.restore();
}

/* ---------- every frame ---------- */
/** The park's kites and its balloon: moving, never over a walker. */
export function drawFieldLife(
  g: Ctx,
  t: number,
  reduced: boolean,
  vx0: number,
  vy1: number,
  vx1: number,
) {
  if (vy1 < H) return;
  for (const p of SURROUND)
    if (p.kind === "balloon" && p.x > vx0 - 80 && p.x < vx1 + 80) {
      const b = balloonAt(p, reduced ? 0 : t);
      blitSprite(g, balloon(), b.x, b.y, p.s);
    }
  for (const k of KITES)
    if (Math.max(k.x, k.at.x) > vx0 - 60 && Math.min(k.x, k.at.x) < vx1 + 60)
      drawKite(g, k, t, reduced);
}
/** The props drawn live, as depth-sorted drawables. */
export function liveDrawables(
  g: Ctx,
  time: number,
  vx0: number,
  vx1: number,
): Drawable[] {
  const out: Drawable[] = [];
  for (const p of LIVE) {
    const b = propBox(p);
    if (b.x1 < vx0 - 20 || b.x0 > vx1 + 20) continue;
    out.push(
      spot(p.x, p.y, 20, p.y - b.top, () => drawProp(g, p, time), {
        sw: (b.x1 - b.x0) / 2,
        name: `surround:${p.kind}`,
      }),
    );
  }
  return out;
}
