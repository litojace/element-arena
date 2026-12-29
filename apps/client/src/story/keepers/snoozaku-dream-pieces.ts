/**
 * The painted pieces of Snoozaku's own dream (snoozaku-dream-art.ts places
 * them), drawn once into the Cloud Deck's atlas in a story raid
 * (raid-somnara-art.ts, deckAtlas), and Astrabun's mortar, which the escort
 * of main quest 7 shares.
 *
 * Pure Canvas 2D as the deck's own (raid-cloud-deck-pieces.ts): each drawer
 * takes (ctx, k), scaled to world units around the piece's centre.
 */
import type { Ctx, MapPiece } from "../../raid-map-atlas";
import { ITS_DREAM } from "../../../../../packages/shared/src/story/its-dream";

const TAU = Math.PI * 2;
const INK = "#2a1a34";

function glow(ctx: Ctx, r: number, stops: [number, string][]) {
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
}
const oval = (
  ctx: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  from = 0,
  to = TAU,
) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, from, to);
};

// ---------------------------------------------------------------- the night
/** The veil's size as painted; it is stretched over the court (16:9). */
const VEIL = { w: 320, h: 180 };
/** Low clouds the marble turns to: where each bank lies and how wide (in the veil's units). */
const BANKS: readonly [number, number, number][] = [
  [-128, -66, 46],
  [-64, -78, 38],
  [70, -80, 42],
  [132, -58, 44],
  [-146, 8, 34],
  [148, 14, 36],
  [-122, 70, 48],
  [-44, 82, 40],
  [40, 84, 44],
  [124, 72, 46],
];
/** The deck by night: the marble goes deep and blue, its edges turn to cloud. */
function nightVeil(ctx: Ctx) {
  const { w, h } = VEIL;
  ctx.fillStyle = "rgba(20,16,58,0.62)";
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.save();
  ctx.scale(1, h / w);
  const g = ctx.createRadialGradient(0, 0, 60, 0, 0, w * 0.6);
  g.addColorStop(0, "rgba(10,8,40,0)");
  g.addColorStop(1, "rgba(10,8,40,0.5)");
  ctx.fillStyle = g;
  ctx.fillRect(-w / 2, -w / 2, w, w);
  ctx.restore();
  for (const [x, y, r] of BANKS)
    for (const [dx, dy, s] of [
      [0, 0, 1],
      [-0.55, 0.16, 0.7],
      [0.58, 0.14, 0.66],
    ]) {
      ctx.save();
      ctx.translate(x + dx * r, y + dy * r);
      ctx.scale(1, 0.5);
      glow(ctx, r * s, [
        [0, "rgba(150,138,214,0.34)"],
        [0.55, "rgba(128,116,198,0.2)"],
        [1, "rgba(110,98,180,0)"],
      ]);
      ctx.restore();
    }
}
/** A star on the dark deck, where a gold seam was. */
function seamStar(ctx: Ctx) {
  glow(ctx, 10, [
    [0, "rgba(255,240,200,0.75)"],
    [0.3, "rgba(236,214,255,0.28)"],
    [1, "rgba(210,190,255,0)"],
  ]);
  ctx.fillStyle = "#fff8e4";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 - Math.PI / 2,
      r = i % 2 ? 1.5 : 6.5;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.fill();
}

