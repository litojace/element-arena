/**
 * Small things of chapter 2 that a panel or a figure carries, each a picture
 * of its own (painted by scripts/story-paint):
 *
 * - `shallows-bubble`: one of Tidelotl's bubbles, empty: Captain Barnacle
 *   drifts by in it (panel 1), a last one pops (panel 8);
 * - `shallows-teacup`: the captain's, tea in it;
 * - `shallows-order`: the royal order rolled up, its seal on it (panels 1
 *   and 3);
 * - `shallows-pearls`: a basket of Coral's pearls (panel 5), and
 *   `shallows-pearl`, one of them loose;
 * - `shallows-apron`: Coral's, with every pearl in it;
 * - `shallows-note`: what is pinned to Mossloth (panel 7a);
 * - `shallows-ring`: the ring of light an Echo leaves as it pops, lying on
 *   the ground (panel 9).
 */
import {
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  pen,
  rng,
  texture,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { bubbleFilm, bubbleShine, royalSeal } from "./royal-letter";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { SHALLOWS } from "./shallows-palette";

const BUBBLE = { w: 560, h: 560 } as const;
function bubble(c: Ctx) {
  const film = { x: BUBBLE.w / 2, y: BUBBLE.h / 2, rx: 268, ry: 268 };
  bubbleFilm(c, film);
  bubbleShine(c, film);
}

const CHINA: RGB = [250, 244, 230];
const TEA: RGB = [176, 104, 48];

/** Drawn twelve times its size in a flipper: its lines are as heavy for it. */
const CUP = { w: 270, h: 196 } as const;
function teacup(c: Ctx) {
  const x = 112,
    top = 44,
    foot = 170;
  // The handle, behind the bowl.
  c.beginPath();
  c.ellipse(208, 94, 38, 36, 0.2, 0, Math.PI * 2);
  c.lineWidth = pen(61);
  c.strokeStyle = "rgb(52,32,20)";
  c.stroke();
  c.lineWidth = pen(20);
  c.strokeStyle = css(tone(CHINA, -0.08));
  c.stroke();
  const bowl = () => {
    c.beginPath();
    c.moveTo(x - 98, top);
    c.bezierCurveTo(x - 92, 128, x - 58, foot, x - 38, foot);
    c.lineTo(x + 38, foot);
    c.bezierCurveTo(x + 58, foot, x + 92, 128, x + 98, top);
    c.closePath();
  };
  bowl();
  const side = c.createLinearGradient(x - 98, 0, x + 98, 0);
  side.addColorStop(0, css(tone(CHINA, 0.3)));
  side.addColorStop(0.55, css(CHINA));
  side.addColorStop(1, css(tone(CHINA, -0.34)));
  c.fillStyle = side;
  c.fill();
  c.save();
  bowl();
  c.clip();
  // One blue band, as harbor china has.
  c.beginPath();
  c.ellipse(x, 86, 100, 17, 0, 0, Math.PI);
  c.lineWidth = pen(15);
  c.strokeStyle = css(SHALLOWS.seaDeep, 0.85);
  c.stroke();
  c.restore();
  bowl();
  ink(c, 21, 1);
  // The rim, and the tea a little under it.
  c.beginPath();
  c.ellipse(x, top, 98, 22, 0, 0, Math.PI * 2);
  c.fillStyle = css(tone(CHINA, 0.2));
  c.fill();
  ink(c, 14, 1);
  c.beginPath();
  c.ellipse(x, top + 2, 84, 14, 0, 0, Math.PI * 2);
  c.fillStyle = css(TEA);
  c.fill();
  c.beginPath();
  c.ellipse(x - 26, top + 1, 26, 4, 0, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.sunGlow, 0.7);
  c.fill();
}

const PAPER: RGB = [250, 236, 200];
const ORDER = { w: 330, h: 150 } as const;
/** The order, rolled: paper wound on itself, a ribbon, the seal over it. */
function order(c: Ctx) {
  const x = ORDER.w / 2,
    y = 66,
    half = 146,
    r = 36;
  const roll = () => {
    c.beginPath();
    c.moveTo(x - half, y - r);
    c.lineTo(x + half, y - r);
    c.ellipse(x + half, y, 13, r, 0, -Math.PI / 2, Math.PI / 2);
    c.lineTo(x - half, y + r);
    c.ellipse(x - half, y, 13, r, 0, Math.PI / 2, -Math.PI / 2);
    c.closePath();
  };
  roll();
  const round = c.createLinearGradient(0, y - r, 0, y + r);
  round.addColorStop(0, css(tone(PAPER, 0.05)));
  round.addColorStop(0.3, css(tone(PAPER, 0.5)));
  round.addColorStop(1, css(tone(PAPER, -0.42)));
  c.fillStyle = round;
  c.fill();
  // Damp from the well, in patches.
  c.save();
  roll();
  c.clip();
  texture(c, 0, y - r, ORDER.w, r * 2, 1.5, (tx, ty) => [
    ...tone(PAPER, -0.6),
    255 * clamp01((fbm(tx / 38, ty / 24, 601, 3) - 0.56) * 2.2) * 0.5,
  ]);
  c.restore();
  // The loose edge along it.
  c.beginPath();
  c.moveTo(x - half, y + 13);
  c.quadraticCurveTo(x, y + 18, x + half + 9, y + 13);
  ink(c, 1.8, 0.5);
  roll();
  ink(c, 2.6, 0.88);
  // Its near end: the turns of the paper.
  c.beginPath();
  c.ellipse(x + half, y, 13, r, 0, 0, Math.PI * 2);
  c.fillStyle = css(tone(PAPER, -0.16));
  c.fill();
  ink(c, 2.4, 0.88);
  c.beginPath();
  c.ellipse(x + half, y, 7, r * 0.58, 0, 0, Math.PI * 2);
  ink(c, 1.7, 0.6);
  // The ribbon round its middle.
  c.beginPath();
  c.moveTo(x - 11, y - r);
  c.quadraticCurveTo(x - 4, y, x - 11, y + r);
  c.lineTo(x + 11, y + r);
  c.quadraticCurveTo(x + 18, y, x + 11, y - r);
  c.closePath();
  c.fillStyle = css(tone(SHALLOWS.seaDeep, -0.1));
  c.fill();
  ink(c, 2, 0.8);
  royalSeal(c, x + 2, y + 20);
}

/** A pearl's round, lit from the upper left; its path stays for the pen. */
function pearlBall(c: Ctx, x: number, y: number, r: number) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.34, 1, x, y, r);
  g.addColorStop(0, css(SHALLOWS.pearl));
  g.addColorStop(0.6, css(tone(SHALLOWS.pearl, -0.08)));
  g.addColorStop(1, "rgb(214,186,196)");
  c.fillStyle = g;
  c.fill();
}

