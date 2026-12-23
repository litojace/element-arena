/**
 * The Plaza the evening after the finale (panel 21): a pond on the grass by
 * the houses, for a King, and the long slide of ice Glacelle promised in
 * chapter 2, from the roofs down into it.
 */
import {
  bloom,
  css,
  fbm,
  ink,
  mix,
  pen,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import type { ScenerySet } from "./scene-picture";

const POND = { w: 520, h: 150 } as const;
const BANK: RGB = [104, 106, 92],
  DEEP: RGB = [44, 78, 142],
  LIT: RGB = [148, 142, 206];

/** Where the King parts the water: it lies in front of him from here on. */
const PARTED = { x: 0.555, y: 74, rx: 124, ry: 35 } as const;
function nearWater(c: Ctx) {
  const x = PARTED.x * POND.w;
  c.save();
  c.beginPath();
  c.rect(x - 168, PARTED.y, 390, POND.h - PARTED.y);
  c.ellipse(x, PARTED.y, PARTED.rx, PARTED.ry, 0, 0, Math.PI, false);
  c.clip("evenodd");
  pond(c);
  c.restore();
  // Its sides fade into the pond it lies on.
  const sides = c.createLinearGradient(x - 168, 0, x + 222, 0);
  sides.addColorStop(0, "rgba(0,0,0,0)");
  sides.addColorStop(0.14, "#000");
  sides.addColorStop(0.86, "#000");
  sides.addColorStop(1, "rgba(0,0,0,0)");
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = sides;
  c.fillRect(0, 0, POND.w, POND.h);
  c.globalCompositeOperation = "source-over";
  // Two rings of light on the water round him.
  for (const [grow, alpha] of [
    [0, 0.85],
    [13, 0.4],
  ] as const) {
    c.beginPath();
    c.ellipse(
      x,
      PARTED.y,
      PARTED.rx + grow,
      PARTED.ry + grow * 0.45,
      0,
      0.06,
      Math.PI - 0.06,
    );
    c.strokeStyle = css(ICE_LIT, alpha);
    c.lineWidth = pen(4);
    c.lineCap = "round";
    c.stroke();
  }
}

/** The pond, the sunset lying on its west side. */
function pond(c: Ctx) {
  const x = POND.w / 2,
    y = 76;
  const oval = (rx: number, ry: number, down = 0) => {
    c.beginPath();
    c.ellipse(x, y + down, rx, ry, 0, 0, Math.PI * 2);
  };
  oval(250, 66, 4);
  c.fillStyle = css(BANK);
  c.fill();
  ink(c, 3, 0.7);
  oval(234, 55);
  c.save();
  c.clip();
  texture(c, 0, 0, POND.w, POND.h, 1.5, (px, py) => {
    const wave = fbm(px / 60, py / 7, 5, 3) - 0.5;
    const glow = Math.max(0, 1 - px / 420) * 0.55;
    return [...mix(DEEP, LIT, Math.min(1, glow + wave * 0.5 + 0.18)), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
  c.restore();
  oval(234, 55);
  ink(c, 2.4, 0.55);
}

const SLIDE = { w: 420, h: 410 } as const;
const ICE: RGB = [170, 200, 236],
  ICE_LIT: RGB = [236, 240, 255],
  ICE_DEEP: RGB = [104, 128, 196];

/** Its bed's middle at `t` (0 on the roof, 1 in the pond), and how wide. */
function bed(t: number) {
  const s = 1 - t;
  const at = (a: number, b: number, d: number, e: number) =>
    s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * d + t * t * t * e;
  return {
    x: at(96, 330, 420, 300),
    y: at(24, 60, 220, 318),
    half: 13 + 17 * t,
  };
}

/** The slide: its bed, a wall of ice along each side, pillars under it. */
function iceSlide(c: Ctx) {
  // What holds it up: three posts of ice, from the bed to the grass.
  for (const [t, foot] of [
    [0.36, 330],
    [0.56, 330],
  ] as const) {
    const { x, y } = bed(t);
    c.beginPath();
    c.moveTo(x - 7, y);
    c.lineTo(x + 7, y);
    c.lineTo(x + 12, foot);
    c.lineTo(x - 12, foot);
    c.closePath();
    c.fillStyle = css(ICE_DEEP);
    c.fill();
    ink(c, 2.4, 0.6);
  }
  const edge = (side: number, lift: number) =>
    Array.from({ length: 41 }, (_, i) => {
      const { x, y, half } = bed(i / 40);
      return [x + side * half * 0.35, y + side * half * 0.8 - lift] as const;
    });
  const band = (
    a: readonly (readonly [number, number])[],
    b: readonly (readonly [number, number])[],
  ) => {
    c.beginPath();
    a.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    [...b].reverse().forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
  };
  const fill = (from: RGB, to: RGB) => {
    const g = c.createLinearGradient(80, 0, 400, 380);
    g.addColorStop(0, css(from));
    g.addColorStop(1, css(to));
    c.fillStyle = g;
    c.fill();
  };
  // Far wall, bed, near wall.
  band(edge(-1, 14), edge(-1, 0));
  fill(ICE_LIT, ICE);
  ink(c, 2.4, 0.6);
  band(edge(-1, 0), edge(1, 0));
  fill(ICE, ICE_DEEP);
  band(edge(1, 10), edge(1, -10));
  fill(ICE_LIT, ICE);
  ink(c, 2.8, 0.7);
  bloom(c, 250, 110, 120, 60, ICE_LIT, 0.25);
}

export const PLAZA_EVENING_SET = {
  id: "plaza-evening",
  pictures: {
    "plaza-pond": { ...POND, scale: 1.4, paint: pond },
    "plaza-pond-near": { ...POND, scale: 1.4, paint: nearWater },
    "plaza-ice-slide": { ...SLIDE, scale: 1.4, paint: iceSlide },
  },
} satisfies ScenerySet;
