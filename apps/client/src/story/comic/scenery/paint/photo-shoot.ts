/**
 * The photo shoot under the Promenade's roof (chapter 5, the page plan's
 * `ch5.photo` and `ch5.picture`): things of their own, so they stand, or
 * are held, wherever a page needs them.
 *
 * - `photo-camera`: a bellows camera on its tripod, looking right, with a
 *   flash bowl over it; `photo-flash`: what the bulb gives off;
 * - `photo-print`: the photo, all white; `photo-pen`: Gilt's fountain pen;
 * - `photo-roll`: a fresh roll of film.
 */
import {
  blob,
  castShade,
  css,
  fbm,
  grain,
  hex,
  ink,
  mix,
  pen,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import {
  CAMERA,
  FILM_ROLL,
  FLASH_GLOW,
  PEN,
  PRINT,
} from "../photo-shoot-places";
import { brass } from "./brass";
import { PROM } from "./promenade-palette";
import { TAU, glint } from "./promenade-props";
import type { ScenePicture, ScenerySet } from "./scene-picture";

const LEATHER: RGB = hex("#7a3345");
const CLOTH: RGB = hex("#4a3a63");
type Spot = readonly [number, number];

/** Wood along `from`–`to`, `half` wide each side: a leg, a rail. */
function plank(c: Ctx, from: Spot, to: Spot, half: number, k: number) {
  const [ax, ay] = from,
    [bx, by] = to;
  const long = Math.hypot(bx - ax, by - ay);
  const nx = (-(by - ay) / long) * half,
    ny = ((bx - ax) / long) * half;
  trace(c, [
    [ax + nx, ay + ny],
    [bx + nx, by + ny],
    [bx - nx, by - ny],
    [ax - nx, ay - ny],
  ]);
  grain(
    c,
    {
      x: Math.min(ax, bx) - half,
      y: Math.min(ay, by) - half,
      w: Math.abs(bx - ax) + half * 2,
      h: Math.abs(by - ay) + half * 2,
    },
    1,
    (x, y) => {
      const along = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / long;
      const off = ((x - ax) * nx + (y - ay) * ny) / (half * half);
      const vein = (fbm(along / 26, off * 2.4, 17, 3) - 0.5) * 0.3;
      return tone(PROM.wood, k + vein + off * 0.12);
    },
  );
  trace(c, [
    [ax + nx, ay + ny],
    [bx + nx, by + ny],
    [bx - nx, by - ny],
    [ax - nx, ay - ny],
  ]);
  ink(c, 2.4);
}

/** A brass fitting: a box lit from the right, where the Glare is. */
function fitting(c: Ctx, x: number, y: number, w: number, h: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, Math.min(4, w / 3, h / 3));
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, css(brass(-0.5)));
  g.addColorStop(0.55, css(brass(0.35)));
  g.addColorStop(1, css(brass(0.95)));
  c.fillStyle = g;
  c.fill();
  ink(c, 2);
}

function tripod(c: Ctx) {
  castShade(
    c,
    (s) => {
      s.beginPath();
      s.ellipse(132, 424, 116, 10, 0, 0, TAU);
      s.fill();
    },
    5,
  );
  plank(c, [150, 232], [146, 408], 6, -0.36);
  plank(c, [138, 228], [52, 424], 7, -0.1);
  plank(c, [164, 228], [246, 424], 7, 0.16);
  // Brass collars halfway down each leg, brass feet.
  for (const [x, y] of [
    [95, 322],
    [205, 322],
  ] as const)
    fitting(c, x - 11, y - 6, 22, 13);
  for (const [x, y] of [
    [50, 424],
    [146, 408],
    [248, 424],
  ] as const) {
    c.beginPath();
    c.ellipse(x, y, 8, 5.5, 0, 0, TAU);
    c.fillStyle = css(brass(0.2));
    c.fill();
    ink(c, 1.9);
  }
  fitting(c, 112, 212, 80, 18);
}

/** The folding bellows between the back and the lens board. */
function bellows(c: Ctx) {
  const folds = 7;
  for (let i = 0; i < folds; i++) {
    const x0 = 128 + (i / folds) * 66,
      x1 = 128 + ((i + 1) / folds) * 66,
      half = (t: number) => 46 - t * 14;
    const a = half(i / folds),
      b = half((i + 1) / folds),
      mid = (x0 + x1) / 2;
    for (const [from, to, h0, h1, k] of [
      [x0, mid, a, a + 5, 0.16],
      [mid, x1, a + 5, b, -0.42],
    ] as const) {
      trace(c, [
        [from, 164 - h0],
        [to, 164 - h1],
        [to, 164 + h1],
        [from, 164 + h0],
      ]);
      const g = c.createLinearGradient(0, 112, 0, 216);
      g.addColorStop(0, css(tone(LEATHER, k + 0.22)));
      g.addColorStop(1, css(tone(LEATHER, k - 0.34)));
      c.fillStyle = g;
      c.fill();
      ink(c, 1.4, 0.7);
    }
  }
}