const PEARLS = { w: 330, h: 230 } as const;
const REED: RGB = [198, 150, 88];
/** A low wicker basket, pearls heaped in it. */
function pearls(c: Ctx) {
  const x = PEARLS.w / 2,
    top = 104,
    foot = 210;
  const dice = rng(611);
  castShade(
    c,
    (s) => {
      s.beginPath();
      s.ellipse(x + 10, foot - 3, 126, 13, 0, 0, Math.PI * 2);
      s.fill();
    },
    6,
  );
  // The hollow of it, dark, then the heap.
  c.beginPath();
  c.ellipse(x, top, 142, 34, 0, 0, Math.PI * 2);
  c.fillStyle = css(tone(REED, -0.62));
  c.fill();
  ink(c, 2.6, 0.85);
  const heap: [number, number, number][] = [];
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 7 - row * 1.5; i++)
      heap.push([
        x + (i - (6 - row * 1.5) / 2) * 38 + (dice() - 0.5) * 8,
        top + 6 - row * 23 + (dice() - 0.5) * 5,
        19 + dice() * 3,
      ]);
  for (const [px, py, r] of heap.sort((a, b) => a[1] - b[1])) {
    pearlBall(c, px, py, r);
    ink(c, 1.8, 0.7);
  }
  const wall: [number, number][] = [];
  for (let k = 0; k <= 30; k++) {
    const a = Math.PI - (k / 30) * Math.PI;
    wall.push([x + Math.cos(a) * 142, top + Math.sin(a) * 34]);
  }
  for (let k = 0; k <= 30; k++) {
    const a = (k / 30) * Math.PI;
    wall.push([x + Math.cos(a) * 108, foot - 24 + Math.sin(a) * 22]);
  }
  trace(c, wall);
  c.fillStyle = css(REED);
  c.fill();
  trace(c, wall);
  // Over and under: each stake lifts the weave it crosses.
  grain(c, { x: 0, y: top, w: PEARLS.w, h: foot - top + 6 }, 1, (tx, ty) => {
    const u = (tx - x) / (142 - ((ty - top) / 100) * 34);
    const bow = Math.sqrt(Math.max(0, 1 - u * u)) * 30;
    const row = Math.floor((ty - bow) / 11),
      stake = Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) + 2) * 9);
    const v = (ty - bow) / 11 - row;
    const over = (row + stake) % 2 === 0 ? 0.12 : -0.16;
    const col = tone(
      REED,
      over -
        (Math.abs(v - 0.5) > 0.4 ? 0.3 : 0) -
        clamp01(u * 0.8) * 0.36 +
        (fbm(tx / 9, ty / 5, 612, 2) - 0.5) * 0.2,
    );
    return [...col, 255];
  });
  trace(c, wall);
  ink(c, 2.8, 0.88);
  // The rim, bound with cord.
  c.beginPath();
  c.ellipse(x, top, 142, 34, 0, 0, Math.PI);
  c.lineWidth = pen(17);
  c.strokeStyle = "rgba(52,32,20,.9)";
  c.stroke();
  c.lineWidth = pen(11);
  c.strokeStyle = css(tone(REED, 0.24));
  c.stroke();
}

