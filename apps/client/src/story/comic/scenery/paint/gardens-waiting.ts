/**
 * Tidefin where everybody left it (chapter 3, "Still Waiting"), as things
 * in its boat:
 *
 * - `gardens-web`: the web a spider has had time for, from its fin to the
 *   oar beside it;
 * - `gardens-oar`, `gardens-oar-ink`: an oar stood up in the boat, and the
 *   same oar in Shadopus's colours, as its rock was (gardens-rock.ts).
 */
import { creaturePalette } from "../../../../creature-palette";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hex,
  ink,
  mix,
  pen,
  rng,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { rod, type Pt } from "./gardens-build";
import { GARDEN } from "./gardens-palette";
import { paintMoonlit } from "./night";
import type { ScenePicture } from "./scene-picture";

const WEB = { w: 340, h: 280 };
/** Where its middle is, and what its long threads hold on to. */
const HUB: Pt = [168, 128];
const HOLDS: readonly Pt[] = [
  [6, 60],
  [72, 10],
  [196, 6],
  [332, 26],
  [334, 132],
  [326, 236],
  [206, 272],
  [70, 230],
];
const between = (a: Pt, b: Pt, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** Silk by moonlight: a bright thread over a soft one. */
function thread(c: Ctx, wide: number) {
  c.lineCap = "round";
  rod(c, wide + 2.4, css(GARDEN.moonGlow, 0.22));
  rod(c, wide, css(mix(GARDEN.star, GARDEN.moonGlow, 0.25), 0.92));
}

function web(c: Ctx) {
  const r = rng(12);
  for (const hold of HOLDS) {
    c.beginPath();
    c.moveTo(...HUB);
    c.lineTo(...hold);
    thread(c, 1.7);
  }
  // Round and round, each stretch sagging toward the middle.
  const dew: Pt[] = [];
  for (let ring = 1; ring <= 7; ring++) {
    const t = 0.1 + ring * 0.112;
    c.beginPath();
    HOLDS.forEach((hold, i) => {
      const a = between(HUB, hold, t),
        b = between(HUB, HOLDS[(i + 1) % HOLDS.length], t);
      const sag = between(between(a, b, 0.5), HUB, 0.17);
      if (!i) c.moveTo(...a);
      c.quadraticCurveTo(...sag, ...b);
      if (r() < 0.55)
        dew.push(between(between(a, sag, 0.5), between(sag, b, 0.5), r()));
    });
    thread(c, 1.3);
  }
  for (const [x, y] of dew) {
    const s = 2 + r() * 2;
    bloom(c, x, y, s * 2.4, s * 2.4, GARDEN.moonGlow, 0.5);
    c.beginPath();
    c.arc(x, y, s, 0, Math.PI * 2);
    c.fillStyle = css(GARDEN.moon);
    c.fill();
  }
  spider(c, 236, 176);
}

/** Its owner, pleased with the place. */
function spider(c: Ctx, x: number, y: number) {
  const dark = hex("#2a2344");
  c.lineCap = "round";
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const lift = -14 + i * 9;
      c.beginPath();
      c.moveTo(x + side * 7, y + i * 2);
      c.quadraticCurveTo(
        x + side * 19,
        y + lift - 9,
        x + side * 23,
        y + lift + 7,
      );
      rod(c, 3.6, css(GARDEN.moonGlow, 0.8));
      c.beginPath();
      c.moveTo(x + side * 7, y + i * 2);
      c.quadraticCurveTo(
        x + side * 19,
        y + lift - 9,
        x + side * 23,
        y + lift + 7,
      );
      rod(c, 2.2, css(dark));
    }
  const ball = c.createRadialGradient(x - 5, y - 4, 1, x, y + 3, 17);
  ball.addColorStop(0, css(mix(dark, GARDEN.lanterns[4], 0.7)));
  ball.addColorStop(1, css(dark));
  c.beginPath();
  c.ellipse(x, y + 3, 13, 14, 0, 0, Math.PI * 2);
  c.fillStyle = ball;
  c.fill();
  c.lineWidth = pen(1);
  c.strokeStyle = css(GARDEN.moonGlow, 0.8);
  c.stroke();
  for (const side of [-1, 1]) {
    c.beginPath();
    c.arc(x + side * 4.6, y, 3.6, 0, Math.PI * 2);
    c.fillStyle = css([255, 255, 255]);
    c.fill();
    c.beginPath();
    c.arc(x + side * 4.2, y + 0.6, 1.8, 0, Math.PI * 2);
    c.fillStyle = css(dark);
    c.fill();
  }
  c.beginPath();
  c.arc(x, y + 6, 3.4, 0.2, Math.PI - 0.2);
  rod(c, 1.4, css(GARDEN.moonGlow));
}

