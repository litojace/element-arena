/**
 * Laid over the cliffhanger's night (chapter 2, panels 15 and 16; chapter 3
 * opens on the same shore; the places are modeled, scripts/comic-blender),
 * painted by scripts/story-paint:
 *
 * - `shallows-lantern`: one lantern's light, laid over each of `LANTERNS`;
 * - `shallows-boat-night`, `shallows-afloat-night`: the captain's boat, and
 *   the water round a chin, by moonlight;
 * - `shallows-bottle`, `shallows-letter`: the note, corked, and its paper.
 */
import { LANTERN_SIZE } from "../shallows-lanterns";
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  texture,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { AFLOAT_SIZE, afloat } from "./shallows-mirror";
import { BOAT_SIZE, captainsBoat } from "./shallows-boats";
import { lanternGlow } from "./shallows-garden";
import { relight } from "./shallows-light";
import { SHALLOWS } from "./shallows-palette";
import { barnacle } from "./shallows-wood";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

/** What the moon leaves of a daylit colour, lit side and shade. */
const MOONLIT: [RGB, RGB] = [[150, 172, 222], SHALLOWS.nightShade];

const BOTTLE_SIZE = { w: 150, h: 330 } as const;
/** A brown bottle, corked and barnacled, a roll of paper pale inside it. */
function bottle(c: Ctx) {
  const x = BOTTLE_SIZE.w / 2;
  const glass = () => {
    c.beginPath();
    c.moveTo(x - 17, 46);
    c.lineTo(x - 17, 104);
    c.bezierCurveTo(x - 20, 136, x - 56, 138, x - 56, 184);
    c.lineTo(x - 56, 300);
    c.quadraticCurveTo(x - 56, 320, x - 36, 320);
    c.lineTo(x + 36, 320);
    c.quadraticCurveTo(x + 56, 320, x + 56, 300);
    c.lineTo(x + 56, 184);
    c.bezierCurveTo(x + 56, 138, x + 20, 136, x + 17, 104);
    c.lineTo(x + 17, 46);
    c.closePath();
  };
  c.beginPath();
  c.moveTo(x - 12, 18);
  c.lineTo(x + 12, 18);
  c.lineTo(x + 15, 52);
  c.lineTo(x - 15, 52);
  c.closePath();
  c.fillStyle = css(SHALLOWS.rope);
  c.fill();
  ink(c, 2.4, 0.8);
  glass();
  c.fillStyle = css(SHALLOWS.glass);
  c.fill();
  c.save();
  glass();
  c.clip();
  // The paper, rolled, seen through brown glass.
  c.beginPath();
  c.roundRect(x - 24, 150, 46, 150, 10);
  c.fillStyle = css(mix(SHALLOWS.paper, SHALLOWS.glass, 0.38));
  c.fill();
  ink(c, 2, 0.5);
  c.beginPath();
  c.moveTo(x - 6, 152);
  c.lineTo(x - 6, 298);
  ink(c, 1.8, 0.35);
  texture(c, 0, 40, BOTTLE_SIZE.w, 285, 1, (tx, ty) => {
    const u = (tx - x) / 56;
    const side = clamp01(Math.abs(u) * 1.6 - 0.75);
    const grime = fbm(tx / 14, ty / 18, 581, 3);
    return [
      ...tone(SHALLOWS.glass, -0.5),
      255 * clamp01(side * 0.7 + clamp01(grime - 0.55) * 1.4),
    ] as [number, number, number, number];
  });
  c.restore();
  glass();
  ink(c, 3, 0.9);
  // The lip's ring, and the light down its left side.
  c.beginPath();
  c.roundRect(x - 22, 44, 44, 16, 6);
  c.fillStyle = css(tone(SHALLOWS.glass, 0.12));
  c.fill();
  ink(c, 2.4, 0.85);
  c.beginPath();
  c.moveTo(x - 40, 186);
  c.lineTo(x - 40, 282);
  c.lineWidth = pen(9);
  c.lineCap = "round";
  c.strokeStyle = css(SHALLOWS.moon, 0.75);
  c.stroke();
  for (const [bx, by, s] of [
    [34, 300, 8],
    [45, 286, 6],
    [22, 308, 6],
    [40, 268, 4.5],
    [-44, 310, 6],
    [30, 284, 4],
  ])
    barnacle(c, x + bx, by, s);
}

const LETTER_SIZE = { w: 1000, h: 640 } as const;
/** The paper unrolled, blank: its words are lettered over it. */
function letter(c: Ctx) {
  const { w, h } = LETTER_SIZE;
  const edge = (t: number, seed: number) =>
    (fbm(t * 16, 0.5, seed, 3) - 0.5) * 18;
  const sheet = () => {
    c.beginPath();
    const n = 40;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = [44 + t * (w - 88), 44 + edge(t, 582)] as const;
      if (i) c.lineTo(...p);
      else c.moveTo(...p);
    }
    for (let i = 0; i <= n; i++)
      c.lineTo(w - 44 + edge(i / n, 583), 44 + (i / n) * (h - 92));
    for (let i = n; i >= 0; i--)
      c.lineTo(44 + (i / n) * (w - 88), h - 48 + edge(i / n, 584) * 1.5);
    for (let i = n; i >= 0; i--)
      c.lineTo(44 + edge(i / n, 585), 44 + (i / n) * (h - 92));
    c.closePath();
  };
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.rect(58, 62, w - 104, h - 98);
      g.fill();
    },
    12,
  );
  sheet();
  c.fillStyle = css(SHALLOWS.paper);
  c.fill();
  sheet();
  grain(c, { x: 0, y: 0, w, h }, 1, (x, y) => {
    const curl = Math.sin((y / h) * Math.PI * 3 + 0.6) * 0.07;
    let col = tone(
      SHALLOWS.paper,
      0.1 + curl + (fbm(x / 5, y / 40, 586, 3) - 0.5) * 0.12,
    );
    // Where the sea got in: the lower right, tide lines drying round it.
    const sea = clamp01(
      (x / w) * 0.75 +
        (y / h) * 0.95 -
        1.02 +
        (fbm(x / 150, y / 90, 587, 3) - 0.5) * 0.6,
    );
    col = mix(col, SHALLOWS.sandWet, clamp01(sea * 1.4) * 0.38);
    const line = Math.abs(sea - 0.14);
    if (line < 0.012)
      col = mix(col, SHALLOWS.sandDeep, 0.4 * (1 - line / 0.012));
    return [...col, 255] as [number, number, number, number];
  });
  sheet();
  ink(c, 3, 0.8);
}

/** The water round someone up to the chin, by night. */
function afloatByNight(c: Ctx) {
  afloat(c);
  relight(c, 0, AFLOAT_SIZE.h, ...MOONLIT);
}

export const SHALLOWS_NIGHT_SET = {
  id: "shallows-night",
  pictures: {
    "shallows-lantern": { ...LANTERN_SIZE, paint: lanternGlow },
    "shallows-boat-night": {
      ...BOAT_SIZE,
      scale: DEN_SCALE,
      paint: (c) => captainsBoat(c, ...MOONLIT),
    },
    "shallows-afloat-night": {
      ...AFLOAT_SIZE,
      scale: DEN_SCALE,
      paint: afloatByNight,
    },
    "shallows-bottle": { ...BOTTLE_SIZE, scale: DEN_SCALE, paint: bottle },
    "shallows-letter": { ...LETTER_SIZE, scale: DEN_SCALE, paint: letter },
  },
} satisfies ScenerySet;