const PEARL = { w: 96, h: 96 } as const;
/** One of Coral's pearls, loose on the sand, its shade under it. */
function pearl(c: Ctx) {
  const [x, y, r] = [46, 42, 34];
  castShade(
    c,
    (s) => {
      s.beginPath();
      s.ellipse(x + 8, y + r - 1, r * 0.95, 9, 0, 0, Math.PI * 2);
      s.fill();
    },
    5,
  );
  pearlBall(c, x, y, r);
  // The sky in it, and the sand's warm light from under.
  blob(c, x - 11, y - 13, 10, 8, [255, 255, 255], 0.95);
  blob(c, x + 9, y + 18, 17, 8, SHALLOWS.sunGlow, 0.4);
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  ink(c, 2.4, 0.8);
}

const APRON = { w: 320, h: 230 } as const;
/** Coral's apron, its hem gathered up into a pouch, every pearl in it. */
function apron(c: Ctx) {
  const x = APRON.w / 2,
    top = 92,
    foot = 206;
  const dice = rng(631);
  // Its strings, up round the neck.
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + side * 118, top - 4);
    c.quadraticCurveTo(x + side * 112, 44, x + side * 74, 10);
    c.lineCap = "round";
    c.lineWidth = pen(17);
    c.strokeStyle = "rgba(52,32,20,.9)";
    c.stroke();
    c.lineWidth = pen(10);
    c.strokeStyle = css(SHALLOWS.corals[0]);
    c.stroke();
  }
  // The hollow of it, dark, then the heap.
  c.beginPath();
  c.ellipse(x, top, 122, 26, 0, 0, Math.PI * 2);
  c.fillStyle = css(tone(SHALLOWS.paper, -0.6));
  c.fill();
  ink(c, 2.6, 0.85);
  const heap: [number, number, number][] = [];
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 6 - row * 1.6; i++)
      heap.push([
        x + (i - (5 - row * 1.6) / 2) * 38 + (dice() - 0.5) * 7,
        top + 3 - row * 23 + (dice() - 0.5) * 5,
        19 + dice() * 3,
      ]);
  for (const [px, py, r] of heap.sort((a, b) => a[1] - b[1])) {
    pearlBall(c, px, py, r);
    ink(c, 1.8, 0.7);
  }
  // The cloth, hanging full: folds run from the gathered top to its foot.
  const cloth = () => {
    c.beginPath();
    c.moveTo(x - 124, top - 4);
    c.quadraticCurveTo(x, top + 56, x + 124, top - 4);
    c.bezierCurveTo(x + 130, top + 70, x + 74, foot, x, foot);
    c.bezierCurveTo(x - 74, foot, x - 130, top + 70, x - 124, top - 4);
    c.closePath();
  };
  cloth();
  c.fillStyle = css(SHALLOWS.paper);
  c.fill();
  cloth();
  grain(
    c,
    { x: 0, y: top - 8, w: APRON.w, h: foot - top + 12 },
    1,
    (tx, ty) => {
      const u = (tx - x) / 124,
        down = clamp01((ty - top) / (foot - top));
      // Its hem's two stripes, sagging with the weight.
      const line = ty - top - 34 * (1 - u * u);
      const stripe = (line > 12 && line < 24) || (line > 30 && line < 36);
      const fold = Math.sin(u * 9 + Math.sin(down * 3) * u) * 0.07;
      const col = tone(
        stripe ? SHALLOWS.corals[0] : SHALLOWS.paper,
        0.16 -
          down * 0.3 -
          clamp01(u) * 0.22 +
          fold +
          (fbm(tx / 7, ty / 7, 632, 2) - 0.5) * 0.08,
      );
      return [...col, 255];
    },
  );
  cloth();
  ink(c, 3, 0.88);
}

