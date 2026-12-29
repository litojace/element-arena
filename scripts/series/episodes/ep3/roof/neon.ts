/**
 * The game's own neon signs, drawn big: the cat in its ring, RAMEN and
 * OPEN 24H, as courts/neon-rooftop.ts draws them (its painters are private).
 * Each is two paintings: the panel with its dead tubes, and the light.
 */
import {
  css,
  hex,
  mix,
  type RGB,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Pen } from "../../ep2/kitchen/materials";
import { painted } from "../../ep2/kitchen/surfaces";
import { SIGNS } from "../roof-map";

/** Pixels a cm of a sign. */
const DENSE = 4;
const PINK: RGB = [255, 58, 168],
  CYAN: RGB = [38, 226, 255],
  AMBER: RGB = [255, 190, 70],
  WHITE: RGB = [255, 255, 255];

/** Bent-tube letters: polylines in a 4 by 6 box, y down. */
const LETTERS: Record<string, readonly (readonly number[])[]> = {
  A: [
    [0, 6, 2, 0, 4, 6],
    [0.7, 4, 3.3, 4],
  ],
  E: [
    [4, 0, 0, 0, 0, 6, 4, 6],
    [0, 3, 3, 3],
  ],
  H: [
    [0, 0, 0, 6],
    [4, 0, 4, 6],
    [0, 3, 4, 3],
  ],
  M: [[0, 6, 0, 0, 2, 3.4, 4, 0, 4, 6]],
  N: [[0, 6, 0, 0, 4, 6, 4, 0]],
  O: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0]],
  P: [[0, 6, 0, 0, 3, 0, 4, 1, 4, 2, 3, 3, 0, 3]],
  R: [
    [0, 6, 0, 0, 3, 0, 4, 1, 4, 2, 3, 3, 0, 3],
    [2, 3, 4, 6],
  ],
  "2": [[0, 1, 1, 0, 3, 0, 4, 1, 4, 2, 0, 6, 4, 6]],
  "4": [[3, 6, 3, 0, 0, 4, 4, 4]],
};
const LETTER_GAP = 0.24;
const wordWide = (text: string, size: number) =>
  text.length * size * (4 / 6) + (text.length - 1) * size * LETTER_GAP;

/** One bent tube, `wide` thick. A `dead` one never lights. */
interface Tube {
  path: Path2D;
  color: RGB;
  wide: number;
  dead?: boolean;
}
const tube = (
  color: RGB,
  wide: number,
  bend: (p: Path2D) => void,
  dead = false,
): Tube => {
  const path = new Path2D();
  bend(path);
  return { path, color, wide, dead };
};
function word(
  text: string,
  x: number,
  y: number,
  size: number,
  color: RGB,
  wide: number,
  dead = -1,
): Tube[] {
  const s = size / 6;
  return [...text].map((letter, i) => {
    const left = x + i * (4 * s + size * LETTER_GAP);
    const lines = LETTERS[letter];
    if (!lines) throw new Error(`Neon: no letter "${letter}" for "${text}"`);
    return tube(
      color,
      wide,
      (p) => {
        for (const line of lines)
          for (let k = 0; k < line.length; k += 2)
            p[k ? "lineTo" : "moveTo"](left + line[k] * s, y + line[k + 1] * s);
      },
      i === dead,
    );
  });
}

/** Unlit glass, its clips and the panel's shade under it. */
function drawGlass(c: Pen, { path, color, wide }: Tube) {
  c.save();
  Object.assign(c, { lineCap: "round", lineJoin: "round" });
  c.save();
  c.translate(wide * 0.3, wide * 0.7);
  c.strokeStyle = "rgba(4,2,12,.6)";
  c.lineWidth = wide * 1.2;
  c.stroke(path);
  c.restore();
  c.strokeStyle = css(mix(color, [58, 52, 82], 0.72));
  c.lineWidth = wide;
  c.stroke(path);
  c.strokeStyle = "rgba(230,226,250,.3)";
  c.lineWidth = wide * 0.3;
  c.stroke(path);
  c.restore();
}
/** Its light: bloom, colored glass, white-hot core. */
function drawLight(c: Pen, { path, color, wide, dead }: Tube) {
  if (dead) return;
  c.save();
  Object.assign(c, { lineCap: "round", lineJoin: "round" });
  for (const [soft, times, k] of [
    [3.4, 3.4, 0.5],
    [1, 1.8, 0.6],
  ]) {
    c.filter = `blur(${wide * soft * DENSE}px)`;
    c.strokeStyle = css(color, k);
    c.lineWidth = wide * times;
    c.stroke(path);
  }
  c.filter = "none";
  c.strokeStyle = css(mix(color, WHITE, 0.24));
  c.lineWidth = wide;
  c.stroke(path);
  c.strokeStyle = css(mix(color, WHITE, 0.86), 0.96);
  c.lineWidth = wide * 0.42;
  c.stroke(path);
  c.restore();
}

