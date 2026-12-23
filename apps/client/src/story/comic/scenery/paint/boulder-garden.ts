/**
 * What grows on Terradon's shell (champion-redesign/plush/terradon.ts), on
 * the crown of the boulder it sleeps as (vale-boulder.ts): a cushion of moss,
 * a mushroom with a small crystal beside it, two flowers, a tuft of grass.
 * It is what a player can know the sleeper by before it wakes. Painted in
 * the Vale's light: the low sun in the west, so each thing's left side is
 * lit and its right side shaded.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hex,
  ink,
  mix,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { VALE } from "./palette";

/** The stone it grows on, in picture pixels. */
export interface Crown {
  /** The stone's middle and its width. */
  x: number;
  w: number;
  /** The stone's height. */
  h: number;
  /** The y of the stone's top edge at `x`. */
  topAt: (x: number) => number;
}

/** The champion's own colors, a little sunned like the rest of the Vale. */
const sunned = (color: string) => mix(hex(color), VALE.roadLit, 0.14);
const MOSS = mix(hex("#86c65a"), VALE.moss, 0.4);
const CAP = sunned("#e2574c");
const STALK = sunned("#fff2dc");
const CRYSTAL = sunned("#8fd8f2");
const HEART = sunned("#fff3a0");
const PINK = sunned("#ff9cc4");
const WHITE = sunned("#ffffff");

/** Where the moss starts and ends, in parts of the stone's half width. */
const FROM = -0.5;
const TO = 0.52;
/** Bumps along its top, and hanging lobes along its foot. */
const BUMPS = 6;

/** 0 at the moss's two ends, 1 along its middle. */
const body = (t: number) => Math.sqrt(clamp01(Math.sin(t * Math.PI)));

/** The moss's outline: over the stone's edge above, hanging over it below. */
function mossOutline({ x, w, h, topAt }: Crown) {
  const steps = 72;
  const at = (i: number) => {
    const t = i / steps;
    return { t, px: x + (FROM + (TO - FROM) * t) * (w / 2) };
  };
  const over: [number, number][] = [],
    under: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const { t, px } = at(i);
    const bump = Math.abs(Math.sin(t * Math.PI * BUMPS));
    const lobe = Math.abs(Math.sin((t * (BUMPS - 1) + 0.3) * Math.PI));
    const top = topAt(px);
    over.push([px, top - h * (0.028 + 0.034 * bump) * body(t)]);
    under.push([px, top + h * (0.07 + 0.07 * lobe) * body(t)]);
  }
  return [...over, ...under.reverse()];
}

function moss(c: Ctx, crown: Crown) {
  const { x, w, h, topAt } = crown;
  trace(c, mossOutline(crown));
  const left = x + (FROM * w) / 2,
    width = ((TO - FROM) * w) / 2;
  const top = topAt(x) - h * 0.1;
  grain(c, { x: left, y: top, w: width, h: h * 0.6 }, 1.5, (px, py) => {
    const down = clamp01((py - topAt(px) + h * 0.05) / (h * 0.18));
    const across = (px - left) / width;
    const light = 0.34 - down * 0.5 - clamp01((across - 0.6) / 0.4) * 0.26;
    return tone(MOSS, light + (fbm(px / 5, py / 4, 51, 2) - 0.5) * 0.42);
  });
  ink(c, 2.6);
}

/** Blades standing in the moss. */
function tuft(c: Ctx, x: number, y: number, s: number) {
  for (const lean of [-0.5, 0, 0.5]) {
    c.beginPath();
    c.moveTo(x + lean * s * 0.3 - s * 0.13, y);
    c.quadraticCurveTo(
      x + lean * s * 0.4,
      y - s * 0.6,
      x + lean * s,
      y - s * (1 - Math.abs(lean) * 0.3),
    );
    c.quadraticCurveTo(
      x + lean * s * 0.7,
      y - s * 0.4,
      x + lean * s * 0.3 + s * 0.13,
      y,
    );
    c.closePath();
    c.fillStyle = css(tone(MOSS, lean < 0 ? 0.1 : -0.25));
    c.fill();
    ink(c, 1.4, 0.6);
  }
}