const OAR = { w: 120, h: 520 };
/** Blade up, its handle down in the boat. */
function oarShape(c: Ctx) {
  c.beginPath();
  c.moveTo(50, 512);
  c.lineTo(50, 214);
  c.bezierCurveTo(50, 190, 28, 176, 26, 140);
  c.lineTo(28, 40);
  c.bezierCurveTo(30, 14, 90, 14, 92, 40);
  c.lineTo(94, 140);
  c.bezierCurveTo(92, 176, 70, 190, 70, 214);
  c.lineTo(70, 512);
  c.closePath();
}

/** The oar grown over with `skin(x, y)`, lit from the left. */
function oar(c: Ctx, skin: (x: number, y: number) => RGB) {
  oarShape(c);
  grain(c, { x: 0, y: 0, ...OAR }, 1, (x, y) => [
    ...tone(skin(x, y), 0.18 - clamp01((x - 26) / 68) * 0.42),
    255,
  ]);
  oarShape(c);
  ink(c, 2.6, 0.88);
  // The blade's spine, and the collar that sits in the rowlock.
  c.beginPath();
  c.moveTo(60, 200);
  c.lineTo(60, 62);
  ink(c, 1.6, 0.5);
}

function wooden(c: Ctx) {
  oar(c, (x, y) => {
    const ring = fbm(x / 5, y / 60, 6, 4);
    return tone(mix(GARDEN.timberLit, GARDEN.barkLit, ring), 0.12);
  });
  c.beginPath();
  c.roundRect(44, 326, 32, 34, 5);
  c.fillStyle = css(GARDEN.bronze);
  c.fill();
  ink(c, 2, 0.85);
}

function ofInk(c: Ctx) {
  const { light, mid, dark } = creaturePalette.shadopus;
  const [pale, skin, deep] = [hex(light), hex(mid), hex(dark)];
  oar(c, (x, y) =>
    tone(
      mix(skin, fbm(x / 22, y / 26, 9, 3) > 0.55 ? pale : deep, 0.28),
      (fbm(x / 9, y / 9, 19, 2) - 0.5) * 0.2,
    ),
  );
  // Suckers down its handle; two shut eyes on its blade, trying hard.
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    c.arc(60, 246 + i * 34, 5.4 - i * 0.2, 0, Math.PI * 2);
    c.fillStyle = css(pale, 0.9);
    c.fill();
    ink(c, 1.2, 0.6);
  }
  for (const x of [44, 76]) {
    c.beginPath();
    c.moveTo(x - 9, 96);
    c.quadraticCurveTo(x, 105, x + 9, 96);
    ink(c, 3, 0.9);
  }
}

const moonlit = (daylight: (c: Ctx) => void): ScenePicture => {
  const scene = { ...OAR, daylight, moon: () => 1.35 };
  return { ...OAR, paint: (c) => void paintMoonlit(c, scene) };
};

export const WAITING: Record<string, ScenePicture> = {
  "gardens-web": { ...WEB, paint: web },
  "gardens-oar": moonlit(wooden),
  "gardens-oar-ink": moonlit(ofInk),
};