/** The wooden back, its ground glass under a velvet cloth thrown over it. */
function cameraBack(c: Ctx) {
  plank(c, [106, 106], [106, 220], 23, 0.05);
  fitting(c, 83, 106, 46, 9);
  fitting(c, 83, 211, 46, 9);
  const cloth = () => {
    c.beginPath();
    c.moveTo(74, 98);
    c.quadraticCurveTo(98, 86, 122, 97);
    c.quadraticCurveTo(116, 122, 104, 130);
    c.quadraticCurveTo(100, 176, 92, 246);
    c.quadraticCurveTo(80, 236, 70, 250);
    c.quadraticCurveTo(58, 238, 46, 247);
    c.quadraticCurveTo(58, 160, 74, 98);
    c.closePath();
  };
  cloth();
  grain(c, { x: 40, y: 84, w: 90, h: 170 }, 1, (x, y) => {
    // Folds falling from the top edge, lit on their right.
    const fold = Math.sin((x - (y - 98) * -0.19) / 5.2) * 0.2;
    const pile = (fbm(x / 5, y / 9, 41, 3) - 0.5) * 0.2;
    return tone(CLOTH, 0.08 + fold + pile - (y - 98) / 620);
  });
  cloth();
  ink(c, 2.2);
}

/** The lens board, the barrel, and the glass at its end. */
function cameraLens(c: Ctx) {
  plank(c, [200, 120], [200, 208], 8, 0.24);
  fitting(c, 208, 142, 24, 44);
  fitting(c, 230, 136, 22, 56);
  c.beginPath();
  c.ellipse(252, 164, 9, 28, 0, 0, TAU);
  const g = c.createRadialGradient(255, 152, 2, 252, 164, 28);
  g.addColorStop(0, css(PROM.white));
  g.addColorStop(0.45, css(mix(PROM.glass, PROM.prism[4], 0.4)));
  g.addColorStop(1, css(PROM.glassDeep));
  c.fillStyle = g;
  c.fill();
  ink(c, 2);
  // The rail it all slides on.
  fitting(c, 84, 206, 150, 9);
}

/** The flash: a brass bowl on a post, a bulb in it. */
function flashBowl(c: Ctx) {
  const { x, y } = CAMERA.bulb;
  fitting(c, 157, y + 6, 8, 56);
  c.save();
  c.translate(x - 16, y);
  // The bowl from its side: its back to the left, its mouth to the right.
  c.beginPath();
  c.moveTo(16, -50);
  c.quadraticCurveTo(-26, -40, -26, 0);
  c.quadraticCurveTo(-26, 40, 16, 50);
  c.closePath();
  const g = c.createLinearGradient(-24, -40, 14, 44);
  g.addColorStop(0, css(brass(0.95)));
  g.addColorStop(0.45, css(brass(0.1)));
  g.addColorStop(1, css(brass(-0.75)));
  c.fillStyle = g;
  c.fill();
  ink(c, 2.4);
  for (const q of [-0.6, -0.2, 0.2, 0.6]) {
    c.beginPath();
    c.moveTo(-25 + Math.abs(q) * 9, q * 34);
    c.lineTo(15, q * 50);
    ink(c, 1, 0.4);
  }
  c.beginPath();
  c.ellipse(16, 0, 15, 50, 0, 0, TAU);
  const inside = c.createRadialGradient(18, 0, 4, 16, 0, 50);
  inside.addColorStop(0, css(PROM.white));
  inside.addColorStop(0.5, css(PROM.goldLit));
  inside.addColorStop(1, css(brass(-0.2)));
  c.fillStyle = inside;
  c.fill();
  ink(c, 2.2);
  c.beginPath();
  c.ellipse(20, 0, 10, 14, 0, 0, TAU);
  c.fillStyle = "#fffef4";
  c.fill();
  ink(c, 1.7, 0.7);
  c.restore();
}

function camera(c: Ctx) {
  tripod(c);
  bellows(c);
  cameraLens(c);
  flashBowl(c);
  cameraBack(c);
  glint(c, 246, 142, 11);
}