/** The cat in its cyan ring, `w` across, as the court draws it. */
function catTubes(w: number): Tube[] {
  const r = w / 2,
    k = r * 0.5,
    wide = w * 0.022;
  const both = (p: Path2D, draw: (p: Path2D, side: number) => void) =>
    [-1, 1].forEach((side) => draw(p, side));
  const star = (p: Path2D) => {
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        far = r * (i % 2 ? 0.055 : 0.125);
      p[i ? "lineTo" : "moveTo"](
        r * 1.6 + Math.cos(a) * far,
        r * 0.36 + Math.sin(a) * far,
      );
    }
  };
  return [
    tube(CYAN, wide * 1.1, (p) => p.arc(r, r, r * 0.86, 0, 7)),
    tube(PINK, wide, (p) => {
      p.moveTo(r - k, r - k * 0.2);
      p.lineTo(r - k * 0.82, r - k * 1.05);
      p.lineTo(r - k * 0.35, r - k * 0.62);
      p.quadraticCurveTo(r, r - k * 0.74, r + k * 0.35, r - k * 0.62);
      p.lineTo(r + k * 0.82, r - k * 1.05);
      p.lineTo(r + k, r - k * 0.2);
      p.bezierCurveTo(
        r + k * 1.05,
        r + k * 0.75,
        r - k * 1.05,
        r + k * 0.75,
        r - k,
        r - k * 0.2,
      );
      p.closePath();
    }),
    tube(PINK, wide * 0.75, (p) =>
      both(p, (q, d) => {
        q.moveTo(r + d * k * 0.55, r - k * 0.08);
        q.quadraticCurveTo(
          r + d * k * 0.38,
          r - k * 0.36,
          r + d * k * 0.2,
          r - k * 0.08,
        );
        q.moveTo(r + d * k * 0.75, r + k * 0.22);
        q.lineTo(r + d * k * 1.25, r + k * 0.1);
        q.moveTo(r + d * k * 0.75, r + k * 0.36);
        q.lineTo(r + d * k * 1.22, r + k * 0.42);
      }),
    ),
    tube(PINK, wide * 0.75, (p) => {
      p.moveTo(r - k * 0.1, r + k * 0.16);
      p.lineTo(r + k * 0.1, r + k * 0.16);
      p.lineTo(r, r + k * 0.28);
      p.closePath();
    }),
    tube(AMBER, wide * 0.6, star),
  ];
}
function frameTube(w: number, h: number, color: RGB): Tube {
  return tube(color, 1.7, (p) => p.roundRect(6, 6, w - 12, h - 12, 6));
}
/** The bowl with its steam, then the word. */
function ramenTubes(w: number, h: number): Tube[] {
  const x = 44,
    y = h / 2 + 5,
    size = h * 0.5,
    left = 84 + (w - 98 - wordWide("RAMEN", size)) / 2;
  return [
    tube(AMBER, 3.2, (p) => {
      p.moveTo(x - 21, y - 4);
      p.lineTo(x + 21, y - 4);
      p.ellipse(x, y - 4, 21, 18, 0, 0, Math.PI);
      p.moveTo(x - 8, y + 16);
      p.lineTo(x + 8, y + 16);
    }),
    tube(AMBER, 2.6, (p) => {
      p.moveTo(x + 2, y - 9);
      p.lineTo(x + 27, y - 29);
      p.moveTo(x + 9, y - 8);
      p.lineTo(x + 32, y - 24);
    }),
    tube(PINK, 2.2, (p) => {
      for (const d of [-13, -3, 7]) {
        p.moveTo(x + d - 3, y - 11);
        p.bezierCurveTo(x + d + 4, y - 16, x + d - 5, y - 22, x + d, y - 28);
      }
    }),
    ...word("RAMEN", left, (h - size) / 2, size, PINK, 3.2),
    frameTube(w, h, AMBER),
  ];
}
/** OPEN with its dead E, a heart, 24H. */
function openTubes(w: number, h: number): Tube[] {
  const size = h * 0.5,
    first = wordWide("OPEN", size),
    gap = 34,
    x = (w - first - gap - wordWide("24H", size)) / 2,
    y = (h - size) / 2,
    heart = x + first + gap / 2;
  return [
    ...word("OPEN", x, y, size, CYAN, 3, 2),
    tube(PINK, 2.3, (p) => {
      p.moveTo(heart, h / 2 + 8);
      p.bezierCurveTo(
        heart - 11,
        h / 2 - 1,
        heart - 6,
        h / 2 - 11,
        heart,
        h / 2 - 5,
      );
      p.bezierCurveTo(
        heart + 6,
        h / 2 - 11,
        heart + 11,
        h / 2 - 1,
        heart,
        h / 2 + 8,
      );
    }),
    ...word("24H", x + first + gap, y, size, AMBER, 3),
    frameTube(w, h, AMBER),
  ];
}