const NOTE = { w: 210, h: 230 } as const;
/**
 * A note somebody pinned on with a thorn, in a hand so slow its lines sag
 * (Terradon's; the bottle's letter is too): scrawl, no word to read.
 */
function note(c: Ctx) {
  const sheet: [number, number][] = [
    [22, 30],
    [104, 22],
    [186, 34],
    [190, 120],
    [184, 190],
    [160, 208],
    [92, 204],
    [20, 210],
    [16, 118],
  ];
  castShade(
    c,
    (s) => {
      trace(
        s,
        sheet.map(([x, y]) => [x + 5, y + 7]),
      );
      s.fill();
    },
    6,
  );
  trace(c, sheet);
  c.fillStyle = css(SHALLOWS.paper);
  c.fill();
  trace(c, sheet);
  grain(c, { x: 0, y: 0, w: NOTE.w, h: NOTE.h }, 1, (x, y) => [
    ...tone(
      SHALLOWS.paper,
      0.16 - (y / NOTE.h) * 0.26 + (fbm(x / 6, y / 22, 621, 3) - 0.5) * 0.14,
    ),
    255,
  ]);
  // Four lines, each sleepier than the last.
  const dice = rng(623);
  [70, 100, 130, 160].forEach((y, row) => {
    const to = [168, 152, 162, 98][row];
    c.beginPath();
    c.moveTo(38, y);
    for (let x = 38; x < to; x += 8) {
      const sag = ((x - 38) / 130) ** 2 * (3 + row * 3);
      const loop = (dice() > 0.22 ? 1 : 0.1) * (6 + dice() * 5);
      c.quadraticCurveTo(x + 3, y + sag - loop, x + 8, y + sag);
    }
    ink(c, 4.4, 0.78);
  });
  // The corner that curls, and the page's own edge.
  c.beginPath();
  c.moveTo(184, 190);
  c.quadraticCurveTo(160, 184, 160, 208);
  c.closePath();
  c.fillStyle = css(tone(SHALLOWS.paper, -0.22));
  c.fill();
  ink(c, 2.4, 0.7);
  trace(c, sheet);
  ink(c, 3.4, 0.85);
  // The thorn through the top.
  blob(c, 108, 45, 11, 6, [60, 34, 18], 0.4);
  c.beginPath();
  c.moveTo(96, 12);
  c.quadraticCurveTo(112, 14, 118, 26);
  c.quadraticCurveTo(114, 38, 102, 46);
  c.quadraticCurveTo(104, 30, 96, 12);
  c.closePath();
  c.fillStyle = css(tone(SHALLOWS.woodShade, -0.1));
  c.fill();
  ink(c, 3, 0.9);
}

const RING = { w: 900, h: 240 } as const;
/** Light lying on the ground in a ring, soft inside and out. */
function ring(c: Ctx) {
  const x = RING.w / 2,
    y = RING.h / 2;
  texture(c, 0, 0, RING.w, RING.h, 1.5, (tx, ty) => {
    const d = Math.hypot((tx - x) / (RING.w / 2), (ty - y) / (RING.h / 2));
    const band = Math.exp(-(((d - 0.8) / 0.06) ** 2)),
      glow = Math.exp(-(((d - 0.78) / 0.13) ** 2)) * 0.45;
    return [...SHALLOWS.foam, 255 * clamp01(band * 0.85 + glow)] as [
      number,
      number,
      number,
      number,
    ];
  });
  blob(c, x, y, RING.w * 0.3, RING.h * 0.3, SHALLOWS.shoal, 0.12);
}

export const SHALLOWS_THINGS_SET = {
  id: "shallows-things",
  pictures: {
    "shallows-bubble": { ...BUBBLE, scale: DEN_SCALE, paint: bubble },
    "shallows-teacup": { ...CUP, scale: 1, paint: teacup },
    "shallows-order": { ...ORDER, scale: 1, paint: order },
    "shallows-pearls": { ...PEARLS, scale: DEN_SCALE, paint: pearls },
    "shallows-pearl": { ...PEARL, scale: DEN_SCALE, paint: pearl },
    "shallows-apron": { ...APRON, scale: DEN_SCALE, paint: apron },
    "shallows-note": { ...NOTE, scale: DEN_SCALE, paint: note },
    "shallows-ring": { ...RING, scale: DEN_SCALE, paint: ring },
  },
} satisfies ScenerySet;
