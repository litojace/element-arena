/** Shots 52 and 54: under the ice, looking up. Nobody can be told but by their
 *  outline, so they are painted in the picture's own pixels. */
import { fbm, rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { ease } from "../../../engine/time";
import type { Pen } from "../cast/ink-under-ice";
import { drawArmsRound, drawPinkEye } from "../cast/ink-from-below";
import type { PaintedShot } from "./shot";

/** The clear window in the ice, seen from the deep. */
const WINDOW = { x: 540, y: 620, r: 385 } as const;
/** At the end of Pyranda's tail. */
const FLAME = { x: 236, y: 726 } as const;
const DARK = "#160d18";

function drawDeep(c: Pen, light: { x: number; y: number; r: number }) {
  c.fillStyle = "#050a1c";
  c.fillRect(0, 0, FRAME.width, FRAME.height);
  const { x, y, r } = light,
    g = c.createRadialGradient(x, y, r * 0.7, x, y, r * 3);
  g.addColorStop(0, "rgba(120,58,40,.75)");
  g.addColorStop(0.3, "rgba(46,34,66,.7)");
  g.addColorStop(1, "rgba(6,12,34,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, FRAME.width, FRAME.height);
  // The white ice round it lets a little of the night through.
  const next = rng(31);
  for (let i = 0; i < 90; i++) {
    c.fillStyle = `rgba(170,200,240,${0.05 + next() * 0.16})`;
    c.beginPath();
    c.arc(next() * FRAME.width, next() * FRAME.height, 1 + next() * 3, 0, 7);
    c.fill();
  }
}
const rim = () => {
  const path = new Path2D();
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 2,
      far =
        WINDOW.r *
        (1 +
          (fbm(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5, 9, 3) - 0.5) * 0.12);
    path.lineTo(WINDOW.x + Math.cos(a) * far, WINDOW.y + Math.sin(a) * far);
  }
  path.closePath();
  return path;
};
function drawPane(c: Pen, t: number) {
  const pane = rim(),
    { x, y, r } = WINDOW,
    flame = FLAME;
  const g = c.createRadialGradient(flame.x, flame.y, 10, x, y, r * 1.25);
  g.addColorStop(0, "#ffb45c");
  g.addColorStop(0.35, "#ee7d3c");
  g.addColorStop(1, "#8a3428");
  c.fillStyle = g;
  c.fill(pane);
  c.save();
  c.clip(pane);
  // Light runs over the underside of the ice in soft folds.
  c.lineWidth = 7;
  c.filter = "blur(3px)";
  for (let k = 0; k < 9; k++) {
    c.strokeStyle = `rgba(255,214,150,${0.1 + 0.03 * (k % 3)})`;
    c.beginPath();
    for (let i = 0; i <= 40; i++)
      c.lineTo(
        x - r + (i / 40) * r * 2,
        y -
          r +
          (k + 0.6) * ((r * 2) / 9) +
          (fbm(i / 6 + t * 0.25, k * 3 + t * 0.1, 4, 3) - 0.5) * 90,
      );
    c.stroke();
  }
  c.restore();
  c.save();
  c.lineWidth = 10;
  c.strokeStyle = "rgba(255,196,140,.55)";
  c.filter = "blur(2px)";
  c.stroke(pane);
  c.restore();
  return pane;
}
/** What stands on the window as a dark shape, in pixels about the window's
 *  middle: what overhangs, and, darker, what touches the ice. By the block-out's
 *  picture from below (renders/block-out/ep4-spin-feet-pull-window.jpg). */
interface Sleeper {
  over: readonly string[];
  touches: readonly string[];
  /** How far the wind has taken it, and turned it about `about`. */
  drifts?: (t: number) => { x: number; y: number; turn: number };
  about?: { x: number; y: number };
}
const oval = (x: number, y: number, rx: number, ry = rx) =>
  `M${x - rx} ${y}A${rx} ${ry} 0 1 1 ${x + rx} ${y}A${rx} ${ry} 0 1 1 ${x - rx} ${y}Z`;
const SLEEPERS: readonly Sleeper[] = [
  {
    // Voltkit on the box's far side: two large round ears, its tail in a bow.
    over: [
      oval(-112, 142, 98, 92),
      oval(-196, 88, 42),
      oval(-24, 212, 44),
      "M-176 196C-232 226 -250 268 -214 292C-176 312 -140 290 -146 262C-172 274 -196 262 -186 244C-178 230 -160 222 -146 212Z",
    ],
    touches: [oval(-150, 184, 24, 30), oval(-96, 206, 30, 24)],
  },
  {
    // Glacelle in the air, over a free stretch: ears, two fins, a fish's tail.
    over: [
      oval(150, 172, 68, 64),
      "M96 136L74 62L142 112Z",
      "M160 110L200 48L208 142Z",
      "M112 214C70 220 52 250 74 270C104 276 126 254 132 226Z",
      "M196 212C236 226 250 258 226 272C196 274 176 252 170 228Z",
      "M136 226L164 226L160 268L188 304L150 292L114 306L140 268Z",
    ],
    touches: [],
    about: { x: 150, y: 190 },
    drifts: (t) => {
      const k = ease(t, 0.1, 3);
      return { x: 72 * k, y: 6 * k, turn: 0.42 * k };
    },
  },
  {
    // Pyranda at the box's left end: pointed ears, a thick ringed tail.
    over: [
      oval(-190, -64, 96, 100),
      "M-262 -118L-268 -214L-190 -158Z",
      "M-186 -160L-128 -222L-112 -122Z",
      "M-250 -8C-306 -34 -346 -8 -342 44C-338 92 -300 108 -272 84C-250 64 -232 36 -224 14Z",
    ],
    touches: [oval(-212, -98, 26, 32), oval(-206, -22, 26, 32)],
  },
  {
    // Mossloth sunk forward along the box's right end: moss, small ears, claws.
    over: [
      oval(258, -112, 92, 98),
      oval(238, -218, 21),
      oval(226, -4, 21),
      "M196 -214C222 -222 236 -196 230 -176C250 -160 246 -130 234 -116C250 -96 244 -66 226 -54C230 -30 208 -14 190 -24C168 -22 156 -44 164 -60C146 -76 148 -104 160 -116C146 -136 152 -164 170 -174C166 -196 178 -212 196 -214Z",
      "M176 -196L142 -232L190 -226L204 -262L212 -204Z",
    ],
    touches: [oval(296, -152, 32, 26), oval(306, -66, 32, 26)],
  },
];
/** The box's foot, its planks running across, the two ropes round it. */
const BOX_FOOT = { x: -102, y: -166, w: 260, h: 236 } as const;
function drawSleepers(c: Pen, pane: Path2D, t: number) {
  const sheet = newCanvas(FRAME.width, FRAME.height),
    on = sheet.c,
    { x, y, w, h } = BOX_FOOT;
  on.clip(pane);
  on.translate(WINDOW.x, WINDOW.y);
  on.lineJoin = "round";
  /** All of one's parts as one shape, a thread of light round it. */
  const shape = (parts: readonly Path2D[]) => {
    on.strokeStyle = "rgba(255,158,84,.8)";
    on.lineWidth = 7;
    for (const part of parts) on.stroke(part);
    on.fillStyle = DARK;
    for (const part of parts) on.fill(part);
  };
  for (const { over, touches, drifts, about } of SLEEPERS) {
    on.save();
    if (drifts && about) {
      const gone = drifts(t);
      on.translate(about.x + gone.x, about.y + gone.y);
      on.rotate(gone.turn);
      on.translate(-about.x, -about.y);
    }
    shape(over.map((it) => new Path2D(it)));
    on.fillStyle = "#050208";
    for (const it of touches) on.fill(new Path2D(it));
    on.restore();
  }
  const foot = new Path2D();
  foot.rect(x, y, w, h);
  shape([foot]);
  on.fillStyle = "rgba(190,92,52,.4)";
  for (const k of [0.25, 0.5, 0.75]) on.fillRect(x, y + h * k, w, 4);
  for (const k of [0.07, 0.88]) on.fillRect(x + w * k, y, 11, h);
  c.save();
  c.filter = "blur(1.6px)";
  c.drawImage(sheet.canvas, 0, 0);
  c.restore();
}
/** Low and red. */
function drawLowFlame(c: Pen, { x, y }: { x: number; y: number }, t: number) {
  const r = 78 * (1 + 0.1 * Math.sin(t * 7.3) + 0.06 * Math.sin(t * 12.1)),
    g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, "rgba(255,240,190,.95)");
  g.addColorStop(0.25, "rgba(255,120,60,.8)");
  g.addColorStop(1, "rgba(255,70,40,0)");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
/** The window from the deep: how far the arms have come, how far its eye is
 *  open, 0 to 1. */
export function paintWindow(
  c: Pen,
  {
    t = 0,
    arms = 1,
    eye = 1,
  }: { t?: number; arms?: number; eye?: number } = {},
) {
  drawDeep(c, WINDOW);
  drawSleepers(c, drawPane(c, t), t);
  drawLowFlame(c, FLAME, t);
  drawArmsRound(c, arms);
  if (eye > 0.02)
    drawPinkEye(c, { x: 540, y: 1150, r: 74 }, { open: eye, x: 0, y: -1 });
}
/** Its eye alone, very near, `open` wide; the window mirrored in it. */
export function paintItsEye(c: Pen, open = 1.45) {
  drawDeep(c, { x: 540, y: -120, r: 420 });
  const skin = c.createRadialGradient(540, 700, 200, 540, 900, 1000);
  skin.addColorStop(0, "#2c2560");
  skin.addColorStop(0.6, "#171338");
  skin.addColorStop(1, "rgba(10,10,32,0)");
  c.save();
  c.filter = "blur(60px)";
  c.fillStyle = skin;
  c.beginPath();
  c.ellipse(540, 1010, 800, 760, 0, 0, 7);
  c.fill();
  c.restore();
  drawPinkEye(c, { x: 540, y: 740, r: 330 }, { open, x: 0, y: -0.5 });
  c.save();
  c.filter = "blur(2px)";
  c.fillStyle = "rgba(255,150,80,.9)";
  c.beginPath();
  c.ellipse(610, 640, 30, 22, -0.2, 0, 7);
  c.fill();
  c.restore();
}

export const FROM_BELOW: readonly PaintedShot[] = [
  { shot: 52, paints: ({ c }) => paintWindow(c) },
  // It has seen the chalk too.
  { shot: 54, paints: ({ c }) => paintItsEye(c) },
];