// ---------------------------------------------------------------- the moon
/** The moon that times the dream, lying on the deck as its light does. */
export const MOON_RADIUS = 178;
function moon(ctx: Ctx) {
  const R = MOON_RADIUS;
  glow(ctx, R + 26, [
    [0, "rgba(226,220,255,0.2)"],
    [R / (R + 26), "rgba(226,220,255,0.34)"],
    [1, "rgba(226,220,255,0)"],
  ]);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.clip();
  const g = ctx.createRadialGradient(-50, -60, 10, 0, 0, R * 1.15);
  g.addColorStop(0, "rgba(255,250,232,0.8)");
  g.addColorStop(0.7, "rgba(224,216,250,0.66)");
  g.addColorStop(1, "rgba(182,170,232,0.66)");
  ctx.fillStyle = g;
  ctx.fillRect(-R, -R, R * 2, R * 2);
  // Its seas.
  ctx.fillStyle = "rgba(150,138,206,0.2)";
  for (const [x, y, rx, ry] of [
    [-88, -74, 40, 26],
    [82, -96, 28, 20],
    [112, 26, 32, 40],
    [-112, 44, 26, 32],
    [44, 128, 42, 20],
    [-46, 116, 20, 14],
  ]) {
    oval(ctx, x, y, rx, ry);
    ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- the mortar
/** The mortar's rim, seen from the court's camera. */
const RIM = { rx: ITS_DREAM.mortar.radius - 4, ry: 38 };
/** How far below its rim the mortar stands on the floor. */
export const MORTAR_DEEP = 46;
const FOOT = RIM.rx * 0.74;
/** The tub's side, narrowing from its rim to its foot. */
function tubSide(ctx: Ctx) {
  const { rx, ry } = RIM;
  ctx.beginPath();
  ctx.moveTo(-rx, 0);
  ctx.bezierCurveTo(-rx, 24, -FOOT - 2, 24, -FOOT, MORTAR_DEEP);
  ctx.ellipse(0, MORTAR_DEEP, FOOT, ry * 0.62, 0, Math.PI, 0, true);
  ctx.bezierCurveTo(FOOT + 2, 24, rx, 24, rx, 0);
  ctx.closePath();
}
/** Astrabun's mortar, its rim at the piece's centre: a cedar tub on a round foot, roped. */
function mortarTub(ctx: Ctx) {
  const { rx, ry } = RIM;
  ctx.lineJoin = "round";
  // Its shadow on the floor.
  ctx.fillStyle = "rgba(8,6,28,0.34)";
  oval(ctx, 5, MORTAR_DEEP + 6, FOOT + 14, ry * 0.72);
  ctx.fill();
  tubSide(ctx);
  const wood = ctx.createLinearGradient(-rx, 0, rx, 0);
  wood.addColorStop(0, "#e2ad74");
  wood.addColorStop(0.45, "#c98d55");
  wood.addColorStop(1, "#8a5736");
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Its grain, and the rope round its waist.
  ctx.strokeStyle = "rgba(96,54,34,0.4)";
  ctx.lineWidth = 1.4;
  for (const x of [-46, -31, -14, 5, 22, 38, 50]) {
    ctx.beginPath();
    ctx.moveTo(x, ry * 0.6);
    ctx.quadraticCurveTo(x * 0.86, 48, x * 0.78, MORTAR_DEEP + 30);
    ctx.stroke();
  }
  for (const [color, width] of [
    [INK, 11],
    ["#f0dcb0", 7.6],
  ] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    oval(ctx, 0, 20, rx * 0.93, ry * 0.86, 0.02, Math.PI - 0.02);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(140,104,62,0.8)";
  ctx.lineWidth = 1.3;
  for (let i = 1; i < 16; i++) {
    const a = (i * Math.PI) / 16;
    const x = Math.cos(a) * rx * 0.93,
      y = 20 + Math.sin(a) * ry * 0.86;
    ctx.beginPath();
    ctx.moveTo(x - 2.4, y - 3.2);
    ctx.lineTo(x + 2.4, y + 3.2);
    ctx.stroke();
  }
  ctx.restore();
  // (Traced again: the grain and the rope left the context their own path.)
  tubSide(ctx);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // The rim and the hollow.
  oval(ctx, 0, 0, rx, ry);
  ctx.fillStyle = "#f0c48c";
  ctx.fill();
  ctx.stroke();
  oval(ctx, 0, 2, rx - 9, ry - 7);
  const hollow = ctx.createLinearGradient(0, -ry, 0, ry);
  hollow.addColorStop(0, "#5d3626");
  hollow.addColorStop(1, "#a36a42");
  ctx.fillStyle = hollow;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.stroke();
}
/** The round of mochi, its foot at the piece's centre: soft, floured, a little squat. */
function mochiRound(ctx: Ctx) {
  ctx.fillStyle = "rgba(60,30,24,0.4)";
  oval(ctx, 2, 2, 42, 17);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-41, -6);
  ctx.bezierCurveTo(-41, -31, -22, -38, 0, -38);
  ctx.bezierCurveTo(22, -38, 41, -31, 41, -6);
  ctx.bezierCurveTo(41, 10, 20, 15, 0, 15);
  ctx.bezierCurveTo(-20, 15, -41, 10, -41, -6);
  ctx.closePath();
  const g = ctx.createRadialGradient(-13, -23, 2, 0, -10, 46);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.55, "#fdf3e6");
  g.addColorStop(1, "#e4cdc4");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // Light on its shoulder, and flour.
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.save();
  ctx.translate(-17, -26);
  ctx.rotate(-0.45);
  oval(ctx, 0, 0, 9, 4.2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "rgba(206,176,168,0.75)";
  for (const [x, y] of [
    [12, -24],
    [24, -10],
    [-4, 2],
    [-24, -4],
    [9, -6],
  ]) {
    oval(ctx, x, y, 1.6, 1.2);
    ctx.fill();
  }
}
/** The mortar and its mochi: the dream's last step, and main quest 7's escort (bodies/mortar-body.ts). */
export const MORTAR_PIECES: readonly MapPiece[] = [
  { name: "dreamMortar", w: 134, h: 160, draw: mortarTub },
  { name: "dreamMochi", w: 96, h: 90, draw: mochiRound },
];
/** How long the mochi gives under a foot or a knock (s). */
export const MOCHI_GIVES = 0.7;
/** Its size (× each way) this long after: squashed, then springing back to rest. */
export function mochiGive(since: number) {
  const u = Math.max(0, since / MOCHI_GIVES);
  const give = u >= 1 ? 0 : Math.sin(u * TAU * 1.25) * (1 - u) * 0.42;
  return { sx: 1 + give * 0.5, sy: 1 - give };
}
/** The mochi among the Dreamer's runes: filled, where Circle is a ring. */
function mochiCoin(ctx: Ctx) {
  ctx.save();
  ctx.translate(0, 4);
  ctx.scale(0.27, 0.27);
  ctx.beginPath();
  ctx.lineWidth = 6;
  mochiRound(ctx);
  ctx.restore();
}

// ---------------------------------------------------------------- the pips
/** One of the three who step a rune: lit once they have stood on it. */
const stoodPip = (lit: boolean) => (ctx: Ctx) => {
  ctx.beginPath();
  ctx.arc(0, 0, 7.4, 0, TAU);
  ctx.fillStyle = lit ? "#99efdd" : "#2b2752";
  ctx.fill();
  ctx.strokeStyle = lit ? "#0f2f2c" : "rgba(214,204,255,0.8)";
  ctx.lineWidth = 2;
  ctx.stroke();
};

/** Every piece of the dream, for the deck's atlas. */
export const itsDreamPieces = (): MapPiece[] => [
  { name: "dreamNight", ...VEIL, draw: nightVeil },
  { name: "dreamStar", w: 22, h: 22, draw: seamStar },
  {
    name: "dreamMoon",
    w: MOON_RADIUS * 2 + 56,
    h: MOON_RADIUS * 2 + 56,
    draw: moon,
    res: 0.6,
  },
  ...MORTAR_PIECES,
  { name: "coinT-mochi", w: 30, h: 30, draw: mochiCoin },
  { name: "stoodOn", w: 20, h: 20, draw: stoodPip(true) },
  { name: "stoodOff", w: 20, h: 20, draw: stoodPip(false) },
];