/** The light spills this far past the panel, in units. */
export const SPILL = 0.4;
/** Dark sheet metal with a lit upper rim, worn by the rain. */
function panel(c: Pen, w: number, h: number, round: boolean) {
  const outline = () => {
    c.beginPath();
    if (round) c.arc(w / 2, h / 2, w / 2 - 1.5, 0, 7);
    else c.roundRect(1.5, 1.5, w - 3, h - 3, 7);
  };
  outline();
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#3a3054");
  g.addColorStop(1, "#1c1630");
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  for (let i = 0; i * 5 < w; i++) {
    const long = h * (0.2 + 0.6 * Math.abs(Math.sin(i * 12.7)));
    c.fillStyle = `rgba(190,190,235,${0.015 + 0.03 * Math.abs(Math.sin(i * 5.3))})`;
    c.fillRect(i * 5, 0, 1.6, long);
  }
  c.restore();
  outline();
  c.strokeStyle = "#5c5478";
  c.lineWidth = 3;
  c.stroke();
  c.strokeStyle = "#17102a";
  c.lineWidth = 0.9;
  c.stroke();
}
export interface SignArt {
  off: HTMLCanvasElement;
  light: HTMLCanvasElement;
}
function tubesOf(name: keyof typeof SIGNS): Tube[] {
  const w = SIGNS[name].wide * 100,
    h = SIGNS[name].tall * 100;
  return {
    cat: () => catTubes(w),
    ramen: () => ramenTubes(w, h),
    open: () => openTubes(w, h),
  }[name]();
}
/** A sign without its light, `dense` pixels a cm. */
export function paintUnlitSign(name: keyof typeof SIGNS, dense = DENSE) {
  const w = SIGNS[name].wide * 100,
    h = SIGNS[name].tall * 100;
  return painted(w, h, dense, (c) => {
    panel(c, w, h, name === "cat");
    tubesOf(name).forEach((it) => drawGlass(c, it));
  });
}
export function paintSign(name: keyof typeof SIGNS): SignArt {
  const w = SIGNS[name].wide * 100,
    h = SIGNS[name].tall * 100;
  return {
    off: paintUnlitSign(name),
    light: painted(w + SPILL * 200, h + SPILL * 200, DENSE, (c) => {
      c.translate(SPILL * 100, SPILL * 100);
      tubesOf(name).forEach((it) => drawLight(c, it));
    }),
  };
}
/** The steel legs of a sign: a lattice, `high` cm. */
export const paintTruss = (high: number) =>
  painted(16, high, 4, (c) => {
    const steel = css(hex("#4b4566"));
    Object.assign(c, { strokeStyle: steel, lineCap: "round", lineWidth: 1.5 });
    c.beginPath();
    for (let y = 1, side = 0; y < high - 1; y += 13, side ^= 1) {
      c.moveTo(side ? 13 : 3, y);
      c.lineTo(side ? 3 : 13, Math.min(high, y + 13));
    }
    c.stroke();
    c.fillStyle = steel;
    for (const x of [1.4, 11.6]) c.fillRect(x, 0, 3, high);
    c.fillStyle = "rgba(225,220,255,.35)";
    for (const x of [1.4, 11.6]) c.fillRect(x, 0, 0.7, high);
  });