/** Two points of clear crystal, the west side of each one lit. */
function crystal(c: Ctx, x: number, y: number, s: number) {
  for (const [dx, tall, half] of [
    [0.42, 0.62, 0.17],
    [0, 1, 0.22],
  ] as const) {
    const cx = x + dx * s,
      top = y - tall * s,
      shoulder = y - tall * s * 0.66;
    const side = (to: number, color: RGB) => {
      trace(c, [
        [cx, y],
        [cx, top],
        [cx + to * half * s, shoulder],
        [cx + to * half * s, y],
      ]);
      c.fillStyle = css(color);
      c.fill();
    };
    side(-1, tone(CRYSTAL, 0.45));
    side(1, tone(CRYSTAL, -0.12));
    trace(c, [
      [cx - half * s, y],
      [cx - half * s, shoulder],
      [cx, top],
      [cx + half * s, shoulder],
      [cx + half * s, y],
    ]);
    ink(c, 2);
  }
}

function mushroom(c: Ctx, x: number, y: number, s: number) {
  c.beginPath();
  c.moveTo(x - s * 0.17, y);
  c.quadraticCurveTo(x - s * 0.11, y - s * 0.3, x - s * 0.14, y - s * 0.55);
  c.lineTo(x + s * 0.14, y - s * 0.55);
  c.quadraticCurveTo(x + s * 0.11, y - s * 0.3, x + s * 0.17, y);
  c.closePath();
  const stalk = c.createLinearGradient(x - s * 0.17, 0, x + s * 0.17, 0);
  stalk.addColorStop(0, css(STALK));
  stalk.addColorStop(1, css(tone(STALK, -0.3)));
  c.fillStyle = stalk;
  c.fill();
  ink(c, 2);

  const brim = y - s * 0.48;
  c.beginPath();
  c.moveTo(x - s * 0.52, brim);
  c.bezierCurveTo(
    x - s * 0.48,
    y - s * 1.16,
    x + s * 0.48,
    y - s * 1.16,
    x + s * 0.52,
    brim,
  );
  c.quadraticCurveTo(x, brim + s * 0.17, x - s * 0.52, brim);
  c.closePath();
  const cap = c.createLinearGradient(x - s * 0.5, 0, x + s * 0.5, 0);
  cap.addColorStop(0, css(tone(CAP, 0.22)));
  cap.addColorStop(0.55, css(CAP));
  cap.addColorStop(1, css(tone(CAP, -0.34)));
  c.fillStyle = cap;
  c.fill();
  ink(c, 2);
  c.fillStyle = css(STALK);
  for (const [dx, dy, r] of [
    [-0.22, 0.72, 0.08],
    [0.08, 0.84, 0.065],
    [0.25, 0.64, 0.07],
  ] as const) {
    c.beginPath();
    c.ellipse(x + dx * s, y - dy * s, r * s, r * s * 0.85, 0, 0, Math.PI * 2);
    c.fill();
  }
}

/** Five round petals and a gold heart, open toward the road. */
function flower(c: Ctx, x: number, y: number, r: number, petal: RGB) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    c.beginPath();
    c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.78, 0, Math.PI * 2);
    c.fillStyle = css(tone(petal, Math.cos(a) > 0.3 ? -0.12 : 0.05));
    c.fill();
    ink(c, 1.6, 0.7);
  }
  c.beginPath();
  c.arc(x, y, r * 0.58, 0, Math.PI * 2);
  c.fillStyle = css(HEART);
  c.fill();
}

/** Everything that grows on the crown, what is rooted first. */
export function boulderGarden(c: Ctx, crown: Crown) {
  const { x, w, h, topAt } = crown;
  const at = (across: number, down: number) => {
    const px = x + across * (w / 2);
    return [px, topAt(px) + down * h] as const;
  };
  // Rooted behind the moss's near edge: the moss is laid over their feet.
  tuft(c, ...at(-0.34, -0.01), h * 0.14);
  crystal(c, ...at(0.23, 0.01), h * 0.17);
  mushroom(c, ...at(0.02, -0.03), h * 0.18);
  moss(c, crown);
  flower(c, ...at(-0.2, 0.045), h * 0.03, PINK);
  flower(c, ...at(0.36, 0.05), h * 0.026, WHITE);
}