function flashGlow(c: Ctx) {
  const { w, h } = FLASH_GLOW;
  const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
  g.addColorStop(0, "rgba(255,254,244,0.95)");
  g.addColorStop(0.2, "rgba(255,244,196,0.6)");
  g.addColorStop(1, "rgba(255,226,150,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

/** The photo: a gilt line round it, and nothing on it at all. */
function print(c: Ctx) {
  castShade(
    c,
    (s) => {
      s.beginPath();
      s.roundRect(9, 11, 116, 138, 5);
      s.fill();
    },
    4,
  );
  c.beginPath();
  c.roundRect(6, 6, 118, 140, 5);
  grain(c, { x: 6, y: 6, w: 118, h: 140 }, 1, (x, y) =>
    tone(PROM.marbleLit, (fbm(x / 7, y / 7, 5, 2) - 0.62) * 0.12),
  );
  c.beginPath();
  c.roundRect(6, 6, 118, 140, 5);
  ink(c, 2.6);
  c.beginPath();
  c.rect(16, 16, 98, 98);
  c.fillStyle = "#ffffff";
  c.fill();
  c.lineWidth = pen(2.6);
  c.strokeStyle = css(PROM.gold);
  c.stroke();
  // Down in the margin, a little gold sun: whose photo spot it is.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    c.beginPath();
    c.moveTo(65 + Math.cos(a) * 7.5, 130 + Math.sin(a) * 7.5);
    c.lineTo(65 + Math.cos(a) * 11, 130 + Math.sin(a) * 11);
    c.lineWidth = pen(1.9);
    c.strokeStyle = css(PROM.gold);
    c.stroke();
  }
  c.beginPath();
  c.arc(65, 130, 5, 0, TAU);
  c.fillStyle = css(PROM.gold);
  c.fill();
}

/** A fountain pen, its nib to the right. */
function fountainPen(c: Ctx) {
  const y = 20;
  c.beginPath();
  c.roundRect(5, y - 8, 62, 16, 7);
  const cap = c.createLinearGradient(0, y - 8, 0, y + 8);
  cap.addColorStop(0, css(tone(LEATHER, 0.42)));
  cap.addColorStop(0.5, css(LEATHER));
  cap.addColorStop(1, css(tone(LEATHER, -0.5)));
  c.fillStyle = cap;
  c.fill();
  ink(c, 2);
  fitting(c, 62, y - 9, 7, 18);
  trace(c, [
    [69, y - 7],
    [108, y - 6],
    [108, y + 6],
    [69, y + 7],
  ]);
  c.fillStyle = cap;
  c.fill();
  ink(c, 2);
  fitting(c, 105, y - 6, 6, 12);
  trace(c, [
    [111, y - 6],
    [128, y - 5],
    [145, y],
    [128, y + 5],
    [111, y + 6],
  ]);
  c.fillStyle = css(brass(0.6));
  c.fill();
  ink(c, 1.8);
  c.beginPath();
  c.moveTo(124, y);
  c.lineTo(143, y);
  ink(c, 1.1);
}

/** A fresh roll of film in its gold wrapper, its end sticking out. */
function filmRoll(c: Ctx) {
  trace(c, [
    [54, 28],
    [80, 30],
    [80, 72],
    [54, 74],
  ]);
  c.fillStyle = css(tone(PROM.bronzeDeep, 0.1));
  c.fill();
  ink(c, 2);
  for (const y of [34, 44, 54, 64]) {
    c.fillStyle = css(PROM.marbleLit);
    c.fillRect(70, y, 6, 5);
  }
  fitting(c, 25, 2, 14, 12);
  c.beginPath();
  c.roundRect(6, 12, 52, 72, 6);
  const g = c.createLinearGradient(6, 0, 58, 0);
  g.addColorStop(0, css(brass(-0.55)));
  g.addColorStop(0.4, css(brass(0.8)));
  g.addColorStop(0.7, css(brass(0.2)));
  g.addColorStop(1, css(brass(-0.4)));
  c.fillStyle = g;
  c.fill();
  ink(c, 2.4);
  c.beginPath();
  c.rect(6, 30, 52, 34);
  c.fillStyle = css(mix(LEATHER, PROM.curtains[0], 0.35));
  c.fill();
  ink(c, 1.7, 0.75);
  blob(c, 32, 47, 14, 14, PROM.goldLit, 0.6);
  glint(c, 32, 47, 12);
}

const thing = (
  { w, h }: { w: number; h: number },
  paint: ScenePicture["paint"],
): ScenePicture => ({ w, h, scale: 2, paint });

export const PHOTO_SHOOT_SET: ScenerySet = {
  id: "photo-shoot",
  pictures: {
    "photo-camera": thing(CAMERA, camera),
    "photo-flash": thing(FLASH_GLOW, flashGlow),
    "photo-print": thing(PRINT, print),
    "photo-pen": thing(PEN, fountainPen),
    "photo-roll": thing(FILM_ROLL, filmRoll),
  },
};
