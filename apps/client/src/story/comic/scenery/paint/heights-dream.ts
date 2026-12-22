/**
 * A dream, drifting: a great clear bubble with the dream's own small world
 * in it (chapter 4, panels 5, 6 and 6a). Two pictures of one size, so that
 * whoever is dreamt of stands between them: what lies behind, and the glass
 * in front. Lit from the sun's side as everything here is.
 */
import { css, hex, mix, pen, trace, type Ctx } from "./brush";
import { observatory } from "./heights-dome";
import { sheepCloud } from "./heights-field";
import { HEIGHTS, type HeightsLight } from "./heights-light";
import { cotton } from "./cloud-sea";
import { crescentMoon } from "./heights-sky";
import { house, puffTree } from "./heights-town";

export const DREAM_BOX = { w: 480, h: 480 } as const;
const R = 226;
const C = { x: DREAM_BOX.w / 2, y: DREAM_BOX.h / 2 };

const round = (c: Ctx, r = R) => {
  c.beginPath();
  c.arc(C.x, C.y, r, 0, Math.PI * 2);
};

/** What `draw` paints, only inside the bubble. */
export function inBubble(c: Ctx, draw: () => void) {
  c.save();
  round(c);
  c.clip();
  draw();
  c.restore();
}

/** Behind who is dreamt of: a bright sky, a floor of cloud, one cloud up. */
export function dreamInside(c: Ctx, light: HeightsLight) {
  c.save();
  round(c);
  c.clip();
  const sky = c.createLinearGradient(0, C.y - R, 0, C.y + R);
  const pink = HEIGHTS.cloth.rose;
  sky.addColorStop(0, css(mix(HEIGHTS.cloth.sky, HEIGHTS.cream, 0.35), 0.9));
  sky.addColorStop(0.6, css(mix(pink, HEIGHTS.cream, 0.55), 0.92));
  sky.addColorStop(1, css(mix(HEIGHTS.cloth.butter, HEIGHTS.cream, 0.4), 0.95));
  c.fillStyle = sky;
  c.fillRect(0, 0, DREAM_BOX.w, DREAM_BOX.h);
  // Its own light, round whoever stands in the middle.
  const glow = c.createRadialGradient(C.x, C.y + 10, 0, C.x, C.y + 10, R);
  glow.addColorStop(0, css(HEIGHTS.lampCore, 0.75));
  glow.addColorStop(1, css(HEIGHTS.lampCore, 0));
  c.fillStyle = glow;
  c.fillRect(0, 0, DREAM_BOX.w, DREAM_BOX.h);
  for (const [x, y, s] of [
    [70, 432, 60],
    [404, 440, 66],
    [236, 456, 82],
  ])
    cotton(c, x, y, s, x, light, 0.25);
  cotton(c, C.x + 4, 104, 40, 9, light, 0.15);
  c.restore();
}

/** What the small lost dreams are of (panel 6a): good, small things. */
const SMALL_DREAMS = {
  sheep: (c, light) => sheepCloud(c, C.x - 10, 372, 236, 31, light),
  home: (c, light) =>
    house(
      c,
      { x: C.x, y: 392, s: 196, roof: "rose", pattern: "dots", seed: 41 },
      light,
    ),
  tree: (c, light) => puffTree(c, C.x, 404, 268, 12, light),
  moon: (c, light) => crescentMoon(c, light, { x: C.x, y: 262, r: 92 }),
  stars: (c) => {
    for (const [x, y, r, turn] of [
      [212, 262, 74, -0.15],
      [322, 192, 36, 0.3],
      [318, 332, 44, 0.1],
    ])
      star(c, x, y, r, turn);
  },
} satisfies Record<string, (c: Ctx, light: HeightsLight) => void>;
export type SmallDream = keyof typeof SMALL_DREAMS;

/** A small dream whole, its glass on it: nobody stands inside. */
export function smallDream(c: Ctx, of: SmallDream, light: HeightsLight) {
  dreamInside(c, light);
  c.save();
  round(c);
  c.clip();
  SMALL_DREAMS[of](c, light);
  if (of !== "moon" && of !== "stars")
    for (const [x, y, s] of [
      [150, 430, 56],
      [250, 440, 60],
      [350, 432, 54],
    ])
      cotton(c, x, y, s, x, light, 0.25);
  c.restore();
  dreamGlass(c, light);
}

/** A soft star cushion. */
function star(c: Ctx, x: number, y: number, r: number, turn: number) {
  trace(
    c,
    Array.from({ length: 10 }, (_, i): [number, number] => {
      const a = turn - Math.PI / 2 + (i * Math.PI) / 5;
      const d = i % 2 ? r * 0.5 : r;
      return [x + Math.cos(a) * d, y + Math.sin(a) * d];
    }),
  );
  c.lineJoin = "round";
  c.lineWidth = pen(r * 0.34);
  c.strokeStyle = css(HEIGHTS.plum);
  c.stroke();
  c.lineWidth = pen(r * 0.24);
  c.strokeStyle = css(HEIGHTS.cloth.butter);
  c.stroke();
  c.fillStyle = css(HEIGHTS.cloth.butter);
  c.fill();
}

/** Lotus' dream: the same bright cloud, and its own Observatory, no taller
 *  than whoever dreams it is. */
export function dreamOfLotus(c: Ctx, light: HeightsLight) {
  dreamInside(c, light);
  c.save();
  round(c);
  c.clip();
  observatory(c, 160, 408, 164, light);
  for (const [x, y, s] of [
    [96, 432, 50],
    [168, 446, 44],
    [240, 440, 52],
    [312, 456, 50],
    [372, 446, 44],
  ])
    cotton(c, x, y, s, x, light, 0.25);
  c.restore();
}

/** The glass before them: clear in the middle, its film thick at the rim. */
export function dreamGlass(c: Ctx, light: HeightsLight) {
  const film = c.createRadialGradient(C.x, C.y, R * 0.55, C.x, C.y, R);
  film.addColorStop(0, "rgba(255,255,255,0)");
  film.addColorStop(0.72, "rgba(214,196,255,0.24)");
  film.addColorStop(0.9, "rgba(255,206,226,0.42)");
  film.addColorStop(1, "rgba(250,244,255,0.78)");
  round(c);
  c.fillStyle = film;
  c.fill();
  round(c);
  c.lineWidth = pen(3.4);
  c.strokeStyle = css(HEIGHTS.plumDeep, 0.8);
  c.stroke();
  // The low sun's long shine on its side, and the sky's, faint, across.
  c.lineCap = "round";
  const shine = (from: number, to: number, r: number, w: number, a: number) => {
    c.beginPath();
    c.arc(C.x, C.y, r, from, to);
    c.lineWidth = pen(w);
    c.strokeStyle = css(hex("#ffffff"), a);
    c.stroke();
  };
  const left = light.side < 0;
  const at = (a: number) => (left ? a : Math.PI - a);
  const arc = (a: number, b: number, r: number, w: number, o: number) =>
    left ? shine(at(a), at(b), r, w, o) : shine(at(b), at(a), r, w, o);
  arc(Math.PI * 1.06, Math.PI * 1.34, R * 0.86, 22, 0.85);
  arc(Math.PI * 1.38, Math.PI * 1.41, R * 0.86, 20, 0.8);
  arc(Math.PI * 0.12, Math.PI * 0.32, R * 0.9, 9, 0.5);
}
