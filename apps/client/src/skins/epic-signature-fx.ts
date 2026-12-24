import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import type { FxContext, FxShape } from "./skin-fx";
import { fxGroundY } from "./fx-ground";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { groundHalfRing } from "./ground-arc";
import { auraTurn } from "./aura-turn";
import { fadeInOut, riseThenThin, smoothstep } from "../animation/fade-curves";
import { mixColour } from "../animation/colour-cycle";
import { drawLegendProp } from "./legend-props";
import { faceBox, faceGuard, HEAD_RADIUS } from "./face-guard";

/**
 * Signature effects for the Legendary skins: each Nova Vanguard suit and
 * each Sky Pirates captain has its own motif tied to its champion (Voltkit's
 * pulse chevrons or storm compass, Sunbara's rising dawn or shoulder parrot,
 * Mystowl's star chart or treasure map...), summoned by its ultimate rather
 * than worn all the time, plus idle light on the suit, a movement trail, and
 * a landing and a victory: Nova's hero landing and star fan, the pirates'
 * anchor drop and treasure chest. Epics keep the small glint every Epic has.
 *
 * Budget: every motif draws on the rig's two existing Graphics layers (no
 * scene objects). With `ambient` off (Low, or past the two-fighter battle
 * cap) it draws a compact version within 20 Graphics calls and emits
 * no idle particles; with it on, at most 40 calls and a few particles a
 * second. An ultimate also throws one small burst in its own shape. Nothing changes hitboxes, sizes or timing, and motifs
 * stay off the face: beside, behind, above the head or on the ground.
 */
type G = Phaser.GameObjects.Graphics;
export interface Frame {
  ctx: FxContext;
  g: G;
  under: G;
  /** Feet line of the rig, chest and ground (the shadow's line). */
  x: number;
  y: number;
  body: number;
  chest: number;
  ground: number;
  /** Head top, and the head's centre and radius as drawn. */
  headX: number;
  headY: number;
  headCY: number;
  headR: number;
  /** Motif unit in pixels. */
  s: number;
  t: number;
  /** Facing: across the screen and toward the camera. */
  fx: number;
  fy: number;
  full: boolean;
  /** 1 normally; up to 1.7 while an ultimate swells the motif. */
  boost: number;
  c: number;
  h: number;
}
export interface Signature {
  name: string;
  c: number;
  h: number;
  /** The particle its ultimate burst throws. */
  burst: FxShape;
  draw: (f: Frame) => void;
}

// ---- Small shapes (1–6 Graphics calls each). ----
const TAU = Math.PI * 2;
const wave = (k: number) => 0.5 + 0.5 * Math.sin(k * TAU);
const orbit = (
  f: Frame,
  i: number,
  n: number,
  period: number,
  rx: number,
  ry: number,
  dy: number,
) => {
  const a = (f.t / period) * TAU + (i / n) * TAU;
  return {
    x: f.x + Math.cos(a) * rx * f.s * f.boost,
    y: f.body + dy * f.s + Math.sin(a) * ry * f.s * f.boost,
    front: Math.sin(a) > 0,
    a,
  };
};
const on = (f: Frame, front: boolean) => (front ? f.g : f.under);
const dot = (g: G, x: number, y: number, r: number, c: number, a = 1) =>
  g.fillStyle(c, a).fillCircle(x, y, r);
const glowDot = (g: G, x: number, y: number, r: number, c: number, a = 1) =>
  g
    .fillStyle(c, 0.25 * a)
    .fillCircle(x, y, r * 2.2)
    .fillStyle(c, a)
    .fillCircle(x, y, r)
    .fillStyle(0xffffff, 0.85 * a)
    .fillCircle(x - r * 0.3, y - r * 0.3, r * 0.4);
const sparkle = (g: G, x: number, y: number, s: number, c: number, a = 1) =>
  g
    .fillStyle(c, a)
    .fillTriangle(x - s * 0.35, y, x + s * 0.35, y, x, y - s * 1.3)
    .fillTriangle(x - s * 0.35, y, x + s * 0.35, y, x, y + s * 1.3)
    .fillTriangle(x, y - s * 0.35, x, y + s * 0.35, x - s * 1.3, y)
    .fillTriangle(x, y - s * 0.35, x, y + s * 0.35, x + s * 1.3, y);
const poly = (
  cx: number,
  cy: number,
  r: number,
  n: number,
  rot: number,
  squash = 1,
) =>
  Array.from({ length: n }, (_, i) => {
    const a = rot + (i / n) * TAU;
    return { x: cx + Math.cos(a) * r * squash, y: cy + Math.sin(a) * r };
  });
/** A curve sampled from a function of u in [0, 1]. */
const curve = (n: number, fn: (u: number) => { x: number; y: number }) =>
  Array.from({ length: n + 1 }, (_, i) => fn(i / n));
/** A flat ring on the ground plane round (x, y): its far half behind the
 * fighter, its near half in front, closed up at the sides (ground-arc.ts). */
const flatRing = (
  f: Frame,
  x: number,
  y: number,
  rx: number,
  ry: number,
  c: number,
  a: number,
  lw: number,
  segs = 10,
) => {
  for (const front of [false, true])
    on(f, front)
      .lineStyle(lw, c, a)
      .strokePoints(groundHalfRing(x, y, rx, ry, front, segs));
};
/** A ground ellipse centred on the feet, wholly behind the fighter. */
const groundEllipse = (
  f: Frame,
  w: number,
  c: number,
  a: number,
  lw = 1.4,
  x = f.x,
) =>
  f.under
    .lineStyle(lw * f.s, c, a)
    .strokeEllipse(x, f.ground, w * f.s * f.boost, w * 0.32 * f.s * f.boost);

// ---- Nova Vanguard: hero energy, emblems and power rings. ----
const vanguard: Record<CharacterId, Signature> = {
  voltkit: {
    name: "Pulse chevrons",
    c: 0x7ff3ff,
    h: 0xfff07a,
    burst: "spark",
    draw: (f) => {
      // Energy chevrons climb above the head like a charging meter.
      for (let i = 0; i < (f.full ? 3 : 2); i++) {
        const k = (f.t / 1100 + i / 3) % 1;
        const y = f.headY - 2 * f.s - k * 26 * f.s;
        const w = 10 * f.s * f.boost;
        f.g
          .lineStyle(2.4 * f.s, i % 2 ? f.h : f.c, Math.sin(k * Math.PI))
          .strokePoints([
            { x: f.headX - w, y: y + 5 * f.s },
            { x: f.headX, y },
            { x: f.headX + w, y: y + 5 * f.s },
          ]);
      }
    },
  },
  cindrake: {
    name: "Solar halo",
    c: 0xffb347,
    h: 0xfff0a0,
    burst: "spark",
    draw: (f) => {
      // A ring of sun rays turns behind the head.
      const n = f.full ? 14 : 10;
      const r = f.headR + 4 * f.s * f.boost;
      for (let i = 0; i < n; i++) {
        const a = f.t / 2400 + (i / n) * TAU;
        const len = (i % 2 ? 5 : 9) * f.s * f.boost;
        f.under
          .lineStyle(2 * f.s, i % 2 ? f.h : f.c, 0.85)
          .lineBetween(
            f.headX + Math.cos(a) * r,
            f.headCY + Math.sin(a) * r,
            f.headX + Math.cos(a) * (r + len),
            f.headCY + Math.sin(a) * (r + len),
          );
      }
    },
  },
  tidefin: {
    name: "Riptide crescent",
    c: 0x5ff0ff,
    h: 0xffffff,
    burst: "bubble",
    draw: (f) => {
      // A crescent of water circles it like a spinning blade.
      const o = orbit(f, 0, 1, 1600, 36, 10, 0);
      const g = on(f, o.front);
      const r = 11 * f.s * f.boost;
      g.lineStyle(3.6 * f.s, f.c, 0.9)
        .beginPath()
        .arc(o.x, o.y, r, o.a + 1.2, o.a + 3.6)
        .strokePath();
      g.lineStyle(1.2 * f.s, f.h, 0.9)
        .beginPath()
        .arc(o.x, o.y, r - 1.8 * f.s, o.a + 1.6, o.a + 3.2)
        .strokePath();
      if (f.full)
        dot(
          g,
          o.x + Math.cos(o.a + 2.4) * r,
          o.y + Math.sin(o.a + 2.4) * r,
          1.4 * f.s,
          f.h,
        );
    },
  },
  auralynx: {
    name: "Prism panels",
    c: 0xbfa8ff,
    h: 0xffffff,
    burst: "star",
    draw: (f) => {
      // Hexagonal shield panels orbit, flaring as they pass in front.
      for (let i = 0; i < 3; i++) {
        const o = orbit(f, i, 3, 3800, 34, 10, -6);
        const g = on(f, o.front);
        const pts = poly(
          o.x,
          o.y,
          5 * f.s * f.boost,
          6,
          Math.PI / 6,
          0.4 + 0.6 * Math.abs(Math.cos(o.a)),
        );
        g.fillStyle(f.c, o.front ? 0.35 : 0.18).fillPoints(pts, true);
        g.lineStyle(1.2 * f.s, f.h, o.front ? 0.95 : 0.5).strokePoints(
          pts,
          true,
        );
      }
    },
  },
  lumoth: {
    name: "Lumen beacons",
    c: 0xfff3b0,
    h: 0xa6ffd9,
    burst: "star",
    draw: (f) => {
      // Two beacon orbs orbit the wings; each pulses a ray downward.
      for (let i = 0; i < 2; i++) {
        const o = orbit(f, i, 2, 3000, 36, 9, -12);
        const g = on(f, o.front);
        const k = wave(f.t / 900 + i / 2);
        if (f.full)
          g.lineStyle(1 * f.s, f.c, 0.35 * k).lineBetween(
            o.x,
            o.y,
            o.x,
            f.ground,
          );
        glowDot(g, o.x, o.y, (2 + k) * f.s * f.boost, i ? f.h : f.c);
      }
    },
  },
  mystowl: {
    name: "Living star chart",
    c: 0xd6e8ff,
    h: 0xffe19a,
    burst: "star",
    draw: (f) => {
      // A constellation behind it turns slowly, its stars twinkling.
      const n = f.full ? 6 : 4;
      const pts = poly(
        f.x,
        f.headCY,
        f.headR + 10 * f.s * f.boost,
        n,
        f.t / 6000,
      ).map((p, i) => ({
        x: p.x + (i % 2 ? 4 : -3) * f.s,
        y: p.y + (i % 3) * 3 * f.s,
      }));
      f.under.lineStyle(0.8 * f.s, f.c, 0.4).strokePoints(pts, false);
      pts.forEach((p, i) => {
        const r = (1.4 + 0.8 * wave(f.t / 1200 + i / n)) * f.s;
        if (f.full) sparkle(f.under, p.x, p.y, r, i % 2 ? f.h : f.c, 0.9);
        else dot(f.under, p.x, p.y, r * 0.7, i % 2 ? f.h : f.c, 0.9);
      });
    },
  },
  terradon: {
    name: "Bulwark ring",
    c: 0x9fe08a,
    h: 0xedcf94,
    burst: "leaf",
    draw: (f) => {
      // A hex-plated power ring turns on the ground round the shell.
      groundEllipse(f, 76, f.c, 0.6, 1.6);
      const n = f.full ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const a = f.t / 3000 + (i / n) * TAU;
        const x = f.x + Math.cos(a) * 38 * f.s * f.boost,
          y = f.ground + Math.sin(a) * 12.2 * f.s * f.boost;
        on(f, Math.sin(a) > 0)
          .fillStyle(f.h, 0.85)
          .fillPoints(poly(x, y, 2.6 * f.s, 6, 0), true);
      }
    },
  },
  duskveil: {
    name: "Echo waves",
    c: 0xb8a8ff,
    h: 0xfff0b0,
    burst: "ring",
    draw: (f) => {
      // Echo rings pulse out from the hood, stretched wide like sound.
      const n = f.full ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const k = (f.t / 1800 + i / n) % 1;
        const r = f.headR + k * 24 * f.s * f.boost;
        f.under
          .lineStyle(1.4 * f.s, i ? f.c : f.h, 0.7 * (1 - k))
          .strokeEllipse(f.headX, f.headCY, r * 2.2, r * 1.4);
      }
    },
  },
  coilemur: {
    name: "Flux rings",
    c: 0x7ff3ff,
    h: 0xffd65b,
    burst: "spark",
    draw: (f) => {
      // Two induction rings slide up and down the body, out of step.
      for (let i = 0; i < 2; i++) {
        const k = wave(f.t / 1400 + i / 2);
        const y = f.ground - 6 * f.s - k * 36 * f.s;
        const rx = (20 - k * 4) * f.s * f.boost;
        flatRing(f, f.x, y, rx, rx * 0.2, i ? f.h : f.c, 0.9, 1.8 * f.s, 6);
      }
    },
  },
  pyranda: {
    name: "Medic cross",
    c: 0xffffff,
    h: 0xff6a7a,
    burst: "dot",
    draw: (f) => {
      // A medic's cross hovers overhead, beating like a heart.
      const k = wave(f.t / 1000);
      const s = (4 + k * 1.2) * f.s * f.boost;
      const cy = f.headY - 16 * f.s;
      f.g.fillStyle(f.h, 0.3).fillCircle(f.headX, cy, s * 2.2);
      f.g
        .fillStyle(f.c, 0.95)
        .fillRect(f.headX - s * 0.4, cy - s * 1.2, s * 0.8, s * 2.4)
        .fillRect(f.headX - s * 1.2, cy - s * 0.4, s * 2.4, s * 0.8);
      if (f.full && f.ctx.chance(2, f.ctx.dt))
        f.ctx.emit({
          x: f.x + (Math.random() - 0.5) * 40 * f.s,
          y: f.body,
          vx: 0,
          vy: -24,
          life: 0.9,
          size: 1.8 * f.s,
          color: f.h,
          shape: "dot",
        });
    },
  },
  glacelle: {
    name: "Frost lattice",
    c: 0xd6f4ff,
    h: 0xffffff,
    burst: "flake",
    draw: (f) => {
      // A large snowflake glyph turns slowly behind her head.
      const cx = f.headX,
        cy = f.headCY;
      const r = f.headR + 14 * f.s * f.boost;
      const a0 = f.t / 4000;
      for (let i = 0; i < 6; i++) {
        const a = a0 + (i / 6) * TAU;
        const ex = cx + Math.cos(a) * r,
          ey = cy + Math.sin(a) * r;
        const bx = cx + Math.cos(a) * (r - 8 * f.s),
          by = cy + Math.sin(a) * (r - 8 * f.s);
        f.under
          .lineStyle(1.6 * f.s, f.c, 0.7)
          .lineBetween(
            bx - Math.cos(a) * 6 * f.s,
            by - Math.sin(a) * 6 * f.s,
            ex,
            ey,
          );
        if (f.full)
          f.under
            .lineBetween(
              bx,
              by,
              bx + Math.cos(a + 0.8) * 5 * f.s,
              by + Math.sin(a + 0.8) * 5 * f.s,
            )
            .lineBetween(
              bx,
              by,
              bx + Math.cos(a - 0.8) * 5 * f.s,
              by + Math.sin(a - 0.8) * 5 * f.s,
            );
      }
    },
  },
  halcyra: {
    name: "Gale vortex",
    c: 0xbff6ff,
    h: 0xffffff,
    burst: "ray",
    draw: (f) => {
      // Wind loops spiral up round her, narrowing as they rise.
      const n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const k = (f.t / 1300 + i / n) % 1;
        const y = f.ground - 4 * f.s - k * 54 * f.s;
        const rx = (34 - k * 12) * f.s * f.boost;
        const a = f.t / 200 + i;
        const pts = curve(6, (u) => {
          const ang = a + u * 2.4;
          return {
            x: f.x + Math.cos(ang) * rx,
            y: y + Math.sin(ang) * rx * 0.28,
          };
        });
        on(f, Math.sin(a + 1.2) > 0)
          .lineStyle(1.6 * f.s, i % 2 ? f.h : f.c, 0.8 * Math.sin(k * Math.PI))
          .strokePoints(pts);
      }
    },
  },
  sunbara: {
    name: "Rising dawn",
    c: 0xffc84d,
    h: 0xfff3c0,
    burst: "star",
    draw: (f) => {
      // A dawn sun rises behind it, rays turning slowly.
      const r = f.headR + 6 * f.s * f.boost;
      const cy = f.headCY + f.headR * 0.4;
      f.under
        .fillStyle(f.c, 0.28)
        .slice(f.x, cy, r, Math.PI, TAU, false)
        .fillPath();
      const n = f.full ? 9 : 7;
      for (let i = 0; i < n; i++) {
        const a =
          Math.PI + ((i + 0.5) / n) * Math.PI + Math.sin(f.t / 1500) * 0.08;
        f.under
          .lineStyle(2 * f.s, f.h, 0.8)
          .lineBetween(
            f.x + Math.cos(a) * (r + 3 * f.s),
            cy + Math.sin(a) * (r + 3 * f.s),
            f.x + Math.cos(a) * (r + 11 * f.s),
            cy + Math.sin(a) * (r + 11 * f.s),
          );
      }
    },
  },
  astrabun: {
    name: "Orbiting comet",
    c: 0xa8e8ff,
    h: 0xffffff,
    burst: "star",
    draw: (f) => {
      // A little comet orbits, its tail streaming behind.
      const o = orbit(f, 0, 1, 2200, 36, 11, -6);
      const tail = curve(f.full ? 6 : 4, (u) => {
        const p = orbit({ ...f, t: f.t - u * 260 }, 0, 1, 2200, 36, 11, -6);
        return { x: p.x, y: p.y };
      });
      const g = on(f, o.front);
      g.lineStyle(3 * f.s, f.c, 0.45).strokePoints(tail);
      sparkle(g, o.x, o.y, 2.6 * f.s * f.boost, f.h);
    },
  },
  wombolder: {
    name: "Quake pulse",
    c: 0xffb347,
    h: 0xedcf94,
    burst: "pebble",
    draw: (f) => {
      // Cracks glow on the ground and a shock ring rolls out on each pulse.
      const k = (f.t / 1600) % 1;
      const glow = 1 - k;
      for (let i = 0; i < (f.full ? 6 : 4); i++) {
        const a = (i / 6) * TAU + 0.5;
        const r = 30 * f.s;
        f.under.lineStyle(1.8 * f.s, f.c, 0.35 + 0.5 * glow).strokePoints([
          {
            x: f.x + Math.cos(a) * 10 * f.s,
            y: f.ground + Math.sin(a) * 3.2 * f.s,
          },
          {
            x: f.x + Math.cos(a + 0.2) * r * 0.6,
            y: f.ground + Math.sin(a + 0.2) * r * 0.2,
          },
          { x: f.x + Math.cos(a) * r, y: f.ground + Math.sin(a) * r * 0.32 },
        ]);
      }
      groundEllipse(f, 34 + k * 50, f.h, 0.6 * glow, 1.8);
    },
  },
  shadopus: {
    name: "Oracle eye",
    c: 0xc9a8ff,
    h: 0xffe19a,
    burst: "star",
    draw: (f) => {
      // An oracle's eye glyph opens and closes above, rays round it.
      const cy = f.headY - 18 * f.s;
      const open = Math.min(1, Math.abs(Math.sin(f.t / 1400)) * 1.6);
      const w = 10 * f.s * f.boost;
      f.g
        .lineStyle(1.4 * f.s, f.c, 0.95)
        .strokeEllipse(f.headX, cy, w * 2, w * 0.9 * open + 0.6 * f.s);
      dot(f.g, f.headX, cy, 2.2 * f.s * open, f.h);
      if (f.full)
        for (const a of [-2.2, -1.57, -0.94])
          f.g
            .lineStyle(1 * f.s, f.c, 0.6)
            .lineBetween(
              f.headX + Math.cos(a) * w * 0.9,
              cy + Math.sin(a) * w * 0.7,
              f.headX + Math.cos(a) * w * 1.3,
              cy + Math.sin(a) * w * 1.1,
            );
    },
  },
  pangrove: {
    name: "Briar circle",
    c: 0x6fcf7a,
    h: 0xff8fb8,
    burst: "leaf",
    draw: (f) => {
      // A thorned vine circles the waist, a rose blooming where it passes.
      const half = (front: boolean) =>
        curve(f.full ? 14 : 9, (u) => {
          const a = (front ? 0 : Math.PI) + u * Math.PI + f.t / 3000;
          const r = (31 + (Math.round(u * 14) % 2) * 2.4) * f.s * f.boost;
          return {
            x: f.x + Math.cos(a) * r,
            y: f.body + 6 * f.s + Math.sin(a) * r * 0.3,
          };
        });
      f.under.lineStyle(1.6 * f.s, f.c, 0.85).strokePoints(half(false));
      f.g.lineStyle(1.6 * f.s, f.c, 0.95).strokePoints(half(true));
      const o = orbit(f, 0, 1, 3000, 32, 9.6, 6);
      glowDot(on(f, o.front), o.x, o.y, 2 * f.s, f.h);
    },
  },
  mossloth: {
    name: "Cloud cushions",
    c: 0xf4f8ff,
    h: 0xc8e0ff,
    burst: "puff",
    draw: (f) => {
      // Little clouds drift round it slowly.
      const n = f.full ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const o = orbit(f, i, n, 6000, 36, 9, -14);
        const g = on(f, o.front);
        const r = 4 * f.s * f.boost;
        g.fillStyle(i % 2 ? f.h : f.c, o.front ? 0.95 : 0.6)
          .fillCircle(o.x - r, o.y, r)
          .fillCircle(o.x + r, o.y, r * 0.9)
          .fillCircle(o.x, o.y - r * 0.6, r * 1.2);
      }
    },
  },
};

// ---- Sky Pirates: a crew of sky-pirate captains, each with their own kit.
const pirates: Record<CharacterId, Signature> = {
  voltkit: {
    name: "Storm compass",
    c: 0xffd65b,
    h: 0x7ff3ff,
    burst: "spark",
    draw: (f) => {
      // A brass compass hovers by the head; its needle swings and crackles.
      const cx = f.headX + f.headR + 6 * f.s,
        cy = f.headCY + Math.sin(f.t / 700) * 2 * f.s;
      const r = 6 * f.s * f.boost;
      f.g
        .fillStyle(0xfff6e0, 1)
        .fillCircle(cx, cy, r)
        .lineStyle(1.6 * f.s, 0xc89a3a, 1)
        .strokeCircle(cx, cy, r);
      const a = Math.sin(f.t / 260) * 1.2 + f.t / 900;
      f.g
        .fillStyle(0xd8323a, 1)
        .fillTriangle(
          cx + Math.cos(a) * r * 0.8,
          cy + Math.sin(a) * r * 0.8,
          cx + Math.cos(a + 1.6) * 1.4 * f.s,
          cy + Math.sin(a + 1.6) * 1.4 * f.s,
          cx + Math.cos(a - 1.6) * 1.4 * f.s,
          cy + Math.sin(a - 1.6) * 1.4 * f.s,
        );
      if (f.full && (f.t / 450) % 1 < 0.15)
        sparkle(f.g, cx + r, cy - r, 2 * f.s, f.h);
    },
  },
  cindrake: {
    name: "Ship lantern",
    c: 0xffb347,
    h: 0xfff0a0,
    burst: "spark",
    draw: (f) => {
      // A ship's lantern swings from a hook at its side, its flame flickering.
      const side = f.fx > 0.3 ? -1 : 1;
      const px = f.x + side * 30 * f.s,
        py = f.headCY;
      const a = Math.sin(f.t / 600) * 0.35;
      const lx = px + Math.sin(a) * 12 * f.s,
        ly = py + Math.cos(a) * 12 * f.s;
      const s = f.s * f.boost;
      f.g.lineStyle(1 * f.s, 0x3a2a1c, 0.9).lineBetween(px, py, lx, ly - 5 * s);
      f.g
        .fillStyle(f.c, 0.25 + 0.1 * wave(f.t / 120))
        .fillCircle(lx, ly, 9 * s);
      f.g
        .fillStyle(0x3a2a1c, 1)
        .fillRect(lx - 4 * s, ly - 6 * s, 8 * s, 2 * s)
        .fillRect(lx - 4 * s, ly + 4 * s, 8 * s, 2 * s);
      f.g.fillStyle(f.h, 0.9).fillRect(lx - 3 * s, ly - 4 * s, 6 * s, 8 * s);
      f.g
        .fillStyle(f.c, 1)
        .fillEllipse(lx, ly + 0.5 * s, 2.6 * s, (4 + Math.sin(f.t / 90)) * s);
    },
  },
  tidefin: {
    name: "Ship's wheel",
    c: 0x9a6a3a,
    h: 0xe6c46a,
    burst: "coin",
    draw: (f) => {
      // A ship's wheel turns slowly behind the admiral.
      const r = (f.headR + 4 * f.s) * f.boost;
      const cx = f.x,
        cy = f.body - 6 * f.s;
      const a0 = Math.sin(f.t / 2000) * 0.8;
      const n = f.full ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * TAU;
        f.under
          .lineStyle(2.2 * f.s, f.c, 0.95)
          .lineBetween(
            cx,
            cy,
            cx + Math.cos(a) * (r + 6 * f.s),
            cy + Math.sin(a) * (r + 6 * f.s),
          );
        if (f.full)
          dot(
            f.under,
            cx + Math.cos(a) * (r + 6 * f.s),
            cy + Math.sin(a) * (r + 6 * f.s),
            2 * f.s,
            f.c,
          );
      }
      f.under.lineStyle(3 * f.s, f.c, 0.95).strokeCircle(cx, cy, r);
      f.under.lineStyle(1 * f.s, f.h, 0.9).strokeCircle(cx, cy, r - 2 * f.s);
    },
  },
  auralynx: {
    name: "Spyglass glint",
    c: 0xe6c46a,
    h: 0xffffff,
    burst: "star",
    draw: (f) => {
      // A brass spyglass hovers by the head, its lens catching the light.
      const side = f.fx < -0.3 ? -1 : 1;
      const sx = f.headX + side * (f.headR + 2 * f.s),
        sy = f.headY + Math.sin(f.t / 800) * 2 * f.s;
      const s = f.s * f.boost;
      const ex = sx + side * 16 * s,
        ey = sy - 6 * s;
      f.g.lineStyle(5 * s, 0x6a4a2a, 1).lineBetween(sx, sy, ex, ey);
      f.g
        .lineStyle(3.4 * s, f.c, 1)
        .lineBetween(sx + side * 6 * s, sy - 2.2 * s, ex, ey);
      f.g.fillStyle(0xbfe8ff, 1).fillCircle(ex, ey, 2.4 * s);
      if ((f.t / 1600) % 1 < 0.2) {
        const glint = Math.sin((((f.t / 1600) % 1) / 0.2) * Math.PI);
        sparkle(f.g, ex, ey, (2.4 + 2 * glint) * f.s, f.h, glint);
      }
    },
  },
  lumoth: {
    name: "Message in a bottle",
    c: 0xa6ffd9,
    h: 0xfff3b0,
    burst: "bubble",
    draw: (f) => {
      // A glowing bottle with a rolled message bobs round it.
      const o = orbit(f, 0, 1, 4200, 36, 9, -10);
      const g = on(f, o.front);
      const s = f.s * f.boost;
      const tilt = Math.sin(f.t / 500) * 0.5;
      g.fillStyle(f.c, 0.25).fillCircle(o.x, o.y, 8 * s);
      g.fillStyle(0x8fd9c0, 0.9).fillEllipse(o.x, o.y, 7 * s, 10 * s);
      g.fillStyle(0x9a6a3a, 1).fillRect(
        o.x - 1.5 * s + Math.sin(tilt) * 4 * s,
        o.y - 8 * s,
        3 * s,
        3 * s,
      );
      g.fillStyle(f.h, 1).fillRect(o.x - 1.6 * s, o.y - 3 * s, 3.2 * s, 6 * s);
    },
  },
  mystowl: {
    name: "Treasure map",
    c: 0xf1dfb0,
    h: 0xd8323a,
    burst: "star",
    draw: (f) => {
      // A rolled treasure map hangs open beside the quartermaster, a dotted
      // trail leading to a pulsing X.
      const side = f.fx > 0.3 ? -1 : 1;
      const s = f.s * f.boost;
      const cx = f.headX + side * (f.headR + 12 * f.s),
        cy = f.headCY + Math.sin(f.t / 900) * 1.5 * f.s;
      const w = 10 * s,
        hgt = 12 * s;
      f.g.fillStyle(f.c, 1).fillRect(cx - w, cy - hgt, w * 2, hgt * 2);
      f.g
        .fillStyle(0xc9a86a, 1)
        .fillRect(cx - w - 1.5 * s, cy - hgt - 2 * s, w * 2 + 3 * s, 3.5 * s)
        .fillRect(cx - w - 1.5 * s, cy + hgt - 1.5 * s, w * 2 + 3 * s, 3.5 * s);
      if (f.full)
        for (let i = 0; i < 4; i++)
          dot(
            f.g,
            cx - w * 0.7 + i * w * 0.38,
            cy + hgt * 0.5 - i * hgt * 0.32,
            0.9 * f.s,
            0x7a5a3a,
          );
      const k = 0.7 + 0.3 * wave(f.t / 900);
      const xs = 2.8 * s * k,
        xx = cx + w * 0.45,
        xy = cy - hgt * 0.5;
      f.g
        .lineStyle(1.8 * f.s, f.h, 1)
        .lineBetween(xx - xs, xy - xs, xx + xs, xy + xs)
        .lineBetween(xx - xs, xy + xs, xx + xs, xy - xs);
    },
  },
  terradon: {
    name: "Swinging anchor",
    c: 0x6a7a8a,
    h: 0xe6c46a,
    burst: "pebble",
    draw: (f) => {
      // An iron anchor swings on its chain at the captain's side.
      const side = f.fx > 0.3 ? -1 : 1;
      const px = f.x + side * 34 * f.s,
        py = f.headCY;
      const a = Math.sin(f.t / 900) * 0.3;
      const len = 20 * f.s;
      const ax = px + Math.sin(a) * len,
        ay = py + Math.cos(a) * len;
      const s = f.s * f.boost;
      f.g
        .lineStyle(1.2 * f.s, 0x8a8a8a, 0.9)
        .lineBetween(px, py, ax, ay - 7 * s);
      f.g
        .lineStyle(2.4 * s, f.c, 1)
        .lineBetween(ax, ay - 7 * s, ax, ay + 5 * s)
        .lineBetween(ax - 4 * s, ay - 4 * s, ax + 4 * s, ay - 4 * s);
      f.g
        .beginPath()
        .arc(ax, ay + 1 * s, 6 * s, 0.2, Math.PI - 0.2)
        .strokePath();
      f.g.lineStyle(1.6 * f.s, f.h, 1).strokeCircle(ax, ay - 8.5 * s, 1.6 * s);
    },
  },
  duskveil: {
    name: "Ghost flag",
    c: 0xd6c8ff,
    h: 0x2a2448,
    burst: "puff",
    draw: (f) => {
      // A ghostly pirate flag ripples on a pole behind the wisp.
      const side = f.fx > 0.3 ? -1 : 1;
      const px = f.x + side * 30 * f.s,
        top = f.headY - 6 * f.s;
      f.under
        .lineStyle(1.6 * f.s, 0x5a4a3a, 1)
        .lineBetween(px, top, px, f.ground);
      const w = 20 * f.s * f.boost,
        hgt = 12 * f.s * f.boost;
      const n = f.full ? 6 : 4;
      const edge = (dy: number) =>
        curve(n, (u) => ({
          x: px + side * u * w,
          y: top + dy + Math.sin(u * 4 - f.t / 220) * 2.2 * f.s * u,
        }));
      const pts = [...edge(0), ...edge(hgt).reverse()];
      f.under.fillStyle(f.h, 0.85).fillPoints(pts, true);
      f.under.lineStyle(1 * f.s, f.c, 0.8).strokePoints(pts, true);
      dot(
        f.under,
        px + side * w * 0.45,
        top + hgt * 0.45 + Math.sin(1.8 - f.t / 220) * 1 * f.s,
        2.4 * f.s,
        f.c,
        0.95,
      );
    },
  },
  coilemur: {
    name: "Rigging lasso",
    c: 0xc9a06a,
    h: 0xffffff,
    burst: "ring",
    draw: (f) => {
      // A rope lasso spins above the runner's head.
      const cy = f.headY - 10 * f.s;
      const rx = 18 * f.s * f.boost,
        ry = 5 * f.s * f.boost;
      const a = f.t / 180;
      f.g.lineStyle(2 * f.s, f.c, 1).strokeEllipse(f.headX, cy, rx * 2, ry * 2);
      f.g
        .lineStyle(2 * f.s, f.c, 1)
        .lineBetween(
          f.headX + Math.cos(a) * rx,
          cy + Math.sin(a) * ry,
          f.headX + f.headR * 0.6,
          f.headCY,
        );
      if (f.full)
        dot(
          f.g,
          f.headX + Math.cos(a) * rx,
          cy + Math.sin(a) * ry,
          1.6 * f.s,
          f.h,
        );
    },
  },
  pyranda: {
    name: "Doubloons",
    c: 0xffd65b,
    h: 0xa8823a,
    burst: "coin",
    draw: (f) => {
      // Gold doubloons circle, flipping as they go.
      const n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const o = orbit(f, i, n, 3000, 36, 10, -8);
        const g = on(f, o.front);
        const flip = Math.abs(Math.cos(f.t / 250 + i));
        const r = 3.4 * f.s * f.boost;
        g.fillStyle(f.c, o.front ? 1 : 0.6).fillEllipse(
          o.x,
          o.y,
          r * 2 * (0.2 + 0.8 * flip),
          r * 2,
        );
        g.lineStyle(0.8 * f.s, f.h, 0.9).strokeEllipse(
          o.x,
          o.y,
          r * 2 * (0.2 + 0.8 * flip),
          r * 2,
        );
      }
    },
  },
  glacelle: {
    name: "Frost sail",
    c: 0xeaf6ff,
    h: 0x7fb6e6,
    burst: "flake",
    draw: (f) => {
      // A small sail on a mast at her side billows outward in the wind.
      const side = f.fx > 0.3 ? -1 : 1;
      const mx = f.x + side * 30 * f.s,
        top = f.headY + 2 * f.s;
      const hgt = (f.ground - top) * 0.7 * f.boost;
      const belly = (10 + 5 * wave(f.t / 1400)) * f.s * f.boost;
      f.under
        .lineStyle(2 * f.s, 0x8a6a4a, 1)
        .lineBetween(mx, top - 4 * f.s, mx, f.ground);
      const pts = curve(f.full ? 8 : 5, (u) => ({
        x: mx + side * (Math.sin(u * Math.PI) * belly + 2 * f.s),
        y: top + u * hgt,
      }));
      f.under.fillStyle(f.c, 0.95).fillPoints(pts, true);
      f.under.lineStyle(1 * f.s, f.h, 0.9).strokePoints(pts, true);
      if (f.full)
        f.under
          .lineStyle(1 * f.s, f.h, 0.6)
          .lineBetween(
            mx + side * 2 * f.s,
            top + hgt * 0.5,
            mx + side * belly * 0.9,
            top + hgt * 0.5,
          );
    },
  },
  halcyra: {
    name: "Seagull wingman",
    c: 0xffffff,
    h: 0x3a3a4a,
    burst: "ray",
    draw: (f) => {
      // A seagull wheels round above the ace, flapping now and then.
      const a = (f.t / 2600) * TAU;
      const gx = f.headX + Math.cos(a) * 34 * f.s,
        gy = f.headY - 14 * f.s + Math.sin(a) * 7 * f.s;
      const flap = Math.sin(f.t / 120) * 0.6 + 0.3;
      const s = 7 * f.s * f.boost;
      const g = Math.sin(a) > 0 ? f.g : f.under;
      g.lineStyle(2 * f.s, f.c, 1).strokePoints([
        { x: gx - s, y: gy - s * flap },
        { x: gx - s * 0.4, y: gy - s * 0.1 },
        { x: gx, y: gy },
        { x: gx + s * 0.4, y: gy - s * 0.1 },
        { x: gx + s, y: gy - s * flap },
      ]);
      dot(g, gx, gy, 1 * f.s, f.h);
    },
  },
  sunbara: {
    name: "Shoulder parrot",
    c: 0x3fbf5a,
    h: 0xd8323a,
    burst: "leaf",
    draw: (f) => {
      // A parrot perches on its shoulder, bobbing and flicking a wing.
      const side = f.fx < -0.3 ? -1 : 1;
      const s = f.s * f.boost;
      const bx = f.x + side * (f.headR * 0.95),
        by = f.chest - 4 * f.s + Math.abs(Math.sin(f.t / 400)) * -2 * f.s;
      const g = f.g;
      g.fillStyle(f.c, 1).fillEllipse(bx, by, 7 * s, 10 * s);
      g.fillStyle(f.h, 1).fillCircle(bx + side * 1 * s, by - 6 * s, 3.6 * s);
      g.fillStyle(0xffd65b, 1).fillTriangle(
        bx + side * 4 * s,
        by - 6.5 * s,
        bx + side * 7 * s,
        by - 5 * s,
        bx + side * 4 * s,
        by - 4 * s,
      );
      dot(g, bx + side * 2 * s, by - 7 * s, 0.8 * s, 0x1a1a1a);
      const wing = Math.sin(f.t / 150) > 0.7 ? -0.6 : 0;
      g.fillStyle(0x2a8f45, 1).fillTriangle(
        bx - side * 2 * s,
        by - 2 * s,
        bx - side * (6 + wing * 6) * s,
        by + (4 + wing * 6) * s,
        bx,
        by + 4 * s,
      );
      g.fillStyle(0x3a7fd8, 1).fillTriangle(
        bx - 1.5 * s,
        by + 4 * s,
        bx + 1.5 * s,
        by + 4 * s,
        bx,
        by + 11 * s,
      );
    },
  },
  astrabun: {
    name: "Moon galleon",
    c: 0xfff3c4,
    h: 0x9a6a3a,
    burst: "star",
    draw: (f) => {
      // A tiny moonlit galleon sails an orbit round the bosun.
      const o = orbit(f, 0, 1, 5200, 38, 11, -6);
      const g = on(f, o.front);
      const s = f.s * f.boost;
      const dir = Math.cos(o.a + Math.PI / 2) > 0 ? 1 : -1;
      g.fillStyle(f.h, o.front ? 1 : 0.6).fillTriangle(
        o.x - 7 * s,
        o.y,
        o.x + 7 * s,
        o.y,
        o.x + dir * 5 * s,
        o.y + 3.5 * s,
      );
      g.fillRect(o.x - 5 * s, o.y - 1 * s, 10 * s, 2 * s);
      g.fillStyle(f.c, o.front ? 1 : 0.6).fillTriangle(
        o.x,
        o.y - 12 * s,
        o.x,
        o.y - 1.5 * s,
        o.x + dir * 6 * s,
        o.y - 2 * s,
      );
      g.lineStyle(0.8 * f.s, f.h, 1).lineBetween(o.x, o.y - 13 * s, o.x, o.y);
    },
  },
  wombolder: {
    name: "Cannon smoke",
    c: 0xd8d8d8,
    h: 0xffb347,
    burst: "puff",
    draw: (f) => {
      // A small deck cannon at its side booms on the beat: a flash, then smoke.
      const side = f.fx > 0.3 ? -1 : 1;
      const cx = f.x + side * 32 * f.s,
        cy = f.ground - 4 * f.s;
      const s = f.s * f.boost;
      f.under
        .fillStyle(0x3a3a44, 1)
        .fillRect(cx - 7 * s, cy - 5 * s, 12 * s, 6 * s)
        .fillCircle(cx - 4 * s, cy + 1 * s, 2.6 * s)
        .fillCircle(cx + 3 * s, cy + 1 * s, 2.6 * s);
      const k = (f.t / 1800) % 1;
      const mx = cx + side * 6 * s;
      if (k < 0.08)
        f.under.fillStyle(f.h, 0.9).fillCircle(mx, cy - 3 * s, 4 * s);
      if (k < 0.7)
        for (let i = 0; i < (f.full ? 3 : 2); i++) {
          const r = (2.4 + k * 8 + i * 1.6) * s;
          f.under
            .fillStyle(f.c, 0.6 * riseThenThin(k / 0.7, 0.1))
            .fillCircle(
              mx + side * (k * 16 + i * 4) * s,
              cy - 4 * s - k * 12 * s - i * 2 * s,
              r,
            );
        }
    },
  },
  shadopus: {
    name: "Kraken tentacle",
    c: 0x6a3a8a,
    h: 0xff8fd0,
    burst: "bubble",
    draw: (f) => {
      // A kraken's tentacle curls up from the ground behind the captain.
      const side = f.fx > 0.3 ? -1 : 1;
      const bx = f.x + side * 26 * f.s;
      const hgt = (f.ground - f.headY) * 0.75 * f.boost;
      const pts = curve(f.full ? 10 : 6, (u) => ({
        x:
          bx +
          side * Math.sin(u * 2.4 + Math.sin(f.t / 500) * 0.6) * 10 * f.s * u,
        y: f.ground - u * hgt,
      }));
      f.under.lineStyle(6 * f.s, f.c, 1).strokePoints(pts);
      f.under.lineStyle(2 * f.s, 0x9a6abf, 1).strokePoints(pts);
      if (f.full)
        for (const i of [3, 5, 7])
          if (pts[i])
            dot(f.under, pts[i].x - side * 2 * f.s, pts[i].y, 1.1 * f.s, f.h);
    },
  },
  pangrove: {
    name: "Ship's bell",
    c: 0xe6c46a,
    h: 0xffffff,
    burst: "leaf",
    draw: (f) => {
      // A brass ship's bell on a bracket swings and rings on the beat.
      const side = f.fx > 0.3 ? -1 : 1;
      const px = f.x + side * 32 * f.s,
        py = f.headCY - 2 * f.s;
      const k = (f.t / 2000) % 1;
      const swing = k < 0.4 ? Math.sin(k * 25) * 0.4 * (1 - k / 0.4) : 0;
      const s = f.s * f.boost;
      f.g
        .lineStyle(2 * f.s, 0x5a3a22, 1)
        .lineBetween(px - side * 8 * s, py, px, py);
      const bx = px + Math.sin(swing) * 6 * s,
        by = py + 7 * s;
      f.g
        .fillStyle(f.c, 1)
        .fillTriangle(
          bx - 6 * s,
          by + 5 * s,
          bx + 6 * s,
          by + 5 * s,
          bx,
          by - 6 * s,
        )
        .fillCircle(bx, by - 2 * s, 4 * s);
      f.g
        .fillStyle(0xa8823a, 1)
        .fillCircle(bx + Math.sin(swing) * 3 * s, by + 5.5 * s, 1.4 * s);
      if (f.full && k < 0.4)
        for (const d of [1, -1])
          f.g
            .lineStyle(1 * f.s, f.h, 0.8 * riseThenThin(k / 0.4))
            .beginPath()
            .arc(
              bx,
              by,
              (9 + k * 10) * s,
              d > 0 ? -0.6 : Math.PI - 0.6,
              d > 0 ? 0.6 : Math.PI + 0.6,
            )
            .strokePath();
    },
  },
  mossloth: {
    name: "Swaying hammock",
    c: 0xd9c9a0,
    h: 0x8a6a4a,
    burst: "leaf",
    draw: (f) => {
      // A rope hammock sways between two posts behind the lazy pirate.
      const w = f.headR * 1.6 * f.boost;
      const y0 = f.body - 6 * f.s;
      f.under
        .lineStyle(2.4 * f.s, f.h, 1)
        .lineBetween(f.x - w, y0 - 10 * f.s, f.x - w, f.ground)
        .lineBetween(f.x + w, y0 - 10 * f.s, f.x + w, f.ground);
      const sway = Math.sin(f.t / 900) * 4 * f.s;
      const pts = curve(f.full ? 10 : 6, (u) => ({
        x: f.x - w + u * w * 2 + sway * Math.sin(u * Math.PI),
        y: y0 - 8 * f.s + Math.sin(u * Math.PI) * 16 * f.s,
      }));
      f.under.lineStyle(5 * f.s, f.c, 0.95).strokePoints(pts);
      f.under.lineStyle(1 * f.s, f.h, 0.8).strokePoints(pts);
    },
  },
};

// ---- Hồn Việt: each champion's figure, summoned on its ultimate. ----
/** A paper lantern: body, gold caps and a warm glow. */
const lanternAt = (
  g: G,
  x: number,
  y: number,
  s: number,
  body: number,
  glow = 0xffb347,
) => {
  g.fillStyle(glow, 0.25).fillCircle(x, y, 9 * s);
  g.fillStyle(body, 1).fillEllipse(x, y, 9 * s, 11 * s);
  g.fillStyle(0xf2c14e, 1)
    .fillRect(x - 3.4 * s, y - 6.6 * s, 6.8 * s, 1.8 * s)
    .fillRect(x - 3.4 * s, y + 4.8 * s, 6.8 * s, 1.8 * s);
};
/** A five-petal flower (hoa mai, lotus seen from above). */
const bloomAt = (
  g: G,
  x: number,
  y: number,
  r: number,
  petal: number,
  heart: number,
) => {
  g.fillStyle(petal, 1);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - Math.PI / 2;
    g.fillCircle(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8);
  }
  g.fillStyle(heart, 1).fillCircle(x, y, r * 0.55);
};
/** A Đông Sơn sun: a star of n rays. */
const drumSun = (
  g: G,
  x: number,
  y: number,
  r: number,
  c: number,
  a: number,
  squash = 1,
) =>
  g.fillStyle(c, a).fillPoints(
    Array.from({ length: 28 }, (_, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI) / 14;
      const rr = i % 2 ? r * 0.4 : r;
      return { x: x + Math.cos(ang) * rr, y: y + Math.sin(ang) * rr * squash };
    }),
    true,
  );
const viet: Record<CharacterId, Signature> = {
  voltkit: {
    name: "Star lantern ring",
    c: 0xe8322a,
    h: 0xffd84a,
    burst: "star",
    draw: (f) => {
      // Star lanterns circle the head, each one glowing.
      for (let i = 0; i < (f.full ? 5 : 3); i++) {
        const o = orbit(f, i, f.full ? 5 : 3, 2600, 30, 10, -18);
        const g = on(f, o.front);
        g.fillStyle(f.h, 0.3).fillCircle(o.x, o.y, 6 * f.s);
        sparkle(g, o.x, o.y, 4 * f.s * f.boost, f.c);
      }
    },
  },
  cindrake: {
    name: "Thánh Gióng's bamboo",
    c: 0xe6c84a,
    h: 0xff8a3a,
    burst: "spark",
    draw: (f) => {
      // A stalk of golden bamboo rises behind, a fire at its top.
      const x = f.x - 22 * f.s,
        top = f.headY - 18 * f.s * f.boost;
      f.under.lineStyle(5 * f.s, f.c, 1).lineBetween(x, f.ground, x, top);
      for (let i = 1; i < 4; i++)
        f.under
          .lineStyle(1.4 * f.s, 0xa8902a, 1)
          .lineBetween(
            x - 3 * f.s,
            f.ground - (i * (f.ground - top)) / 4,
            x + 3 * f.s,
            f.ground - (i * (f.ground - top)) / 4,
          );
      f.under
        .fillStyle(f.h, 0.9)
        .fillEllipse(
          x,
          top - 4 * f.s,
          7 * f.s,
          (11 + 2 * Math.sin(f.t / 90)) * f.s,
        );
    },
  },
  tidefin: {
    name: "Floating lotus lamps",
    c: 0xff9ac0,
    h: 0xffd84a,
    burst: "bubble",
    draw: (f) => {
      // Lotus lamps drift on the ground round the fighter.
      for (let i = 0; i < (f.full ? 4 : 2); i++) {
        const o = orbit(f, i, f.full ? 4 : 2, 5200, 34, 9, 0);
        const y = f.ground + Math.sin(o.a) * 8 * f.s;
        const g = on(f, o.front);
        bloomAt(g, o.x, y, 3.4 * f.s * f.boost, f.c, f.h);
      }
    },
  },
  auralynx: {
    name: "Vovinam lotus stance",
    c: 0x2f5fb0,
    h: 0xffd84a,
    burst: "ring",
    draw: (f) => {
      // A ring of the martial art's lotus opens on the ground beneath.
      flatRing(
        f,
        f.x,
        f.ground,
        34 * f.s * f.boost,
        11 * f.s * f.boost,
        f.h,
        0.85,
        2 * f.s,
        f.full ? 12 : 6,
      );
      drumSun(f.under, f.x, f.ground, 22 * f.s * f.boost, f.c, 0.55, 0.32);
    },
  },
  lumoth: {
    name: "Hội An lantern string",
    c: 0xe8322a,
    h: 0xff8a3a,
    burst: "dot",
    draw: (f) => {
      // A string of lanterns sways above the head.
      const n = f.full ? 5 : 3;
      const w = 34 * f.s;
      const sway = Math.sin(f.t / 800) * 3 * f.s;
      f.under
        .lineStyle(0.8 * f.s, 0x5a3a22, 1)
        .strokePoints(
          curve(6, (u) => ({
            x: f.headX - w + u * 2 * w,
            y: f.headY - 10 * f.s + Math.sin(u * Math.PI) * 6 * f.s,
          })),
        );
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n;
        lanternAt(
          f.under,
          f.headX - w + u * 2 * w + sway,
          f.headY - 2 * f.s + Math.sin(u * Math.PI) * 6 * f.s,
          0.7 * f.s * f.boost,
          i % 2 ? f.c : f.h,
        );
      }
    },
  },
  mystowl: {
    name: "Quan họ hat spin",
    c: 0xe8c88a,
    h: 0xffd84a,
    burst: "confetti",
    draw: (f) => {
      // A great nón quai thao spins above, its tassels flying out.
      const y = f.headY - 12 * f.s;
      const r = 26 * f.s * f.boost;
      f.under.fillStyle(f.c, 0.95).fillEllipse(f.headX, y, r * 2, r * 0.5);
      for (let i = 0; i < (f.full ? 10 : 6); i++) {
        const a = f.t / 300 + (i / (f.full ? 10 : 6)) * TAU;
        f.under
          .lineStyle(1.2 * f.s, f.h, 0.9)
          .lineBetween(
            f.headX + Math.cos(a) * r,
            y + Math.sin(a) * r * 0.25,
            f.headX + Math.cos(a) * r * 1.2,
            y + Math.sin(a) * r * 0.3 + 6 * f.s,
          );
      }
    },
  },
  terradon: {
    name: "The returned sword",
    c: 0xcfe8ff,
    h: 0xf2c14e,
    burst: "spark",
    draw: (f) => {
      // The sword rises behind, point up, ringed by gold.
      const x = f.x + 26 * f.s,
        top = f.headY - 20 * f.s * f.boost;
      f.under.fillStyle(f.c, 0.3).fillCircle(x, top + 20 * f.s, 12 * f.s);
      f.under.lineStyle(3.4 * f.s, f.c, 1).lineBetween(x, top, x, f.body);
      f.under
        .lineStyle(2.4 * f.s, f.h, 1)
        .lineBetween(x - 6 * f.s, f.body, x + 6 * f.s, f.body);
      f.under
        .lineStyle(3 * f.s, 0x5a3a22, 1)
        .lineBetween(x, f.body, x, f.body + 8 * f.s);
    },
  },
  duskveil: {
    name: "Revolving lantern figures",
    c: 0xffb347,
    h: 0x3a2a1c,
    burst: "puff",
    draw: (f) => {
      // Paper figures of the đèn kéo quân march round in silhouette.
      for (let i = 0; i < (f.full ? 6 : 3); i++) {
        const o = orbit(f, i, f.full ? 6 : 3, 3600, 32, 9, -8);
        const g = on(f, o.front);
        g.fillStyle(f.c, 0.35).fillCircle(o.x, o.y, 7 * f.s);
        g.fillStyle(f.h, 1)
          .fillTriangle(
            o.x,
            o.y - 6 * f.s * f.boost,
            o.x - 3 * f.s,
            o.y + 4 * f.s,
            o.x + 3 * f.s,
            o.y + 4 * f.s,
          )
          .fillCircle(o.x, o.y - 6 * f.s, 1.8 * f.s);
      }
    },
  },
  coilemur: {
    name: "Monochord wave",
    c: 0x7ff3ff,
    h: 0xffffff,
    burst: "spark",
    draw: (f) => {
      // The đàn bầu's note ripples out as a glowing wave over the head.
      const w = 40 * f.s * f.boost;
      for (let j = 0; j < 2; j++)
        f.under
          .lineStyle((2 - j) * f.s, j ? f.h : f.c, 0.9)
          .strokePoints(
            curve(f.full ? 16 : 8, (u) => ({
              x: f.headX - w + u * 2 * w,
              y:
                f.headY -
                12 * f.s +
                Math.sin(u * TAU * 2 + f.t / 120) *
                  (5 - j * 2) *
                  f.s *
                  Math.sin(u * Math.PI),
            })),
          );
    },
  },
  pyranda: {
    name: "Chestnut embers",
    c: 0xff7a2a,
    h: 0x8a4a24,
    burst: "dot",
    draw: (f) => {
      // Roasting chestnuts circle, embers glowing in their split shells.
      for (let i = 0; i < (f.full ? 5 : 3); i++) {
        const o = orbit(f, i, f.full ? 5 : 3, 2400, 28, 9, -10);
        const g = on(f, o.front);
        g.fillStyle(f.h, 1).fillEllipse(
          o.x,
          o.y,
          6 * f.s * f.boost,
          5 * f.s * f.boost,
        );
        g.fillStyle(f.c, 0.6 + 0.4 * wave(f.t / 300 + i * 0.3)).fillEllipse(
          o.x,
          o.y - 1 * f.s,
          3 * f.s,
          1.4 * f.s,
        );
      }
    },
  },
  glacelle: {
    name: "Sa Pa silver rings",
    c: 0xe8f4ff,
    h: 0xffffff,
    burst: "flake",
    draw: (f) => {
      // Silver rings of the H'Mông necklace rise round the fighter like frost.
      for (let j = 0; j < 3; j++) {
        const k = (f.t / 1400 + j / 3) % 1;
        flatRing(
          f,
          f.x,
          f.body + 6 * f.s - k * 30 * f.s,
          (18 + j * 2) * f.s * f.boost,
          6 * f.s,
          f.c,
          0.9 * (1 - k),
          1.6 * f.s,
          f.full ? 10 : 6,
        );
      }
    },
  },
  halcyra: {
    name: "Lạc birds",
    c: 0x6a4a1c,
    h: 0xf2c14e,
    burst: "star",
    draw: (f) => {
      // Lạc birds of the drum fly round in a ring, beaks forward.
      for (let i = 0; i < (f.full ? 4 : 2); i++) {
        const o = orbit(f, i, f.full ? 4 : 2, 3000, 34, 10, -20);
        const g = on(f, o.front);
        const d = Math.cos(o.a + Math.PI / 2) > 0 ? 1 : -1;
        const s = f.s * f.boost;
        g.fillStyle(f.h, 1).fillTriangle(
          o.x + d * 8 * s,
          o.y,
          o.x - d * 5 * s,
          o.y - 3 * s,
          o.x - d * 5 * s,
          o.y + 3 * s,
        );
        g.fillStyle(f.c, 1).fillTriangle(
          o.x - d * 2 * s,
          o.y,
          o.x - d * 6 * s,
          o.y - 7 * s * (0.6 + 0.4 * wave(f.t / 300)),
          o.x + d * 2 * s,
          o.y,
        );
      }
    },
  },
  sunbara: {
    name: "Mai in full bloom",
    c: 0xffd84a,
    h: 0xff8a1a,
    burst: "leaf",
    draw: (f) => {
      // A great hoa mai opens behind the head.
      bloomAt(
        f.under,
        f.headX,
        f.headCY - 4 * f.s,
        14 * f.s * f.boost,
        f.c,
        f.h,
      );
    },
  },
  astrabun: {
    name: "Full moon and jade pestle",
    c: 0xffe08a,
    h: 0xf4f1f8,
    burst: "star",
    draw: (f) => {
      // The full moon rises behind, the jade rabbit's pestle beating before it.
      const x = f.headX,
        y = f.headY - 6 * f.s;
      f.under.fillStyle(f.c, 0.95).fillCircle(x, y, 20 * f.s * f.boost);
      f.under
        .fillStyle(0xf2c860, 1)
        .fillCircle(x - 7 * f.s, y - 5 * f.s, 3 * f.s)
        .fillCircle(x + 6 * f.s, y + 4 * f.s, 2.4 * f.s);
      const beat = Math.abs(Math.sin(f.t / 220)) * 6 * f.s;
      f.under
        .lineStyle(2.4 * f.s, 0x3f8a4f, 1)
        .lineBetween(
          x + 14 * f.s,
          y - 4 * f.s - beat,
          x + 22 * f.s,
          y + 10 * f.s - beat,
        );
    },
  },
  wombolder: {
    name: "Golden harvest",
    c: 0xe6c84a,
    h: 0xffe08a,
    burst: "leaf",
    draw: (f) => {
      // Stalks of ripe rice spring up round the feet, grains glinting.
      for (let i = 0; i < (f.full ? 7 : 4); i++) {
        const u = (i + 0.5) / (f.full ? 7 : 4);
        const x = f.x - 36 * f.s + u * 72 * f.s;
        const h = (14 + 6 * Math.sin(i * 1.7)) * f.s * f.boost;
        const lean = Math.sin(f.t / 700 + i) * 3 * f.s;
        f.under
          .lineStyle(1.4 * f.s, f.c, 1)
          .lineBetween(x, f.ground, x + lean, f.ground - h);
        f.under
          .fillStyle(f.h, 1)
          .fillEllipse(x + lean, f.ground - h, 3 * f.s, 6 * f.s);
      }
    },
  },
  shadopus: {
    name: "Command flags fan",
    c: 0xe8322a,
    h: 0xf2c14e,
    burst: "confetti",
    draw: (f) => {
      // The general's four flags fan out wide behind, gold-edged.
      const colors = [0x3fa04f, 0xffd84a, 0x2f6fb8, f.c];
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI / 2 + (i - 1.5) * 0.45 + Math.sin(f.t / 500) * 0.05;
        const len = 38 * f.s * f.boost;
        const bx = f.x,
          by = f.body;
        const fx = bx + Math.cos(a) * len,
          fy = by + Math.sin(a) * len;
        f.under.lineStyle(1.2 * f.s, 0x5a3a22, 1).lineBetween(bx, by, fx, fy);
        f.under
          .fillStyle(colors[i], 1)
          .fillTriangle(
            fx,
            fy,
            fx + Math.cos(a + 2.2) * 12 * f.s,
            fy + Math.sin(a + 2.2) * 12 * f.s,
            fx + Math.cos(a + Math.PI) * 14 * f.s,
            fy + Math.sin(a + Math.PI) * 14 * f.s,
          );
      }
    },
  },
  pangrove: {
    name: "Lotus pond",
    c: 0xff9ac0,
    h: 0x3f8a4f,
    burst: "leaf",
    draw: (f) => {
      // Lotus leaves spread on the ground and a flower opens among them.
      for (let i = 0; i < (f.full ? 4 : 2); i++) {
        const a = (i / (f.full ? 4 : 2)) * TAU + 0.4;
        f.under
          .fillStyle(f.h, 0.95)
          .fillEllipse(
            f.x + Math.cos(a) * 28 * f.s,
            f.ground + Math.sin(a) * 7 * f.s,
            18 * f.s * f.boost,
            6 * f.s * f.boost,
          );
      }
      bloomAt(
        f.under,
        f.x + 26 * f.s,
        f.ground - 6 * f.s,
        4 * f.s * f.boost,
        f.c,
        0xffd84a,
      );
    },
  },
  mossloth: {
    name: "Calligraphy stroke",
    c: 0x2a2a32,
    h: 0xc8323a,
    burst: "puff",
    draw: (f) => {
      // A great brushstroke of ink sweeps above, with a red seal.
      const w = 34 * f.s * f.boost;
      f.under
        .lineStyle(5 * f.s, f.c, 0.9)
        .strokePoints(
          curve(f.full ? 10 : 6, (u) => ({
            x: f.headX - w + u * 2 * w,
            y:
              f.headY -
              14 * f.s -
              Math.sin(u * Math.PI * 1.4) * 8 * f.s +
              u * 6 * f.s,
          })),
        );
      f.under
        .fillStyle(f.h, 1)
        .fillRect(f.headX + w - 2 * f.s, f.headY - 12 * f.s, 6 * f.s, 6 * f.s);
    },
  },
};

// ---- Stars & Stripes: each champion's American figure, summoned on its ultimate. ----
const RED = 0xc8323a,
  NAVY = 0x1f2f5c;
/** A five-point star as points. */
const starPts = (x: number, y: number, r: number, squash = 1, rot = 0) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + rot + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return { x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr * squash };
  });
const stars: Record<CharacterId, Signature> = {
  voltkit: {
    name: "Rocket launch",
    c: 0xf4f4f8,
    h: 0xff8a3a,
    burst: "star",
    draw: (f) => {
      // A small rocket climbs behind, its flame flickering.
      const x = f.x - 26 * f.s,
        y = f.headY - ((f.t / 8) % 30) * f.s;
      const s = f.s * f.boost;
      f.under
        .fillStyle(f.h, 0.9)
        .fillEllipse(x, y + 12 * s, 4 * s, (8 + 2 * Math.sin(f.t / 60)) * s);
      f.under.fillStyle(f.c, 1).fillEllipse(x, y, 6 * s, 16 * s);
      f.under
        .fillStyle(RED, 1)
        .fillTriangle(
          x - 3 * s,
          y - 6 * s,
          x + 3 * s,
          y - 6 * s,
          x,
          y - 11 * s,
        );
      f.under.fillStyle(NAVY, 1).fillCircle(x, y - 1 * s, 1.6 * s);
    },
  },
  cindrake: {
    name: "Checkered flag",
    c: 0x2a2a36,
    h: 0xffffff,
    burst: "spark",
    draw: (f) => {
      // A checkered flag waves on a pole behind.
      const x = f.x + 24 * f.s,
        top = f.headY - 6 * f.s;
      f.under.lineStyle(1.6 * f.s, 0x8a8a96, 1).lineBetween(x, f.body, x, top);
      const cols = f.full ? 4 : 3;
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < 3; j++) {
          const w = Math.sin(f.t / 150 + i * 0.8) * 1.5 * f.s;
          f.under
            .fillStyle((i + j) % 2 ? f.c : f.h, 1)
            .fillRect(
              x + i * 4 * f.s * f.boost,
              top + j * 4 * f.s + w,
              4 * f.s * f.boost,
              4 * f.s,
            );
        }
    },
  },
  tidefin: {
    name: "Malibu wave",
    c: 0x2f8fb0,
    h: 0xe8f8ff,
    burst: "bubble",
    draw: (f) => {
      // A curling wave rolls behind, foam on its lip.
      const w = 40 * f.s * f.boost;
      f.under
        .lineStyle(5 * f.s, f.c, 0.95)
        .strokePoints(
          curve(f.full ? 12 : 6, (u) => ({
            x: f.x - w + u * 2 * w,
            y:
              f.ground -
              6 * f.s -
              Math.sin(u * Math.PI) *
                18 *
                f.s *
                (0.8 + 0.2 * Math.sin(f.t / 300)),
          })),
        );
      f.under
        .lineStyle(2 * f.s, f.h, 0.95)
        .strokePoints(
          curve(f.full ? 12 : 6, (u) => ({
            x: f.x - w + u * 2 * w,
            y:
              f.ground -
              9 * f.s -
              Math.sin(u * Math.PI) *
                18 *
                f.s *
                (0.8 + 0.2 * Math.sin(f.t / 300)),
          })),
        );
    },
  },
  auralynx: {
    name: "Jazz notes",
    c: 0xffd84a,
    h: 0x5a2f6e,
    burst: "star",
    draw: (f) => {
      // Notes rise from the horn, swaying.
      for (let i = 0; i < (f.full ? 4 : 2); i++) {
        const k = (f.t / 1600 + i / 4) % 1;
        const x = f.x + 18 * f.s + Math.sin(k * 6 + i) * 6 * f.s,
          y = f.body - k * 50 * f.s;
        const g = f.under;
        g.fillStyle(f.c, 1 - k).fillEllipse(
          x,
          y,
          4 * f.s * f.boost,
          3 * f.s * f.boost,
        );
        g.lineStyle(1.2 * f.s, f.c, 1 - k).lineBetween(
          x + 2 * f.s,
          y,
          x + 2 * f.s,
          y - 8 * f.s,
        );
      }
    },
  },
  lumoth: {
    name: "Neon milkshake",
    c: 0xff6fae,
    h: 0x59f0ff,
    burst: "dot",
    draw: (f) => {
      // A neon sign of a milkshake buzzes behind the head.
      const x = f.headX + 26 * f.s,
        y = f.headY;
      const on = 0.7 + 0.3 * wave(f.t / 400);
      const s = f.s * f.boost;
      f.under.lineStyle(2 * f.s, f.c, on).strokePoints(
        [
          { x: x - 7 * s, y: y - 6 * s },
          { x: x + 7 * s, y: y - 6 * s },
          { x: x + 4 * s, y: y + 10 * s },
          { x: x - 4 * s, y: y + 10 * s },
        ],
        true,
      );
      f.under
        .lineStyle(1.6 * f.s, f.h, on)
        .lineBetween(x + 2 * s, y - 6 * s, x + 5 * s, y - 15 * s);
    },
  },
  mystowl: {
    name: "Liberty's torch",
    c: 0xffb347,
    h: 0x5fae9a,
    burst: "spark",
    draw: (f) => {
      // The torch is raised high behind, its flame burning.
      const x = f.x + 22 * f.s,
        top = f.headY - 14 * f.s * f.boost;
      f.under
        .lineStyle(3 * f.s, f.h, 1)
        .lineBetween(x, f.body, x, top + 8 * f.s);
      f.under
        .fillStyle(f.h, 1)
        .fillTriangle(
          x - 5 * f.s,
          top + 8 * f.s,
          x + 5 * f.s,
          top + 8 * f.s,
          x,
          top + 14 * f.s,
        );
      f.under
        .fillStyle(f.c, 0.95)
        .fillEllipse(x, top, 8 * f.s, (14 + 2 * Math.sin(f.t / 80)) * f.s);
      f.under
        .fillStyle(0xfff3a8, 1)
        .fillEllipse(x, top + 2 * f.s, 3 * f.s, 6 * f.s);
    },
  },
  terradon: {
    name: "Sheriff's star",
    c: 0xf2c14e,
    h: 0xfff3a8,
    burst: "star",
    draw: (f) => {
      // A great sheriff's star turns on the ground beneath.
      f.under
        .fillStyle(f.c, 0.8)
        .fillPoints(
          starPts(f.x, f.ground, 30 * f.s * f.boost, 0.32, f.t / 900),
          true,
        );
      f.under.fillStyle(f.h, 0.9).fillCircle(f.x, f.ground, 3 * f.s);
    },
  },
  duskveil: {
    name: "Film reel",
    c: 0x2a2a36,
    h: 0xfff3c4,
    burst: "puff",
    draw: (f) => {
      // A film reel spins behind the head.
      const x = f.headX,
        y = f.headY + 2 * f.s,
        r = 20 * f.s * f.boost;
      f.under.fillStyle(f.c, 1).fillCircle(x, y, r);
      for (let i = 0; i < 6; i++) {
        const a = f.t / 400 + (i / 6) * TAU;
        f.under
          .fillStyle(f.h, 0.85)
          .fillCircle(
            x + Math.cos(a) * r * 0.6,
            y + Math.sin(a) * r * 0.6,
            r * 0.18,
          );
      }
    },
  },
  coilemur: {
    name: "Lasso loop",
    c: 0xffe08a,
    h: 0x6a4220,
    burst: "ring",
    draw: (f) => {
      // A lasso spins overhead in a glowing loop.
      flatRing(
        f,
        f.headX,
        f.headY - 10 * f.s,
        26 * f.s * f.boost,
        8 * f.s * f.boost,
        f.c,
        0.95,
        1.8 * f.s,
        f.full ? 12 : 6,
      );
    },
  },
  pyranda: {
    name: "Fastball",
    c: 0xffffff,
    h: 0xc8323a,
    burst: "dot",
    draw: (f) => {
      // A baseball flies round in a streak, its seams red.
      const o = orbit(f, 0, 1, 900, 34, 10, -14);
      const g = on(f, o.front);
      g.lineStyle(3 * f.s, f.c, 0.4).lineBetween(
        o.x,
        o.y,
        o.x - Math.cos(o.a + Math.PI / 2) * 14 * f.s,
        o.y - Math.sin(o.a + Math.PI / 2) * 4 * f.s,
      );
      g.fillStyle(f.c, 1).fillCircle(o.x, o.y, 3.6 * f.s * f.boost);
      g.lineStyle(0.8 * f.s, f.h, 1).strokeCircle(o.x, o.y, 2.2 * f.s);
    },
  },
  glacelle: {
    name: "Northern lights",
    c: 0x7dff8a,
    h: 0xc9a3ff,
    burst: "flake",
    draw: (f) => {
      // Aurora ribbons ripple over the head.
      const w = 40 * f.s * f.boost;
      [f.c, 0x59f0ff, f.h].forEach((c, j) =>
        f.under
          .lineStyle((3 - j * 0.6) * f.s, c, 0.75)
          .strokePoints(
            curve(f.full ? 12 : 6, (u) => ({
              x: f.headX - w + u * 2 * w,
              y:
                f.headY -
                (14 + j * 5) * f.s +
                Math.sin(u * TAU + f.t / 500 + j) * 4 * f.s,
            })),
          ),
      );
    },
  },
  halcyra: {
    name: "Barnstormer loop",
    c: 0xc8323a,
    h: 0xffffff,
    burst: "star",
    draw: (f) => {
      // A biplane loops round, trailing smoke.
      const o = orbit(f, 0, 1, 2600, 38, 14, -24);
      const g = on(f, o.front);
      for (let i = 1; i < (f.full ? 6 : 3); i++) {
        const p = orbit({ ...f, t: f.t - i * 90 }, 0, 1, 2600, 38, 14, -24);
        g.fillStyle(f.h, 0.5 - i * 0.07).fillCircle(
          p.x,
          p.y,
          (1.6 + i * 0.4) * f.s,
        );
      }
      g.fillStyle(f.c, 1)
        .fillRect(
          o.x - 5 * f.s * f.boost,
          o.y - 1.4 * f.s,
          10 * f.s * f.boost,
          2.8 * f.s,
        )
        .fillRect(o.x - 1.4 * f.s, o.y - 5 * f.s, 2.8 * f.s, 10 * f.s);
    },
  },
  sunbara: {
    name: "Sparkler fountain",
    c: 0xfff3a8,
    h: 0xffb347,
    burst: "spark",
    draw: (f) => {
      // A fountain of sparkler sparks bursts above the head.
      for (let i = 0; i < (f.full ? 10 : 5); i++) {
        const a = -Math.PI / 2 + Math.sin(i * 2.3) * 0.9;
        const k = (f.t / 500 + i * 0.37) % 1;
        const r = k * 30 * f.s * f.boost;
        sparkle(
          f.under,
          f.headX + Math.cos(a) * r,
          f.headY - 6 * f.s + Math.sin(a) * r + k * k * 14 * f.s,
          2 * f.s,
          i % 2 ? f.c : f.h,
          1 - k,
        );
      }
    },
  },
  astrabun: {
    name: "Card fan",
    c: 0xf7f1e1,
    h: 0xc8323a,
    burst: "confetti",
    draw: (f) => {
      // A fan of playing cards opens behind the hat.
      for (let i = 0; i < (f.full ? 5 : 3); i++) {
        const n = f.full ? 5 : 3;
        const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.35;
        const x = f.headX + Math.cos(a) * 26 * f.s * f.boost,
          y = f.headY + 6 * f.s + Math.sin(a) * 26 * f.s * f.boost;
        f.under
          .fillStyle(f.c, 1)
          .fillRect(x - 4 * f.s, y - 6 * f.s, 8 * f.s, 12 * f.s);
        f.under
          .fillStyle(i % 2 ? f.h : 0x2a2a36, 1)
          .fillPoints(starPts(x, y, 2.4 * f.s), true);
      }
    },
  },
  wombolder: {
    name: "Spiral pass",
    c: 0x8a5a2c,
    h: 0xffffff,
    burst: "leaf",
    draw: (f) => {
      // A football spirals over in an arc.
      const k = (f.t / 1200) % 1,
        seen = fadeInOut(k, 0.08, 0.08);
      const x = f.x - 40 * f.s + k * 80 * f.s,
        y = f.headY - Math.sin(k * Math.PI) * 24 * f.s;
      f.under
        .fillStyle(f.c, seen)
        .fillEllipse(x, y, 10 * f.s * f.boost, 6 * f.s * f.boost);
      f.under
        .lineStyle(0.8 * f.s, f.h, seen)
        .lineBetween(x - 2 * f.s, y, x + 2 * f.s, y);
    },
  },
  shadopus: {
    name: "Equalizer",
    c: 0x59f0ff,
    h: 0xff4fd8,
    burst: "dot",
    draw: (f) => {
      // Equalizer bars dance behind, beat by beat.
      const n = f.full ? 7 : 4;
      for (let i = 0; i < n; i++) {
        const h =
          (6 + 14 * Math.abs(Math.sin(f.t / 180 + i * 1.3))) * f.s * f.boost;
        const x = f.x - 30 * f.s + (i / (n - 1)) * 60 * f.s;
        f.under
          .fillStyle(i % 2 ? f.c : f.h, 0.9)
          .fillRect(x - 2.4 * f.s, f.body - h, 4.8 * f.s, h);
      }
    },
  },
  pangrove: {
    name: "Pine ridge",
    c: 0x2f6a3a,
    h: 0xffd84a,
    burst: "leaf",
    draw: (f) => {
      // A ridge of pines rises behind, a campfire glow at their feet.
      for (let i = 0; i < (f.full ? 4 : 2); i++) {
        const x = f.x - 30 * f.s + i * 20 * f.s,
          h = (22 + (i % 2) * 8) * f.s * f.boost;
        f.under
          .fillStyle(f.c, 1)
          .fillTriangle(
            x - 8 * f.s,
            f.body,
            x + 8 * f.s,
            f.body,
            x,
            f.body - h,
          );
      }
      f.under
        .fillStyle(f.h, 0.4 + 0.3 * wave(f.t / 300))
        .fillCircle(f.x, f.body, 10 * f.s);
    },
  },
  mossloth: {
    name: "Flower power",
    c: 0xff6fae,
    h: 0xffd84a,
    burst: "leaf",
    draw: (f) => {
      // A ring of flowers blooms round the fighter.
      for (let i = 0; i < (f.full ? 6 : 3); i++) {
        const o = orbit(f, i, f.full ? 6 : 3, 4200, 30, 9, -6);
        bloomAt(
          on(f, o.front),
          o.x,
          o.y,
          2.6 * f.s * f.boost,
          i % 2 ? f.c : 0xc9a3ff,
          f.h,
        );
      }
    },
  },
};

// ---- Sun Dynasty: the court of a desert kingdom in gold and lapis. ----
const SAND = 0xe8d4a0,
  SUN_GOLD = 0xf2c14e,
  SUN_LAPIS = 0x2f5fb8;
const sun: Record<CharacterId, Signature> = {
  voltkit: {
    name: "Chariot wheel",
    c: SUN_GOLD,
    h: 0x3fe0d0,
    burst: "spark",
    draw: (f) => {
      // A chariot's spoked wheel rolls behind, a spark running on its rim.
      const x = f.x - 22 * f.s,
        y = f.body - 6 * f.s,
        r = 12 * f.s * f.boost,
        rot = f.t / 300,
        n = f.full ? 6 : 4;
      f.under.lineStyle(2.4 * f.s, f.c, 1).strokeCircle(x, y, r);
      f.under.lineStyle(1.2 * f.s, f.h, 0.9);
      for (let i = 0; i < n; i++) {
        const a = rot + (i / n) * TAU;
        f.under.lineBetween(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      f.under.fillStyle(f.h, 1).fillCircle(x, y, 2.2 * f.s);
      sparkle(
        f.under,
        x + Math.cos(rot * 1.7) * r,
        y + Math.sin(rot * 1.7) * r,
        2 * f.s,
        0xfff36a,
      );
    },
  },
  cindrake: {
    name: "Rising phoenix",
    c: 0xff8a1f,
    h: 0xffd84a,
    burst: "spark",
    draw: (f) => {
      // A phoenix of flame rises behind the head, beating its wings.
      const s = f.s * f.boost,
        x = f.x,
        y = f.headY - 14 * f.s - wave(f.t / 1600) * 4 * f.s,
        flap = Math.sin(f.t / 140) * 0.5;
      for (const side of [-1, 1]) {
        f.under
          .fillStyle(f.c, 0.95)
          .fillTriangle(
            x,
            y,
            x + side * 22 * s,
            y - (8 + flap * 10) * s,
            x + side * 12 * s,
            y + 4 * s,
          );
        f.under
          .fillStyle(f.h, 0.9)
          .fillTriangle(
            x,
            y + s,
            x + side * 15 * s,
            y - (3 + flap * 6) * s,
            x + side * 8 * s,
            y + 5 * s,
          );
      }
      f.under.fillStyle(f.c, 1).fillEllipse(x, y + 2 * s, 5 * s, 9 * s);
      f.under
        .fillStyle(f.h, 0.9)
        .fillTriangle(
          x - 4 * s,
          y + 6 * s,
          x + 4 * s,
          y + 6 * s,
          x,
          y + 18 * s,
        );
      f.under.fillStyle(0xfff3a8, 1).fillCircle(x, y - 5 * s, 2.4 * s);
    },
  },
  tidefin: {
    name: "River lotus",
    c: 0xff9ac0,
    h: 0x8ff0f0,
    burst: "bubble",
    draw: (f) => {
      // Lotus flowers float round the feet on a slow river ripple.
      const n = f.full ? 4 : 3;
      f.under
        .lineStyle(1 * f.s, f.h, 0.6)
        .strokeEllipse(f.x, f.ground, 64 * f.s * f.boost, 20 * f.s * f.boost);
      for (let i = 0; i < n; i++) {
        const a = (f.t / 6000) * TAU + (i / n) * TAU;
        const x = f.x + Math.cos(a) * 30 * f.s * f.boost,
          y =
            f.ground +
            Math.sin(a) * 9 * f.s * f.boost -
            2 * f.s -
            Math.sin(f.t / 400 + i) * f.s;
        const r = 1.8 * f.s;
        on(f, Math.sin(a) > 0)
          .fillStyle(f.c, 1)
          .fillCircle(x - 2 * f.s, y, r)
          .fillCircle(x + 2 * f.s, y, r)
          .fillCircle(x, y - 2 * f.s, r)
          .fillStyle(0xffd84a, 1)
          .fillCircle(x, y, r * 0.6);
      }
    },
  },
  auralynx: {
    name: "Prism obelisk",
    c: 0xc9a3ff,
    h: 0xffffff,
    burst: "star",
    draw: (f) => {
      // A crystal obelisk stands behind, prism lights turning round its tip.
      const s = f.s * f.boost,
        x = f.x + 20 * f.s,
        base = f.body + 4 * f.s,
        top = base - 40 * s;
      f.under.fillStyle(f.c, 0.85).fillPoints(
        [
          { x: x - 5 * s, y: base },
          { x: x + 5 * s, y: base },
          { x: x + 3.5 * s, y: top + 6 * s },
          { x, y: top },
          { x: x - 3.5 * s, y: top + 6 * s },
        ],
        true,
      );
      f.under
        .fillStyle(f.h, 0.5)
        .fillTriangle(x - s, base, x + s, base, x, top + 4 * s);
      const cols = [0xff6a8a, 0xffd84a, 0x7ff0a0, 0x6ab0ff, 0xc9a3ff];
      for (let i = 0; i < (f.full ? 5 : 3); i++) {
        const a = f.t / 1400 + (i / 5) * TAU;
        f.under
          .fillStyle(cols[i], 0.9)
          .fillCircle(
            x + Math.cos(a) * 9 * s,
            top + 10 * s + Math.sin(a) * 4 * s,
            1.4 * s,
          );
      }
    },
  },
  lumoth: {
    name: "Oil lamps",
    c: 0xd9a64e,
    h: 0xffd27a,
    burst: "dot",
    draw: (f) => {
      // Little oil lamps circle the keeper, their flames flickering.
      const n = f.full ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const o = orbit(f, i, n, 5200, 28, 8, -10);
        const s = f.s * f.boost;
        on(f, o.front)
          .fillStyle(f.c, 1)
          .fillEllipse(o.x, o.y, 9 * s, 4 * s)
          .fillStyle(f.h, 0.35)
          .fillCircle(o.x + 3 * s, o.y - 4 * s, 4 * s)
          .fillStyle(0xfff3c4, 1)
          .fillEllipse(
            o.x + 3 * s,
            o.y - 3.5 * s - Math.sin(f.t / 90 + i) * 0.4 * s,
            1.8 * s,
            3 * s,
          );
      }
    },
  },
  mystowl: {
    name: "Star dial",
    c: 0x5a7ad8,
    h: 0xffe08a,
    burst: "star",
    draw: (f) => {
      // A ring of the heavens turns above and behind, its stars in gold.
      const x = f.x,
        y = f.headY - 6 * f.s,
        r = 20 * f.s * f.boost,
        n = f.full ? 8 : 5;
      f.under.lineStyle(1.4 * f.s, f.c, 0.8).strokeCircle(x, y, r);
      f.under.fillStyle(f.h, 1);
      for (let i = 0; i < n; i++) {
        const a = (f.t / 5000) * TAU + (i / n) * TAU;
        f.under.fillPoints(
          starPts(x + Math.cos(a) * r, y + Math.sin(a) * r, 2.6 * f.s),
          true,
        );
      }
    },
  },
  terradon: {
    name: "Rising obelisk",
    c: SAND,
    h: SUN_GOLD,
    burst: "pebble",
    draw: (f) => {
      // A sandstone obelisk stands behind, its gold cap catching the sun.
      const s = f.s * f.boost,
        x = f.x - 24 * f.s,
        base = f.ground - 2 * f.s,
        h = 44 * s;
      f.under.fillStyle(f.c, 1).fillPoints(
        [
          { x: x - 5 * s, y: base },
          { x: x + 5 * s, y: base },
          { x: x + 3.5 * s, y: base - h },
          { x: x - 3.5 * s, y: base - h },
        ],
        true,
      );
      f.under
        .fillStyle(f.h, 1)
        .fillTriangle(
          x - 3.5 * s,
          base - h,
          x + 3.5 * s,
          base - h,
          x,
          base - h - 6 * s,
        );
      f.under
        .lineStyle(0.8 * f.s, 0x8a6446, 0.8)
        .lineBetween(x - 2 * s, base - 12 * s, x + 2 * s, base - 12 * s)
        .lineBetween(x - 1.5 * s, base - 24 * s, x + 1.5 * s, base - 24 * s);
      sparkle(
        f.under,
        x,
        base - h - 6 * s,
        2.4 * f.s * (0.6 + 0.4 * wave(f.t / 700)),
        0xffffff,
      );
    },
  },
  duskveil: {
    name: "Crescent barque",
    c: 0xd8dcf0,
    h: SUN_GOLD,
    burst: "star",
    draw: (f) => {
      // A crescent-moon boat drifts behind the head under a little sail.
      const s = f.s * f.boost,
        x = f.x + Math.sin(f.t / 1500) * 6 * f.s,
        y = f.headY - 4 * f.s,
        n = f.full ? 10 : 6;
      const hull = curve(n, (u) => ({
        x: x - 18 * s + u * 36 * s,
        y: y + Math.sin(u * Math.PI) * 8 * s,
      })).concat(
        curve(n, (u) => ({
          x: x + 18 * s - u * 36 * s,
          y: y + Math.sin((1 - u) * Math.PI) * 3 * s,
        })),
      );
      f.under.fillStyle(f.c, 0.95).fillPoints(hull, true);
      f.under
        .lineStyle(1.2 * f.s, f.h, 1)
        .lineBetween(x, y + 2 * s, x, y - 16 * s);
      f.under
        .fillStyle(f.h, 0.9)
        .fillTriangle(
          x + 1 * s,
          y - 15 * s,
          x + 1 * s,
          y,
          x + 9 * s,
          y - 2 * s,
        );
      f.under
        .fillStyle(0xffffff, 0.9)
        .fillCircle(x - 7 * s, y - 12 * s, 2.4 * s);
    },
  },
  coilemur: {
    name: "Sand-glass",
    c: 0xb8562a,
    h: 0xe8c27a,
    burst: "dot",
    draw: (f) => {
      // An hourglass of the caravans stands beside, its sand running down.
      const s = f.s * f.boost,
        x = f.x + 24 * f.s,
        y = f.chest,
        k = (f.t / 2400) % 1;
      f.under
        .fillStyle(f.c, 1)
        .fillRect(x - 7 * s, y - 13 * s, 14 * s, 2.4 * s)
        .fillRect(x - 7 * s, y + 11 * s, 14 * s, 2.4 * s);
      f.under
        .fillStyle(0xe8f8ff, 0.45)
        .fillTriangle(x - 6 * s, y - 11 * s, x + 6 * s, y - 11 * s, x, y)
        .fillTriangle(x - 6 * s, y + 11 * s, x + 6 * s, y + 11 * s, x, y);
      const top = 1 - k;
      f.under
        .fillStyle(f.h, 1)
        .fillTriangle(
          x - 5 * s * top,
          y - 9 * s * top,
          x + 5 * s * top,
          y - 9 * s * top,
          x,
          y,
        );
      f.under.fillTriangle(
        x - 5.5 * s,
        y + 11 * s,
        x + 5.5 * s,
        y + 11 * s,
        x,
        y + 11 * s - 8 * s * k,
      );
      f.under.lineStyle(0.8 * f.s, f.h, 1).lineBetween(x, y, x, y + 11 * s);
    },
  },
  pyranda: {
    name: "Spice swirl",
    c: 0xffb21f,
    h: 0xc8402f,
    burst: "dot",
    draw: (f) => {
      // Saffron, chilli, mint and cinnamon swirl up round the healer.
      const cols = [0xc8402f, 0xffb21f, 0x5aa84a, 0x8a4a24];
      const n = f.full ? 10 : 6;
      for (let i = 0; i < n; i++) {
        const k = (f.t / 2200 + i / n) % 1;
        const a = k * TAU * 1.5 + i;
        const r = (26 - 10 * k) * f.s * f.boost;
        on(f, Math.sin(a) > 0)
          .fillStyle(cols[i % 4], 1 - k * 0.6)
          .fillCircle(
            f.x + Math.cos(a) * r,
            f.ground - k * 50 * f.s + Math.sin(a) * r * 0.3,
            (1.6 - k * 0.6) * f.s,
          );
      }
    },
  },
  glacelle: {
    name: "Mirage ribbon",
    c: 0x9af0e8,
    h: 0xffffff,
    burst: "ring",
    draw: (f) => {
      // A ribbon of heat-haze shimmer winds round the dancer.
      const pts = curve(f.full ? 16 : 8, (u) => {
        const a = f.t / 1800 + u * TAU * 0.8;
        return {
          x: f.x + Math.cos(a) * 30 * f.s * f.boost,
          y:
            f.body -
            4 * f.s +
            Math.sin(a) * 10 * f.s +
            Math.sin(u * 9 + f.t / 200) * 2 * f.s,
        };
      });
      f.under.lineStyle(3 * f.s, f.c, 0.55).strokePoints(pts);
      f.under.lineStyle(1 * f.s, f.h, 0.8).strokePoints(pts);
      const end = pts[pts.length - 1];
      sparkle(f.under, end.x, end.y, 2 * f.s, f.h);
    },
  },
  halcyra: {
    name: "Winged sun",
    c: 0xff6a3a,
    h: SUN_GOLD,
    burst: "spark",
    draw: (f) => {
      // A sun disc spreads gold falcon wings above the head.
      const s = f.s * f.boost,
        x = f.x,
        y = f.headY - 12 * f.s,
        flap = Math.sin(f.t / 500) * 2 * s;
      for (const side of [-1, 1]) {
        f.under
          .fillStyle(f.h, 1)
          .fillTriangle(
            x + side * 5 * s,
            y - 3 * s,
            x + side * 30 * s,
            y - 8 * s - flap,
            x + side * 24 * s,
            y + 2 * s,
          );
        f.under
          .fillStyle(SUN_LAPIS, 1)
          .fillTriangle(
            x + side * 5 * s,
            y + s,
            x + side * 20 * s,
            y - s - flap * 0.5,
            x + side * 14 * s,
            y + 5 * s,
          );
      }
      glowDot(f.under, x, y, 5 * s, f.c);
    },
  },
  sunbara: {
    name: "Sun of the throne",
    c: 0xffb21f,
    h: 0xfff36a,
    burst: "star",
    draw: (f) => {
      // The sovereign's sun rises behind it, its rays turning.
      const s = f.s * f.boost,
        x = f.x,
        y = f.chest - 6 * f.s,
        r = 22 * s,
        n = f.full ? 12 : 8,
        rot = (f.t / 4000) * TAU;
      f.under.fillStyle(f.h, 0.55);
      for (let i = 0; i < n; i++) {
        const a = rot + (i / n) * TAU;
        f.under.fillTriangle(
          x + Math.cos(a - 0.12) * r,
          y + Math.sin(a - 0.12) * r,
          x + Math.cos(a + 0.12) * r,
          y + Math.sin(a + 0.12) * r,
          x + Math.cos(a) * (r + 12 * s),
          y + Math.sin(a) * (r + 12 * s),
        );
      }
      f.under.fillStyle(f.c, 0.9).fillCircle(x, y, r);
    },
  },
  astrabun: {
    name: "Lotus throne",
    c: 0xff9ac0,
    h: 0xffd84a,
    burst: "star",
    draw: (f) => {
      // A great lotus opens on the ground under the feet.
      const n = f.full ? 8 : 6,
        r = 18 * f.s * f.boost,
        flat = 0.35,
        rot = f.t / 9000;
      f.under.fillStyle(f.c, 0.9);
      for (let i = 0; i < n; i++) {
        const a = rot + (i / n) * TAU;
        f.under.fillTriangle(
          f.x + Math.cos(a - 0.3) * r * 0.45,
          f.ground + Math.sin(a - 0.3) * r * 0.45 * flat,
          f.x + Math.cos(a + 0.3) * r * 0.45,
          f.ground + Math.sin(a + 0.3) * r * 0.45 * flat,
          f.x + Math.cos(a) * r,
          f.ground + Math.sin(a) * r * flat,
        );
      }
      f.under.fillStyle(f.h, 1).fillEllipse(f.x, f.ground, 8 * f.s, 3 * f.s);
    },
  },
  wombolder: {
    name: "Sandstone gate",
    c: 0xd8b878,
    h: SUN_LAPIS,
    burst: "pebble",
    draw: (f) => {
      // The guardian stands in a temple gate: two pillars and a lintel.
      const s = f.s * f.boost,
        w = 30 * s,
        top = f.headY - 6 * f.s;
      f.under
        .fillStyle(f.c, 1)
        .fillRect(f.x - w - 4 * s, top, 8 * s, f.ground - top)
        .fillRect(f.x + w - 4 * s, top, 8 * s, f.ground - top)
        .fillRect(f.x - w - 8 * s, top - 6 * s, 2 * w + 16 * s, 6 * s);
      f.under
        .fillStyle(f.h, 1)
        .fillRect(f.x - w - 8 * s, top - 2 * s, 2 * w + 16 * s, 1.6 * s);
      glowDot(f.under, f.x, top - 3 * s, 2.6 * s, 0xffd84a);
    },
  },
  shadopus: {
    name: "Papyrus scroll",
    c: 0xf2e2b4,
    h: SUN_LAPIS,
    burst: "confetti",
    draw: (f) => {
      // A papyrus unrolls beside the scribe, lines of writing on it.
      const s = f.s * f.boost,
        x = f.x + 22 * f.s,
        y = f.chest - 10 * f.s,
        h = 30 * s * (0.6 + 0.4 * wave(f.t / 1600));
      f.under.fillStyle(f.c, 1).fillRect(x - 7 * s, y, 14 * s, h);
      f.under
        .fillStyle(0x8a5a2a, 1)
        .fillRect(x - 8.5 * s, y - 2 * s, 17 * s, 3.4 * s)
        .fillRect(x - 8.5 * s, y + h - 1.4 * s, 17 * s, 3.4 * s);
      f.under.fillStyle(f.h, 0.9);
      for (let i = 0; i < 4; i++)
        if (4 * s + i * 6 * s < h - 4 * s)
          f.under.fillRect(
            x - 5 * s,
            y + 4 * s + i * 6 * s,
            (6 + (i % 2) * 3) * s,
            1.6 * s,
          );
    },
  },
  pangrove: {
    name: "Date palm",
    c: 0x3f9a3a,
    h: 0xc8702f,
    burst: "leaf",
    draw: (f) => {
      // A date palm grows beside the keeper, its fronds swaying.
      const s = f.s * f.boost,
        x = f.x - 24 * f.s,
        base = f.ground - 2 * f.s,
        top = base - 40 * s,
        sway = Math.sin(f.t / 700) * 3 * s;
      f.under
        .lineStyle(3 * f.s, 0x8a5a2a, 1)
        .strokePoints(
          curve(4, (u) => ({
            x: x + sway * u * u,
            y: base - u * (base - top),
          })),
        );
      f.under.lineStyle(2.4 * f.s, f.c, 1);
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.7;
        f.under.strokePoints(
          curve(3, (u) => ({
            x: x + sway + Math.cos(a) * 16 * s * u,
            y: top + Math.sin(a) * 16 * s * u + u * u * 8 * s,
          })),
        );
      }
      f.under
        .fillStyle(f.h, 1)
        .fillCircle(x + sway - 2 * s, top + 3 * s, 1.8 * s)
        .fillCircle(x + sway + 2 * s, top + 3.5 * s, 1.8 * s);
    },
  },
  mossloth: {
    name: "Feather fan",
    c: 0xffffff,
    h: 0x3fc8c0,
    burst: "leaf",
    draw: (f) => {
      // The great feather fan sways behind, giving the bearer its shade.
      const s = f.s * f.boost,
        px = f.x + 18 * f.s,
        py = f.headY + 4 * f.s,
        sway = Math.sin(f.t / 600) * 0.25,
        n = f.full ? 7 : 5;
      f.under
        .lineStyle(1.6 * f.s, 0xb8823a, 1)
        .lineBetween(f.x + 6 * f.s, f.body, px, py);
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + sway + (i - (n - 1) / 2) * 0.32;
        f.under
          .fillStyle(i % 2 ? f.c : f.h, 1)
          .fillTriangle(
            px,
            py,
            px + Math.cos(a - 0.13) * 18 * s,
            py + Math.sin(a - 0.13) * 18 * s,
            px + Math.cos(a + 0.13) * 18 * s,
            py + Math.sin(a + 0.13) * 18 * s,
          );
      }
    },
  },
};

// ---- Wa no Kokoro: Japanese heritage, lanterns, sakura and hanabi. ----
const WA_GOLD = 0xf2c14e,
  WA_RED = 0xe0402e,
  WA_SAKURA = 0xffb7c8;
/** A paper chochin at (x, y): ribbed red body, black caps, a lit heart. */
const chochinAt = (g: G, x: number, y: number, s: number, c = WA_RED) =>
  g
    .fillStyle(0x2a2230, 1)
    .fillRect(x - 3 * s, y - 6.5 * s, 6 * s, 1.6 * s)
    .fillRect(x - 3 * s, y + 4.9 * s, 6 * s, 1.6 * s)
    .fillStyle(c, 1)
    .fillEllipse(x, y, 9 * s, 11 * s)
    .fillStyle(0xffd27a, 0.85)
    .fillEllipse(x, y, 4 * s, 6 * s);
/** A five-petalled sakura blossom at (x, y). */
const sakuraAt = (
  g: G,
  x: number,
  y: number,
  r: number,
  c = WA_SAKURA,
  a = 1,
) => {
  g.fillStyle(c, a);
  for (let i = 0; i < 5; i++) {
    const ang = -Math.PI / 2 + (i / 5) * TAU;
    g.fillCircle(
      x + Math.cos(ang) * r * 0.6,
      y + Math.sin(ang) * r * 0.6,
      r * 0.5,
    );
  }
  g.fillStyle(0xffe08a, a).fillCircle(x, y, r * 0.25);
};
const wa: Record<CharacterId, Signature> = {
  voltkit: {
    name: "Thundercloud",
    c: 0x7a8ad0,
    h: 0xfff36a,
    burst: "spark",
    draw: (f) => {
      // A storm cloud gathers above the head and a bolt flickers out of it.
      const s = f.s * f.boost,
        x = f.x - 4 * f.s,
        y = f.headY - 16 * f.s;
      f.under
        .fillStyle(f.c, 0.95)
        .fillCircle(x - 9 * s, y + 2 * s, 6 * s)
        .fillCircle(x, y - 3 * s, 8 * s)
        .fillCircle(x + 10 * s, y + 1 * s, 6.5 * s)
        .fillRect(x - 9 * s, y + 1 * s, 19 * s, 6 * s);
      if (Math.floor(f.t / 160) % 3 !== 0) {
        f.under.lineStyle(2.2 * f.s, f.h, 1).strokePoints([
          { x: x + 2 * s, y: y + 7 * s },
          { x: x - 3 * s, y: y + 14 * s },
          { x: x + 3 * s, y: y + 14 * s },
          { x: x - 2 * s, y: y + 22 * s },
        ]);
      }
    },
  },
  cindrake: {
    name: "Taiko beat",
    c: 0xc8402e,
    h: 0xffd27a,
    burst: "spark",
    draw: (f) => {
      // A great taiko stands behind; rings of sound pulse out on each beat.
      const s = f.s * f.boost,
        x = f.x,
        y = f.headY - 10 * f.s,
        beat = (f.t / 520) % 1;
      f.under.fillStyle(0x8a3a22, 1).fillEllipse(x, y, 30 * s, 24 * s);
      f.under.fillStyle(0xfff0d0, 1).fillEllipse(x, y - 2 * s, 24 * s, 18 * s);
      f.under.fillStyle(f.c, 1).fillCircle(x, y - 2 * s, 3.4 * s);
      f.under
        .lineStyle(1.6 * f.s, f.h, 1 - beat)
        .strokeEllipse(
          x,
          y - 2 * s,
          (24 + beat * 26) * s,
          (18 + beat * 18) * s,
        );
      if (f.full)
        f.under
          .lineStyle(1.2 * f.s, f.h, 0.6 * (1 - ((beat + 0.5) % 1)))
          .strokeEllipse(
            x,
            y - 2 * s,
            (24 + ((beat + 0.5) % 1) * 26) * s,
            (18 + ((beat + 0.5) % 1) * 18) * s,
          );
    },
  },
  tidefin: {
    name: "Carp streamers",
    c: 0xe0402e,
    h: 0x4a90ff,
    burst: "bubble",
    draw: (f) => {
      // Three carp streamers ripple on a pole behind: black, red and blue.
      const s = f.s * f.boost,
        px = f.x - 20 * f.s,
        top = f.headY - 24 * f.s;
      f.under
        .lineStyle(1.6 * f.s, 0xc8a060, 1)
        .lineBetween(px, f.ground - 4 * f.s, px, top - 4 * s);
      const cols = [0x2a2a3a, f.c, f.h];
      for (let i = 0; i < (f.full ? 3 : 2); i++) {
        const y = top + i * 9 * s,
          len = (22 - i * 3) * s;
        f.under
          .fillStyle(cols[i], 1)
          .fillPoints(
            curve(8, (u) => ({
              x: px + u * len,
              y: y + Math.sin(f.t / 180 + u * 4 + i) * 2.4 * s * u,
            })).concat(
              curve(8, (u) => ({
                x: px + (1 - u) * len,
                y:
                  y +
                  5 * s +
                  Math.sin(f.t / 180 + (1 - u) * 4 + i) * 2.4 * s * (1 - u),
              })),
            ),
            true,
          );
        f.under
          .fillStyle(0xffffff, 1)
          .fillCircle(px + 3 * s, y + 2.4 * s, 1.4 * s);
      }
    },
  },
  auralynx: {
    name: "Lucky koban",
    c: WA_GOLD,
    h: 0xfff3a8,
    burst: "coin",
    draw: (f) => {
      // Gold koban coins circle the lucky cat, glinting as they turn.
      const n = f.full ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 2600, 26, 9, -4);
        const g = on(f, p.front);
        g.fillStyle(f.c, 1).fillEllipse(p.x, p.y, 5 * f.s, 7 * f.s);
        g.fillStyle(f.h, 0.9).fillEllipse(
          p.x - 0.8 * f.s,
          p.y - 1.4 * f.s,
          1.6 * f.s,
          2.6 * f.s,
        );
      }
    },
  },
  lumoth: {
    name: "Fireflies",
    c: 0xd8ff6a,
    h: 0x9aff8a,
    burst: "dot",
    draw: (f) => {
      // Fireflies wander round in loops, blinking on and off.
      const n = f.full ? 7 : 4;
      for (let i = 0; i < n; i++) {
        const a = f.t / (1400 + i * 170) + i * 2.1;
        const x = f.x + Math.cos(a) * (18 + (i % 3) * 6) * f.s * f.boost,
          y = f.body - 14 * f.s + Math.sin(a * 1.7) * 14 * f.s * f.boost;
        const lit = wave(f.t / 900 + i * 0.37);
        on(f, Math.sin(a) > 0)
          .fillStyle(f.c, 0.25 * lit)
          .fillCircle(x, y, 4 * f.s)
          .fillStyle(f.c, 0.4 + 0.6 * lit)
          .fillCircle(x, y, 1.5 * f.s);
      }
    },
  },
  mystowl: {
    name: "Milky Way",
    c: 0x8ab8ff,
    h: 0xfff3a8,
    burst: "star",
    draw: (f) => {
      // The Milky Way arcs overhead; two bright stars meet in the middle.
      const s = f.s * f.boost,
        y0 = f.headY - 12 * f.s;
      f.under
        .lineStyle(7 * s, f.c, 0.3)
        .strokePoints(
          curve(10, (u) => ({
            x: f.x + (u - 0.5) * 70 * s,
            y: y0 - Math.sin(u * Math.PI) * 18 * s,
          })),
        );
      for (let i = 0; i < (f.full ? 7 : 4); i++) {
        const u = (i + 0.5) / (f.full ? 7 : 4);
        dot(
          f.under,
          f.x + (u - 0.5) * 70 * s,
          y0 - Math.sin(u * Math.PI) * 18 * s + Math.sin(i * 3.1) * 3 * s,
          1 * f.s,
          0xffffff,
          0.5 + 0.5 * wave(f.t / 700 + i * 0.3),
        );
      }
      const meet = 0.5 - 0.18 * Math.cos(f.t / 1400);
      sparkle(f.under, f.x - meet * 30 * s, y0 - 14 * s, 2.6 * f.s, f.h);
      sparkle(f.under, f.x + meet * 30 * s, y0 - 14 * s, 2.6 * f.s, 0xffb7e0);
    },
  },
  terradon: {
    name: "Gold crescent",
    c: WA_GOLD,
    h: 0xfff3a8,
    burst: "spark",
    draw: (f) => {
      // The helmet's gold crescent crest rises behind the head, rays behind it.
      const s = f.s * f.boost,
        x = f.x,
        y = f.headY - 10 * f.s;
      f.under.fillStyle(f.h, 0.25);
      for (let i = 0; i < (f.full ? 7 : 5); i++) {
        const a = -Math.PI * (0.15 + (0.7 * i) / ((f.full ? 7 : 5) - 1));
        f.under.fillTriangle(
          x + Math.cos(a - 0.08) * 8 * s,
          y + Math.sin(a - 0.08) * 8 * s,
          x + Math.cos(a + 0.08) * 8 * s,
          y + Math.sin(a + 0.08) * 8 * s,
          x + Math.cos(a) * 30 * s,
          y + Math.sin(a) * 30 * s,
        );
      }
      f.under
        .fillStyle(f.c, 1)
        .fillPoints(
          curve(10, (u) => ({
            x: x + (u - 0.5) * 40 * s,
            y:
              y -
              Math.cos((u - 0.5) * Math.PI) * 4 * s -
              (1 - Math.abs(u - 0.5) * 2) * 6 * s -
              4 * s,
          })).concat(
            curve(10, (u) => ({
              x: x + (0.5 - u) * 40 * s,
              y:
                y -
                Math.cos((0.5 - u) * Math.PI) * 10 * s +
                6 * s -
                4 * s -
                Math.abs(0.5 - u) * 18 * s,
            })),
          ),
          true,
        );
      sparkle(
        f.under,
        x - 12 * s,
        y - 10 * s,
        2 * f.s,
        0xffffff,
        wave(f.t / 600),
      );
    },
  },
  duskveil: {
    name: "Lantern parade",
    c: WA_RED,
    h: 0xffd27a,
    burst: "spark",
    draw: (f) => {
      // Little chochin lanterns bob round in a parade.
      const n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 3600, 28, 8, -12);
        chochinAt(
          on(f, p.front),
          p.x,
          p.y + Math.sin(f.t / 300 + i) * 2 * f.s,
          f.s * 0.9,
        );
      }
    },
  },
  coilemur: {
    name: "Karakuri gears",
    c: WA_GOLD,
    h: 0xc87a3a,
    burst: "spark",
    draw: (f) => {
      // Two brass gears turn behind, meshing, one each way.
      const s = f.s * f.boost;
      for (const [dx, dy, r, dir] of [
        [-14, -8, 10, 1],
        [6, -20, 7, -1.43],
      ] as const) {
        const x = f.x + dx * f.s,
          y = f.headY + dy * f.s;
        const rot = (f.t / 900) * dir;
        f.under
          .fillStyle(dir > 0 ? f.c : f.h, 1)
          .fillPoints(markPts(x, y, r * s * 1.15, 10, 0.78, rot), true);
        f.under.fillStyle(0x3a2a1a, 1).fillCircle(x, y, r * s * 0.35);
      }
    },
  },
  pyranda: {
    name: "Swimming taiyaki",
    c: 0xd9953a,
    h: 0xffe0a0,
    burst: "spark",
    draw: (f) => {
      // Fresh taiyaki swim round in a loop, steam rising off them.
      const n = f.full ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 3000, 26, 8, -6);
        const g = on(f, p.front),
          d = Math.cos(p.a) > 0 ? -1 : 1,
          s = f.s;
        g.fillStyle(f.c, 1)
          .fillEllipse(p.x, p.y, 10 * s, 6 * s)
          .fillTriangle(
            p.x - d * 4 * s,
            p.y,
            p.x - d * 9 * s,
            p.y - 4 * s,
            p.x - d * 9 * s,
            p.y + 4 * s,
          );
        g.fillStyle(f.h, 0.7).fillCircle(
          p.x + d * 2.4 * s,
          p.y - 0.6 * s,
          1.2 * s,
        );
      }
    },
  },
  glacelle: {
    name: "Snow rings",
    c: 0xbfe9ff,
    h: 0xffffff,
    burst: "flake",
    draw: (f) => {
      // Snow rings drift down round the princess, turning slowly.
      const n = f.full ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const k = (f.t / 2600 + i / n) % 1;
        const x =
            f.x +
            (i - (n - 1) / 2) * 14 * f.s +
            Math.sin(f.t / 700 + i) * 4 * f.s,
          y = f.headY - 20 * f.s + k * 50 * f.s;
        f.under
          .lineStyle(1.4 * f.s, i % 2 ? f.h : f.c, Math.sin(k * Math.PI))
          .strokePoints(
            markPts(x, y, 4 * f.s * f.boost, 6, 0.7, f.t / 1200 + i),
            true,
          );
      }
    },
  },
  halcyra: {
    name: "Kyudo target",
    c: 0xffffff,
    h: 0x2a2230,
    burst: "ray",
    draw: (f) => {
      // A kyudo target hangs behind; an arrow flies in and strikes it.
      const s = f.s * f.boost,
        x = f.x + 22 * f.s,
        y = f.headY - 6 * f.s;
      f.under
        .fillStyle(f.c, 1)
        .fillCircle(x, y, 11 * s)
        .fillStyle(f.h, 1)
        .fillCircle(x, y, 8 * s)
        .fillStyle(f.c, 1)
        .fillCircle(x, y, 5.4 * s)
        .fillStyle(f.h, 1)
        .fillCircle(x, y, 2.6 * s);
      const k = Math.min(1, ((f.t / 1200) % 1) / 0.4),
        // The arrow fades in as it flies and out before the next one.
        seen = fadeInOut((f.t / 1200) % 1, 0.06, 0.08);
      const ax = x - (1 - k) * 46 * s;
      f.under
        .lineStyle(1.4 * f.s, 0xd9a868, seen)
        .lineBetween(ax - 14 * s, y, ax, y);
      f.under
        .fillStyle(0xc890ff, seen)
        .fillTriangle(
          ax - 14 * s,
          y,
          ax - 18 * s,
          y - 3 * s,
          ax - 18 * s,
          y + 3 * s,
        );
    },
  },
  sunbara: {
    name: "Onsen steam",
    c: 0xffffff,
    h: 0xffd23a,
    burst: "puff",
    draw: (f) => {
      // Hot-spring steam curls up behind, a yuzu bobbing in it.
      for (let i = 0; i < (f.full ? 4 : 3); i++) {
        const k = (f.t / 2200 + i / 4) % 1;
        const x = f.x + (i - 1.5) * 10 * f.s + Math.sin(k * 6 + i) * 4 * f.s,
          y = f.body - k * 50 * f.s;
        f.under
          .fillStyle(f.c, 0.45 * Math.sin(k * Math.PI))
          .fillCircle(x, y, (3 + k * 5) * f.s * f.boost);
      }
      const bob = Math.sin(f.t / 400) * 2 * f.s;
      f.under
        .fillStyle(f.h, 1)
        .fillCircle(f.x + 20 * f.s, f.headY - 6 * f.s + bob, 5 * f.s * f.boost);
      f.under
        .fillStyle(0x5ab04a, 1)
        .fillEllipse(
          f.x + 22 * f.s,
          f.headY - 11 * f.s + bob,
          4 * f.s,
          2 * f.s,
        );
    },
  },
  astrabun: {
    name: "Harvest moon",
    c: 0xfff3c4,
    h: 0xe8d08a,
    burst: "star",
    draw: (f) => {
      // The harvest moon rises behind, with susuki grass swaying before it.
      const s = f.s * f.boost,
        x = f.x - 16 * f.s,
        y = f.headY - 6 * f.s;
      f.under.fillStyle(f.c, 0.25).fillCircle(x, y, 20 * s);
      f.under.fillStyle(f.c, 1).fillCircle(x, y, 14 * s);
      f.under
        .fillStyle(f.h, 0.6)
        .fillCircle(x - 4 * s, y - 3 * s, 3 * s)
        .fillCircle(x + 5 * s, y + 4 * s, 2 * s);
      const sway = Math.sin(f.t / 600) * 4 * f.s;
      f.under.lineStyle(1.2 * f.s, 0xb89a4a, 1);
      for (let i = 0; i < 3; i++)
        f.under.lineBetween(
          x + (i - 1) * 8 * s,
          y + 22 * s,
          x + (i - 1) * 6 * s + sway,
          y + 2 * s,
        );
    },
  },
  wombolder: {
    name: "Daruma bounce",
    c: 0xc8202e,
    h: WA_GOLD,
    burst: "pebble",
    draw: (f) => {
      // A little daruma rocks beside, always tipping back upright.
      const s = f.s * f.boost,
        x = f.x + 24 * f.s,
        y = f.ground - 10 * f.s,
        tip = Math.sin(f.t / 260) * 0.35 * Math.max(0, Math.cos(f.t / 1300));
      const hx = x + Math.sin(tip) * 9 * s,
        hy = y - Math.cos(tip) * 9 * s;
      f.under
        .fillStyle(f.c, 1)
        .fillCircle(x, y, 9 * s)
        .fillCircle(hx, hy, 6.4 * s);
      f.under.fillStyle(0xf4ead2, 1).fillCircle(hx, hy + 0.6 * s, 4 * s);
      f.under
        .fillStyle(0x2a2230, 1)
        .fillCircle(hx - 1.6 * s, hy, 0.9 * s)
        .fillCircle(hx + 1.6 * s, hy, 0.9 * s);
      f.under.lineStyle(1 * f.s, f.h, 1).strokeCircle(x, y + 1 * s, 5 * s);
    },
  },
  shadopus: {
    name: "Shuriken",
    c: 0xc8ccd8,
    h: 0x8a7ac8,
    burst: "spark",
    draw: (f) => {
      // Shuriken whirl round in an orbit, spinning.
      const n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 1600, 28, 9, -8);
        const g = on(f, p.front);
        g.fillStyle(f.c, 1).fillPoints(
          markPts(p.x, p.y, 4.4 * f.s, 4, 0.32, f.t / 90),
          true,
        );
        g.fillStyle(f.h, 1).fillCircle(p.x, p.y, 1 * f.s);
      }
    },
  },
  pangrove: {
    name: "Sakura bloom",
    c: WA_SAKURA,
    h: 0x7a4a2a,
    burst: "leaf",
    draw: (f) => {
      // A cherry branch arches overhead, its blossoms opening one by one.
      const s = f.s * f.boost,
        pts = curve(6, (u) => ({
          x: f.x - 26 * f.s + u * 52 * f.s,
          y: f.headY - 10 * f.s - Math.sin(u * Math.PI) * 14 * s,
        }));
      f.under.lineStyle(2 * f.s, f.h, 1).strokePoints(pts);
      const n = f.full ? 6 : 4;
      for (let i = 0; i < n; i++) {
        const p = pts[1 + Math.round((i / (n - 1)) * 4)];
        const open = Math.min(1, Math.max(0.3, (f.t / 700 + i * 0.4) % 3));
        sakuraAt(
          f.under,
          p.x + (i % 2 ? 3 : -3) * f.s,
          p.y + (i % 2 ? -3 : 3) * f.s,
          3.4 * f.s * open,
          i % 3 ? f.c : 0xffe0ea,
        );
      }
    },
  },
  mossloth: {
    name: "Tea ceremony",
    c: 0x8ac84a,
    h: 0xffffff,
    burst: "leaf",
    draw: (f) => {
      // A tea bowl sits beside; the whisk circles in it and steam rises.
      const s = f.s * f.boost,
        x = f.x + 24 * f.s,
        y = f.body - 2 * f.s;
      f.under.fillStyle(0x4a3a3a, 1).fillEllipse(x, y + 3 * s, 16 * s, 10 * s);
      f.under.fillStyle(f.c, 1).fillEllipse(x, y, 14 * s, 4 * s);
      const a = f.t / 160;
      f.under
        .lineStyle(1.4 * f.s, 0xe8d8a0, 1)
        .lineBetween(
          x + Math.cos(a) * 3 * s,
          y + Math.sin(a) * 1 * s,
          x + Math.cos(a) * 2 * s,
          y - 12 * s,
        );
      for (let i = 0; i < (f.full ? 3 : 2); i++) {
        const k = (f.t / 1800 + i / 3) % 1;
        f.under
          .fillStyle(f.h, 0.4 * Math.sin(k * Math.PI))
          .fillCircle(
            x + Math.sin(k * 7 + i) * 3 * s,
            y - 6 * s - k * 22 * s,
            (1.6 + k * 2) * f.s,
          );
      }
    },
  },
};

// ---- Arirang: Korean heritage, obangsaek, bojagi and sangmo ribbons. ----
const OBANG = [0x2f5fb8, 0xd8323a, 0xffd23a, 0xf7f4ee, 0x2a2a34];
const han: Record<CharacterId, Signature> = {
  voltkit: {
    name: "Sangmo ribbon",
    c: 0xffffff,
    h: 0xbfe9ff,
    burst: "confetti",
    draw: (f) => {
      // The sangmo's long white ribbon whirls in a loop above the head.
      const s = f.s * f.boost,
        x = f.x,
        y = f.headY - 12 * f.s,
        a0 = f.t / 260;
      f.under.lineStyle(2.4 * f.s, f.c, 0.95).strokePoints(
        curve(14, (u) => {
          const a = a0 - u * 4.2;
          return {
            x: x + Math.cos(a) * 30 * s * (0.4 + 0.6 * u),
            y: y + Math.sin(a) * 8 * s * (0.4 + 0.6 * u) - (1 - u) * 6 * s,
          };
        }),
      );
      dot(
        f.under,
        x + Math.cos(a0) * 12 * s,
        y + Math.sin(a0) * 3.2 * s - 6 * s,
        1.6 * f.s,
        f.h,
      );
      f.under.fillStyle(0x24222c, 1).fillEllipse(x, y + 2 * s, 12 * s, 4 * s);
    },
  },
  cindrake: {
    name: "Flower youth",
    c: 0xff8ab8,
    h: 0xf2c14e,
    burst: "leaf",
    draw: (f) => {
      // Peony blossoms circle the flower youth, gold leaves glinting between.
      const n = f.full ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 3400, 26, 9, -10);
        const g = on(f, p.front);
        g.fillStyle(f.c, 1)
          .fillCircle(p.x - 1.6 * f.s, p.y, 2.2 * f.s)
          .fillCircle(p.x + 1.6 * f.s, p.y, 2.2 * f.s)
          .fillCircle(p.x, p.y - 1.6 * f.s, 2.2 * f.s);
        g.fillStyle(f.h, 1).fillCircle(p.x, p.y - 0.4 * f.s, 1 * f.s);
      }
    },
  },
  tidefin: {
    name: "Tewak float",
    c: 0xff8a2a,
    h: 0x8ff0f0,
    burst: "bubble",
    draw: (f) => {
      // The diver's orange float bobs on a ripple beside, bubbles rising.
      const s = f.s * f.boost,
        x = f.x + 24 * f.s,
        y = f.ground - 8 * f.s + Math.sin(f.t / 380) * 2 * f.s;
      f.under
        .lineStyle(1.2 * f.s, f.h, 0.7)
        .strokeEllipse(x, f.ground - 2 * f.s, 26 * s, 7 * s);
      f.under.fillStyle(f.c, 1).fillCircle(x, y, 7 * s);
      f.under
        .fillStyle(0xfff3c4, 0.7)
        .fillCircle(x - 2.4 * s, y - 2.4 * s, 2 * s);
      for (let i = 0; i < (f.full ? 3 : 2); i++) {
        const k = (f.t / 1500 + i / 3) % 1;
        f.under
          .lineStyle(0.9 * f.s, f.h, 1 - k)
          .strokeCircle(
            x - 10 * f.s + i * 6 * f.s,
            y - 6 * f.s - k * 22 * f.s,
            (1.2 + k) * f.s,
          );
      }
    },
  },
  auralynx: {
    name: "Board break",
    c: 0xd9a868,
    h: 0xfff3c4,
    burst: "pebble",
    draw: (f) => {
      // A pine board snaps in two beside the fighter, its halves flying apart.
      const s = f.s * f.boost,
        x = f.x + 24 * f.s,
        y = f.body - 6 * f.s,
        k = (f.t / 1100) % 1,
        gap = k < 0.3 ? 0 : (k - 0.3) * 14 * s;
      // The board fades in whole and its halves fade as they fly.
      const seen = fadeInOut(k, 0.06, 0.12);
      for (const side of [-1, 1]) {
        f.under
          .fillStyle(f.c, seen)
          .fillRect(
            x + side * (gap + 0.5 * s) - (side < 0 ? 9 * s : 0),
            y - 4 * s - gap * 0.5,
            9 * s,
            8 * s,
          );
      }
      if (k >= 0.3 && k < 0.5)
        sparkle(
          f.under,
          x,
          y,
          3.4 * f.s,
          f.h,
          riseThenThin((k - 0.3) / 0.2, 0.2),
        );
    },
  },
  lumoth: {
    name: "Silk lanterns",
    c: 0x3a5ad0,
    h: 0xe0403a,
    burst: "spark",
    draw: (f) => {
      // Blue-and-red silk lanterns bob round, lit within.
      const n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 3800, 28, 8, -14);
        const g = on(f, p.front),
          y = p.y + Math.sin(f.t / 320 + i) * 2 * f.s;
        g.fillStyle(f.c, 1).fillRect(
          p.x - 4 * f.s,
          y - 5 * f.s,
          8 * f.s,
          5 * f.s,
        );
        g.fillStyle(f.h, 1).fillRect(p.x - 4 * f.s, y, 8 * f.s, 5 * f.s);
        g.fillStyle(0xffd27a, 0.7).fillCircle(p.x, y, 2 * f.s);
      }
    },
  },
  mystowl: {
    name: "Ink brush",
    c: 0x2a2440,
    h: 0x5fb8a0,
    burst: "leaf",
    draw: (f) => {
      // A brush stroke of ink sweeps an arc behind, a plum twig at its end.
      const s = f.s * f.boost,
        u = (f.t / 1600) % 1,
        k = Math.min(1, u / 0.6),
        // The stroke dries away before the next is drawn.
        dry = 1 - smoothstep(0.85, 1, u);
      f.under
        .lineStyle(3.2 * f.s, f.c, 0.9 * dry)
        .strokePoints(
          curve(10, (u) => ({
            x: f.x - 26 * s + u * k * 52 * s,
            y: f.headY - 4 * s - Math.sin(u * k * Math.PI) * 18 * s,
          })),
        );
      if (k >= 1) {
        f.under
          .fillStyle(0xff8ab8, smoothstep(0.6, 0.68, u) * dry)
          .fillCircle(f.x + 26 * s, f.headY - 6 * s, 2.4 * f.s)
          .fillCircle(f.x + 22 * s, f.headY - 9 * s, 2 * f.s);
      }
      sparkle(
        f.under,
        f.x - 26 * s + k * 52 * s,
        f.headY - 4 * s - Math.sin(k * Math.PI) * 18 * s,
        2 * f.s,
        f.h,
      );
    },
  },
  terradon: {
    name: "Stone tower",
    c: 0x6a6a74,
    h: 0x9ae07a,
    burst: "pebble",
    draw: (f) => {
      // A Jeju stone tower (doltap) rises beside, a stone at a time, moss glowing.
      const s = f.s * f.boost,
        x = f.x - 26 * f.s,
        n = Math.min(4, 1 + Math.floor((f.t / 400) % 5));
      for (let i = 0; i < n; i++)
        f.under
          .fillStyle(i % 2 ? 0x5a5a62 : f.c, 1)
          .fillEllipse(
            x,
            f.ground - 4 * s - i * 7 * s,
            (14 - i * 2) * s,
            7 * s,
          );
      f.under
        .fillStyle(f.h, 0.8 * wave(f.t / 900))
        .fillCircle(x + 3 * s, f.ground - 6 * s, 1.6 * f.s);
    },
  },
  duskveil: {
    name: "Dokkaebi fire",
    c: 0x4ad0ff,
    h: 0xe0fbff,
    burst: "spark",
    draw: (f) => {
      // Blue dokkaebi fires flicker round the goblin, swaying.
      const n = f.full ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 2600, 26, 9, -10);
        const g = on(f, p.front),
          fl = 1 + 0.25 * Math.sin(f.t / 90 + i * 2);
        g.fillStyle(f.c, 0.9)
          .fillTriangle(
            p.x - 3 * f.s,
            p.y + 2 * f.s,
            p.x + 3 * f.s,
            p.y + 2 * f.s,
            p.x,
            p.y - 8 * f.s * fl,
          )
          .fillCircle(p.x, p.y + 1.6 * f.s, 3 * f.s);
        g.fillStyle(f.h, 1).fillCircle(p.x, p.y + 1.6 * f.s, 1.4 * f.s);
      }
    },
  },
  coilemur: {
    name: "Dancing mask",
    c: 0xe8c890,
    h: 0x5a3a22,
    burst: "confetti",
    draw: (f) => {
      // A smiling wooden mask dances beside, nodding to the beat.
      const s = f.s * f.boost,
        x = f.x + 24 * f.s,
        y = f.headY + 2 * f.s + Math.sin(f.t / 220) * 3 * f.s;
      f.under.fillStyle(f.c, 1).fillEllipse(x, y, 16 * s, 20 * s);
      f.under
        .lineStyle(1.2 * f.s, f.h, 1)
        .strokePoints(
          curve(4, (u) => ({
            x: x - 5 * s + u * 4 * s,
            y: y - 2 * s - Math.sin(u * Math.PI) * 2 * s,
          })),
        )
        .strokePoints(
          curve(4, (u) => ({
            x: x + 1 * s + u * 4 * s,
            y: y - 2 * s - Math.sin(u * Math.PI) * 2 * s,
          })),
        )
        .strokePoints(
          curve(6, (u) => ({
            x: x - 4 * s + u * 8 * s,
            y: y + 4 * s + Math.sin(u * Math.PI) * 2.4 * s,
          })),
        );
    },
  },
  pyranda: {
    name: "Roasting chestnuts",
    c: 0x8a4a1e,
    h: 0xffb347,
    burst: "spark",
    draw: (f) => {
      // Chestnuts pop up off a little brazier and fall back, glowing.
      const s = f.s * f.boost,
        x = f.x - 24 * f.s,
        y = f.ground - 6 * f.s;
      f.under
        .fillStyle(0x3a3a44, 1)
        .fillRect(x - 8 * s, y - 2 * s, 16 * s, 6 * s);
      f.under.fillStyle(f.h, 0.7).fillEllipse(x, y - 2 * s, 14 * s, 3 * s);
      for (let i = 0; i < (f.full ? 3 : 2); i++) {
        const k = (f.t / 900 + i / 3) % 1;
        f.under
          .fillStyle(f.c, 1)
          .fillCircle(
            x + (i - 1) * 4 * s,
            y - 4 * s - Math.sin(k * Math.PI) * 18 * s,
            2.4 * f.s,
          );
      }
    },
  },
  glacelle: {
    name: "Shield kite",
    c: 0xf7f4ee,
    h: 0xd8323a,
    burst: "confetti",
    draw: (f) => {
      // A shield kite (bangpae-yeon) flies high behind on its string.
      const s = f.s * f.boost,
        x = f.x + 20 * f.s + Math.sin(f.t / 700) * 4 * f.s,
        y = f.headY - 24 * f.s + Math.cos(f.t / 900) * 3 * f.s;
      f.under
        .lineStyle(0.8 * f.s, 0xc8b890, 0.9)
        .lineBetween(f.x + 6 * f.s, f.body, x, y + 6 * s);
      f.under.fillStyle(f.c, 1).fillRect(x - 7 * s, y - 9 * s, 14 * s, 18 * s);
      f.under.fillStyle(f.h, 1).fillRect(x - 7 * s, y - 9 * s, 14 * s, 4 * s);
      f.under.fillStyle(0x2f5fb8, 1).fillCircle(x, y + 1 * s, 3 * s);
    },
  },
  halcyra: {
    name: "Storyteller's drum",
    c: 0xc8402e,
    h: 0xf2c14e,
    burst: "star",
    draw: (f) => {
      // The singer's drum (buk) beats behind; a fan flicks open beside it.
      const s = f.s * f.boost,
        x = f.x - 22 * f.s,
        y = f.headY + 2 * f.s,
        beat = (f.t / 600) % 1;
      f.under.fillStyle(f.c, 1).fillCircle(x, y, 10 * s);
      f.under.fillStyle(0xf0e0c0, 1).fillCircle(x, y, 7 * s);
      f.under
        .lineStyle(1.2 * f.s, f.h, riseThenThin(beat, 0.12))
        .strokeCircle(x, y, (10 + beat * 10) * s);
      const open = 0.4 + 0.6 * wave(f.t / 1400);
      f.under
        .fillStyle(0xf4ead2, 1)
        .fillTriangle(
          f.x + 22 * f.s,
          y + 8 * s,
          f.x + 22 * f.s - 12 * s * open,
          y - 6 * s,
          f.x + 22 * f.s + 12 * s * open,
          y - 6 * s,
        );
    },
  },
  sunbara: {
    name: "Kimjang day",
    c: 0x7ac84a,
    h: 0xe8402a,
    burst: "leaf",
    draw: (f) => {
      // Cabbage leaves and red chillies circle round, tossed in the mix.
      const n = f.full ? 6 : 4;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 2800, 26, 9, -6);
        const g = on(f, p.front);
        if (i % 2)
          g.fillStyle(f.h, 1).fillEllipse(p.x, p.y, 7 * f.s, 2.6 * f.s);
        else
          g.fillStyle(f.c, 1)
            .fillEllipse(p.x, p.y, 7 * f.s, 9 * f.s)
            .fillStyle(0xe8f4c8, 1)
            .fillEllipse(p.x, p.y + 2 * f.s, 4 * f.s, 5 * f.s);
      }
    },
  },
  astrabun: {
    name: "Fan flower",
    c: 0xff8ab0,
    h: 0xffd0e0,
    burst: "leaf",
    draw: (f) => {
      // Fans open into a great flower behind the dancer, turning slowly.
      const s = f.s * f.boost,
        x = f.x,
        y = f.headY - 6 * f.s,
        n = f.full ? 6 : 4,
        rot = f.t / 2400;
      for (let i = 0; i < n; i++) {
        const a = rot + (i / n) * TAU;
        f.under
          .fillStyle(i % 2 ? f.c : f.h, 1)
          .fillTriangle(
            x,
            y,
            x + Math.cos(a - 0.28) * 24 * s,
            y + Math.sin(a - 0.28) * 24 * s,
            x + Math.cos(a + 0.28) * 24 * s,
            y + Math.sin(a + 0.28) * 24 * s,
          );
      }
      f.under.fillStyle(0xf2c14e, 1).fillCircle(x, y, 3 * s);
    },
  },
  wombolder: {
    name: "Sand ring",
    c: 0xe8d4a0,
    h: 0xd8323a,
    burst: "pebble",
    draw: (f) => {
      // The wrestling ring's sand circle glows round the feet; a red and a
      // blue satba sash swirl above.
      const s = f.s * f.boost;
      flatRing(
        f,
        f.x,
        f.ground,
        34 * s,
        34 * s * (f.ctx.flat ?? WORLD_ART.groundY),
        f.c,
        0.9,
        2.4 * f.s,
        12,
      );
      for (const [i, c] of [f.h, 0x2f5fb8].entries()) {
        const a = f.t / 500 + i * Math.PI;
        f.under
          .lineStyle(2.4 * f.s, c, 1)
          .strokePoints(
            curve(6, (u) => ({
              x: f.x + Math.cos(a + u * 1.6) * 22 * s,
              y: f.headY - 10 * f.s + Math.sin(a + u * 1.6) * 6 * s,
            })),
          );
      }
    },
  },
  shadopus: {
    name: "Royal token",
    c: 0xd8a848,
    h: 0xfff3a8,
    burst: "star",
    draw: (f) => {
      // The inspector's brass horse token rises overhead, flashing.
      const s = f.s * f.boost,
        x = f.x,
        y = f.headY - 16 * f.s;
      f.under.fillStyle(f.h, 0.25).fillCircle(x, y, 16 * s);
      for (let i = 0; i < (f.full ? 8 : 5); i++) {
        const a = f.t / 900 + (i / (f.full ? 8 : 5)) * TAU;
        f.under
          .fillStyle(f.h, 0.5)
          .fillTriangle(
            x + Math.cos(a - 0.1) * 10 * s,
            y + Math.sin(a - 0.1) * 10 * s,
            x + Math.cos(a + 0.1) * 10 * s,
            y + Math.sin(a + 0.1) * 10 * s,
            x + Math.cos(a) * 22 * s,
            y + Math.sin(a) * 22 * s,
          );
      }
      f.under.fillStyle(f.c, 1).fillCircle(x, y, 8 * s);
      f.under.lineStyle(1 * f.s, 0x8a6a2a, 1).strokeCircle(x, y, 5.6 * s);
    },
  },
  pangrove: {
    name: "Hanok eaves",
    c: 0x5a5a62,
    h: 0xfff0c8,
    burst: "leaf",
    draw: (f) => {
      // A hanok roof stands over the head, its eaves sweeping up at the
      // corners; a paper window glows below.
      const s = f.s * f.boost,
        y = f.headY - 18 * f.s;
      f.under.fillStyle(f.c, 1).fillPoints(
        curve(10, (u) => ({
          x: f.x + (u - 0.5) * 64 * s,
          y: y - Math.pow(Math.abs(u - 0.5) * 2, 3) * 8 * s,
        })).concat([
          { x: f.x + 20 * s, y: y - 14 * s },
          { x: f.x - 20 * s, y: y - 14 * s },
        ]),
        true,
      );
      f.under
        .lineStyle(2 * f.s, 0xf7f4ee, 1)
        .lineBetween(f.x - 20 * s, y - 14 * s, f.x + 20 * s, y - 14 * s);
      f.under
        .fillStyle(f.h, 0.6 + 0.4 * wave(f.t / 1500))
        .fillRect(f.x + 22 * f.s, f.body - 18 * f.s, 12 * s, 12 * s);
      f.under
        .lineStyle(0.8 * f.s, 0x6e4520, 1)
        .strokeRect(f.x + 22 * f.s, f.body - 18 * f.s, 12 * s, 12 * s);
    },
  },
  mossloth: {
    name: "Onggi row",
    c: 0x7a4a2a,
    h: 0xffe08a,
    burst: "pebble",
    draw: (f) => {
      // A row of onggi jars stands behind, their lids glowing in turn.
      const s = f.s * f.boost;
      for (let i = 0; i < (f.full ? 3 : 2); i++) {
        const x = f.x - 22 * f.s + i * 12 * f.s,
          y = f.ground - 10 * s - i * 2 * s;
        f.under.fillStyle(f.c, 1).fillEllipse(x, y, 11 * s, 14 * s);
        f.under
          .fillStyle(f.h, 0.4 + 0.6 * wave(f.t / 1200 + i * 0.33))
          .fillEllipse(x, y - 7 * s, 8 * s, 2.4 * s);
      }
    },
  },
};

// ---- Hua Yun: Chinese heritage, paper-cuts, lanterns and the silk dragon. ----
const HUA_RED = 0xd8323a,
  HUA_GOLD = 0xf2c14e;
const hua: Record<CharacterId, Signature> = {
  voltkit: {
    name: "Firecracker string",
    c: HUA_RED,
    h: 0xfff36a,
    burst: "confetti",
    draw: (f) => {
      // A string of firecrackers hangs beside, popping one after another.
      const s = f.s * f.boost,
        x = f.x + 22 * f.s,
        top = f.headY - 8 * f.s,
        n = f.full ? 6 : 4,
        pop = Math.floor(f.t / 140) % n;
      f.under
        .lineStyle(0.8 * f.s, HUA_GOLD, 1)
        .lineBetween(x, top, x, top + n * 6 * s);
      for (let i = 0; i < n; i++) {
        const y = top + 3 * s + i * 6 * s,
          side = i % 2 ? 1 : -1;
        f.under
          .fillStyle(f.c, 1)
          .fillRect(x + side * 4 * s - 2.5 * s, y - 1.4 * s, 5 * s, 2.8 * s);
        if (i === pop) sparkle(f.under, x + side * 7 * s, y, 3 * f.s, f.h);
      }
    },
  },
  cindrake: {
    name: "Golden dragon",
    c: HUA_GOLD,
    h: HUA_RED,
    burst: "spark",
    draw: (f) => {
      // A golden dragon weaves overhead, a chain of scales with a red head.
      const s = f.s * f.boost,
        n = f.full ? 9 : 6;
      for (let i = n - 1; i >= 0; i--) {
        const u = i / (n - 1);
        const x = f.x + (u - 0.5) * 60 * s,
          y = f.headY - 14 * f.s + Math.sin(f.t / 260 - u * 5) * 6 * s;
        f.under
          .fillStyle(i === 0 ? f.h : f.c, 1)
          .fillCircle(x, y, (i === 0 ? 5 : 4 - u * 1.6) * s);
      }
      dot(
        f.under,
        f.x - 30 * s - 1.6 * s,
        f.headY - 15 * f.s + Math.sin(f.t / 260) * 6 * s,
        1 * f.s,
        0xffffff,
      );
    },
  },
  tidefin: {
    name: "Dragon boat",
    c: HUA_RED,
    h: 0x8ff0f0,
    burst: "bubble",
    draw: (f) => {
      // A little dragon boat glides on a ripple at the feet, oars dipping.
      const s = f.s * f.boost,
        x = f.x - 4 * f.s + Math.sin(f.t / 900) * 6 * f.s,
        y = f.ground + 6 * f.s;
      f.under
        .lineStyle(1.1 * f.s, f.h, 0.7)
        .strokeEllipse(f.x, f.ground + 4 * f.s, 70 * s, 16 * s);
      f.under.fillStyle(f.c, 1).fillPoints(
        [
          { x: x - 24 * s, y },
          { x: x + 20 * s, y },
          { x: x + 26 * s, y: y - 8 * s },
          { x: x + 18 * s, y: y + 4 * s },
          { x: x - 20 * s, y: y + 4 * s },
        ],
        true,
      );
      f.under.lineStyle(1 * f.s, HUA_GOLD, 1);
      for (let i = 0; i < 4; i++) {
        const ox = x - 14 * s + i * 9 * s,
          dip = Math.sin(f.t / 180 + i) * 3 * s;
        f.under.lineBetween(ox, y + 2 * s, ox - 4 * s, y + 7 * s + dip);
      }
    },
  },
  auralynx: {
    name: "Taiji disc",
    c: 0xffffff,
    h: 0x24222c,
    burst: "star",
    draw: (f) => {
      // The taiji turns behind, light and dark chasing each other.
      const s = f.s * f.boost,
        x = f.x,
        y = f.headY - 2 * f.s,
        r = 18 * s,
        rot = f.t / 900;
      f.under.fillStyle(f.c, 0.95).fillCircle(x, y, r);
      f.under.fillStyle(f.h, 0.95).fillPoints(
        curve(12, (u) => {
          const a = rot - Math.PI / 2 + u * Math.PI;
          return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r };
        }),
        true,
      );
      const cx = Math.cos(rot - Math.PI / 2) * r * 0.5,
        cy = Math.sin(rot - Math.PI / 2) * r * 0.5;
      f.under.fillStyle(f.h, 0.95).fillCircle(x + cx, y + cy, r * 0.5);
      f.under.fillStyle(f.c, 0.95).fillCircle(x - cx, y - cy, r * 0.5);
      f.under.fillStyle(f.c, 1).fillCircle(x + cx, y + cy, r * 0.14);
      f.under.fillStyle(f.h, 1).fillCircle(x - cx, y - cy, r * 0.14);
    },
  },
  lumoth: {
    name: "Lantern festival",
    c: HUA_RED,
    h: 0xffb36a,
    burst: "spark",
    draw: (f) => {
      // Round red lanterns bob round in a ring, lit within.
      const n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 3800, 28, 8, -14);
        const g = on(f, p.front),
          y = p.y + Math.sin(f.t / 320 + i) * 2 * f.s;
        g.fillStyle(HUA_GOLD, 1).fillRect(
          p.x - 2.4 * f.s,
          y - 6.4 * f.s,
          4.8 * f.s,
          1.6 * f.s,
        );
        g.fillStyle(f.c, 1).fillEllipse(p.x, y, 10 * f.s, 9 * f.s);
        g.fillStyle(f.h, 0.7).fillEllipse(p.x, y, 4 * f.s, 6 * f.s);
      }
    },
  },
  mystowl: {
    name: "Water sleeves",
    c: 0xffffff,
    h: 0xff8aa0,
    burst: "leaf",
    draw: (f) => {
      // Long white water sleeves sweep out in arcs either side and back.
      const s = f.s * f.boost,
        k = wave(f.t / 1400);
      for (const side of [-1, 1])
        f.under
          .lineStyle(5 * f.s, f.c, 0.9)
          .strokePoints(
            curve(10, (u) => ({
              x: f.x + side * (6 + u * 34 * (0.6 + 0.4 * k)) * s,
              y:
                f.body -
                6 * s -
                Math.sin(u * Math.PI) * 22 * s * (0.5 + 0.5 * k),
            })),
          );
      dot(f.under, f.x, f.headY - 10 * f.s, 2 * f.s, f.h);
    },
  },
  terradon: {
    name: "Clay army",
    c: 0xc8724a,
    h: 0x5a6a5a,
    burst: "pebble",
    draw: (f) => {
      // A row of little terracotta soldiers stands to attention behind.
      const s = f.s * f.boost,
        n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const x = f.x - 30 * f.s + i * 20 * f.s,
          y = f.ground - 4 * s - Math.max(0, Math.sin(f.t / 400 - i)) * 2 * s;
        f.under
          .fillStyle(f.c, 1)
          .fillRect(x - 4 * s, y - 14 * s, 8 * s, 14 * s);
        f.under.fillStyle(f.c, 1).fillCircle(x, y - 17 * s, 3.6 * s);
        f.under
          .fillStyle(f.h, 1)
          .fillRect(x - 4 * s, y - 8 * s, 8 * s, 1.6 * s);
      }
    },
  },
  duskveil: {
    name: "Shadow screen",
    c: 0xfff0c8,
    h: 0x3a2a22,
    burst: "spark",
    draw: (f) => {
      // A lit paper screen stands behind; a puppet dances across it.
      const s = f.s * f.boost,
        x = f.x + 22 * f.s,
        y = f.headY - 2 * f.s;
      f.under
        .fillStyle(f.c, 0.9)
        .fillRect(x - 14 * s, y - 12 * s, 28 * s, 24 * s);
      const px = x + Math.sin(f.t / 500) * 7 * s,
        hop = Math.abs(Math.sin(f.t / 250)) * 2 * s;
      f.under
        .fillStyle(f.h, 1)
        .fillCircle(px, y - 4 * s - hop, 3 * s)
        .fillTriangle(
          px - 4 * s,
          y + 8 * s - hop,
          px + 4 * s,
          y + 8 * s - hop,
          px,
          y - 2 * s - hop,
        );
      f.under
        .lineStyle(1 * f.s, f.h, 1)
        .lineBetween(px - 3 * s, y - hop, px - 7 * s, y + 3 * s - hop);
    },
  },
  coilemur: {
    name: "Embroidered ball",
    c: HUA_RED,
    h: HUA_GOLD,
    burst: "confetti",
    draw: (f) => {
      // The lion's embroidered ball bounces beside, ribbons flying.
      const s = f.s * f.boost,
        x = f.x + 24 * f.s,
        bounce = Math.abs(Math.sin(f.t / 300)),
        y = f.ground - 8 * f.s - bounce * 24 * f.s;
      f.under.fillStyle(f.c, 1).fillCircle(x, y, 6 * s);
      f.under.lineStyle(1 * f.s, f.h, 1).strokeCircle(x, y, 4 * s);
      f.under
        .lineStyle(1.4 * f.s, 0xff8ab8, 1)
        .lineBetween(x, y + 6 * s, x - 4 * s, y + 14 * s)
        .lineBetween(x, y + 6 * s, x + 4 * s, y + 14 * s);
    },
  },
  pyranda: {
    name: "Tanghulu ring",
    c: 0xd8202e,
    h: 0xe8d0a0,
    burst: "spark",
    draw: (f) => {
      // Candied-hawthorn skewers circle round, their glaze glinting.
      const n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 3000, 26, 8, -8);
        const g = on(f, p.front);
        g.lineStyle(1 * f.s, f.h, 1).lineBetween(
          p.x,
          p.y + 8 * f.s,
          p.x,
          p.y - 8 * f.s,
        );
        g.fillStyle(f.c, 1)
          .fillCircle(p.x, p.y + 3 * f.s, 2.4 * f.s)
          .fillCircle(p.x, p.y - 2 * f.s, 2.4 * f.s)
          .fillCircle(p.x, p.y - 7 * f.s, 2.2 * f.s);
      }
    },
  },
  glacelle: {
    name: "Ice lanterns",
    c: 0x9ae0ff,
    h: 0xffb0d0,
    burst: "flake",
    draw: (f) => {
      // Blocks of carved ice stand round, glowing in turn in soft colours.
      const cols = [f.c, f.h, 0xb0ffd0, 0xfff0a0],
        n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 5000, 28, 9, 0);
        on(f, p.front)
          .fillStyle(cols[i % 4], 0.5 + 0.4 * wave(f.t / 900 + i * 0.25))
          .fillRect(p.x - 5 * f.s, p.y - 12 * f.s, 10 * f.s, 12 * f.s);
      }
    },
  },
  halcyra: {
    name: "Swallow kite",
    c: 0xffffff,
    h: HUA_RED,
    burst: "ray",
    draw: (f) => {
      // A swallow kite flies high behind on its line, its tail streaming.
      const s = f.s * f.boost,
        x = f.x + 18 * f.s + Math.sin(f.t / 700) * 5 * f.s,
        y = f.headY - 26 * f.s + Math.cos(f.t / 900) * 3 * f.s;
      f.under
        .lineStyle(0.8 * f.s, 0xc8b890, 0.9)
        .lineBetween(f.x + 4 * f.s, f.body, x, y + 6 * s);
      f.under
        .fillStyle(f.c, 1)
        .fillTriangle(x, y - 4 * s, x - 16 * s, y + 2 * s, x, y + 4 * s)
        .fillTriangle(x, y - 4 * s, x + 16 * s, y + 2 * s, x, y + 4 * s);
      f.under
        .fillStyle(f.h, 1)
        .fillTriangle(
          x - 3 * s,
          y + 4 * s,
          x,
          y + 14 * s,
          x - 6 * s,
          y + 14 * s,
        )
        .fillTriangle(
          x + 3 * s,
          y + 4 * s,
          x,
          y + 14 * s,
          x + 6 * s,
          y + 14 * s,
        );
      f.under
        .fillStyle(0x2a5aa8, 1)
        .fillCircle(x - 9 * s, y + 1 * s, 1.6 * s)
        .fillCircle(x + 9 * s, y + 1 * s, 1.6 * s);
    },
  },
  sunbara: {
    name: "Red envelopes",
    c: 0xe8202e,
    h: HUA_GOLD,
    burst: "coin",
    draw: (f) => {
      // Red envelopes with gold seals drift down round the lucky visitor.
      const n = f.full ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const k = (f.t / 2400 + i / n) % 1;
        const x =
            f.x +
            (i - (n - 1) / 2) * 14 * f.s +
            Math.sin(f.t / 500 + i) * 4 * f.s,
          y = f.headY - 24 * f.s + k * 50 * f.s;
        const a = Math.sin(k * Math.PI);
        f.under
          .fillStyle(f.c, a)
          .fillRect(x - 3.6 * f.s, y - 5 * f.s, 7.2 * f.s, 10 * f.s);
        f.under.fillStyle(f.h, a).fillCircle(x, y - 0.6 * f.s, 1.6 * f.s);
      }
    },
  },
  astrabun: {
    name: "Mooncake ring",
    c: 0xd89a4a,
    h: 0xfff0c0,
    burst: "star",
    draw: (f) => {
      // Mooncakes circle Lord Rabbit, their pressed pattern glinting.
      const n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 3400, 26, 9, -8);
        const g = on(f, p.front);
        g.fillStyle(f.c, 1).fillCircle(p.x, p.y, 5 * f.s);
        g.lineStyle(0.8 * f.s, f.h, 0.9).strokeCircle(p.x, p.y, 3 * f.s);
      }
    },
  },
  wombolder: {
    name: "Cuju juggle",
    c: 0xc8823a,
    h: 0xfff3a8,
    burst: "pebble",
    draw: (f) => {
      // The leather ball is kicked up overhead and falls back, again and again.
      const s = f.s * f.boost,
        k = (f.t / 900) % 1,
        y = f.headY - 6 * f.s - Math.sin(k * Math.PI) * 26 * f.s;
      f.under.fillStyle(f.c, 1).fillCircle(f.x + 6 * f.s, y, 6 * s);
      f.under
        .lineStyle(0.9 * f.s, f.h, 1)
        .lineBetween(f.x + 6 * f.s - 6 * s, y, f.x + 6 * f.s + 6 * s, y)
        .lineBetween(f.x + 6 * f.s, y - 6 * s, f.x + 6 * f.s, y + 6 * s);
    },
  },
  shadopus: {
    name: "Sword light",
    c: 0xdff6ff,
    h: 0x5fb88a,
    burst: "ray",
    draw: (f) => {
      // Crescents of sword light sweep round, a jade glint at each tip.
      const n = f.full ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const a0 = f.t / 300 + (i / n) * TAU;
        f.under.lineStyle(2.4 * f.s, f.c, 0.8).strokePoints(
          curve(8, (u) => {
            const a = a0 + u * 1.4;
            return {
              x: f.x + Math.cos(a) * 28 * f.s * f.boost,
              y: f.body - 8 * f.s + Math.sin(a) * 10 * f.s * f.boost,
            };
          }),
        );
        dot(
          f.under,
          f.x + Math.cos(a0 + 1.4) * 28 * f.s * f.boost,
          f.body - 8 * f.s + Math.sin(a0 + 1.4) * 10 * f.s * f.boost,
          1.6 * f.s,
          f.h,
        );
      }
    },
  },
  pangrove: {
    name: "Tea leaves",
    c: 0x7ac84a,
    h: 0xffffff,
    burst: "leaf",
    draw: (f) => {
      // Fresh tea leaves spiral up round a cup that steams.
      const n = f.full ? 6 : 4;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 2600, 24, 8, -6 - i * 3);
        on(f, p.front)
          .fillStyle(f.c, 1)
          .fillEllipse(p.x, p.y, 6 * f.s, 3 * f.s);
      }
      const x = f.x + 26 * f.s,
        y = f.ground - 6 * f.s;
      f.under
        .fillStyle(0xf7f4ee, 1)
        .fillRect(x - 5 * f.s, y - 6 * f.s, 10 * f.s, 7 * f.s);
      const k = (f.t / 1500) % 1;
      f.under
        .fillStyle(f.h, 0.4 * Math.sin(k * Math.PI))
        .fillCircle(x, y - 10 * f.s - k * 16 * f.s, (1.6 + k * 2) * f.s);
    },
  },
  mossloth: {
    name: "Bonsai pine",
    c: 0x4aa86a,
    h: 0x6e4520,
    burst: "leaf",
    draw: (f) => {
      // A bonsai pine grows in its pot beside, its pads of needles filling in.
      const s = f.s * f.boost,
        x = f.x + 24 * f.s,
        y = f.ground - 6 * f.s,
        grow = Math.min(1, ((f.t / 1800) % 1) * 2);
      f.under
        .fillStyle(0x3a6a8a, 1)
        .fillRect(x - 9 * s, y - 4 * s, 18 * s, 6 * s);
      f.under.lineStyle(2 * f.s, f.h, 1).strokePoints([
        { x, y: y - 4 * s },
        { x: x - 3 * s, y: y - 12 * s },
        { x: x + 2 * s, y: y - 18 * s },
      ]);
      f.under
        .fillStyle(f.c, 1)
        .fillEllipse(x - 7 * s, y - 13 * s, 12 * s * grow, 5 * s)
        .fillEllipse(x + 6 * s, y - 18 * s, 10 * s * grow, 4.4 * s)
        .fillEllipse(x, y - 23 * s, 8 * s * grow, 4 * s);
    },
  },
};

// ---- Alma Mexicana: Mexican heritage, marigolds and papel picado. ----
const MEX_MARIGOLD = 0xff9a1a,
  MEX_PINK = 0xff3a8a,
  MEX_FIESTA = [0xff3a8a, 0xff9a1a, 0x1ab0a8, 0x8a3ad8, 0x2a9a4a, 0xd8323a];
/** A marigold: a ruffled orange ball at (x, y). */
const marigoldAt = (g: G, x: number, y: number, r: number, a = 1) =>
  g
    .fillStyle(MEX_MARIGOLD, a)
    .fillCircle(x, y, r)
    .fillStyle(0xffc04a, a)
    .fillCircle(x, y, r * 0.55);
const mex: Record<CharacterId, Signature> = {
  voltkit: {
    name: "Castillo wheel",
    c: 0xfff36a,
    h: MEX_PINK,
    burst: "spark",
    draw: (f) => {
      // A fireworks castillo's wheel spins beside, throwing sparks off its rim.
      const s = f.s * f.boost,
        x = f.x + 24 * f.s,
        y = f.headY - 4 * f.s,
        rot = f.t / 160,
        n = f.full ? 6 : 4;
      for (let i = 0; i < n; i++) {
        const a = rot + (i / n) * TAU;
        f.under
          .lineStyle(1.4 * f.s, MEX_FIESTA[i % 6], 1)
          .lineBetween(
            x,
            y,
            x + Math.cos(a) * 12 * s,
            y + Math.sin(a) * 12 * s,
          );
        sparkle(
          f.under,
          x + Math.cos(a + 0.5) * 16 * s,
          y + Math.sin(a + 0.5) * 16 * s,
          1.8 * f.s,
          f.c,
        );
      }
      f.under.fillStyle(f.h, 1).fillCircle(x, y, 2.6 * s);
    },
  },
  cindrake: {
    name: "Alebrije spiral",
    c: 0x1ab0a8,
    h: 0xff3a8a,
    burst: "confetti",
    draw: (f) => {
      // Painted dots spiral up round the alebrije in every colour.
      const n = f.full ? 12 : 8;
      for (let i = 0; i < n; i++) {
        const u = i / n,
          a = f.t / 700 + u * TAU * 1.5;
        const x = f.x + Math.cos(a) * (14 + u * 14) * f.s * f.boost,
          y = f.body - u * 40 * f.s;
        on(f, Math.sin(a) > 0)
          .fillStyle(MEX_FIESTA[i % 6], 1)
          .fillCircle(x, y, (1.4 + u) * f.s);
      }
    },
  },
  tidefin: {
    name: "Trajinera",
    c: 0xff3a8a,
    h: 0xff9a1a,
    burst: "bubble",
    draw: (f) => {
      // A flower-arched trajinera boat glides on the canal at the feet.
      const s = f.s * f.boost,
        x = f.x + Math.sin(f.t / 900) * 6 * f.s,
        y = f.ground + 6 * f.s;
      f.under
        .lineStyle(1.1 * f.s, 0x8ff0f0, 0.7)
        .strokeEllipse(f.x, f.ground + 4 * f.s, 70 * s, 16 * s);
      f.under
        .fillStyle(0x1ab0a8, 1)
        .fillRect(x - 22 * s, y - 3 * s, 44 * s, 6 * s);
      f.under
        .lineStyle(2 * f.s, f.c, 1)
        .strokePoints(
          curve(8, (u) => ({
            x: x - 20 * s + u * 40 * s,
            y: y - 3 * s - Math.sin(u * Math.PI) * 12 * s,
          })),
        );
      for (let i = 0; i < (f.full ? 5 : 3); i++) {
        const u = (i + 0.5) / (f.full ? 5 : 3);
        marigoldAt(
          f.under,
          x - 20 * s + u * 40 * s,
          y - 3 * s - Math.sin(u * Math.PI) * 12 * s,
          1.8 * f.s,
        );
      }
    },
  },
  auralynx: {
    name: "Serenata",
    c: 0xffffff,
    h: 0xf2c14e,
    burst: "star",
    draw: (f) => {
      // Music notes rise from the mariachi's song, swaying, in silver and gold.
      const n = f.full ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const k = (f.t / 1800 + i / n) % 1;
        const x =
            f.x + (i - (n - 1) / 2) * 12 * f.s + Math.sin(k * 6 + i) * 4 * f.s,
          y = f.headY + 4 * f.s - k * 40 * f.s;
        const a = Math.sin(k * Math.PI),
          c = i % 2 ? f.h : f.c;
        f.under.fillStyle(c, a).fillEllipse(x, y, 4 * f.s, 3 * f.s);
        f.under
          .lineStyle(1 * f.s, c, a)
          .lineBetween(x + 1.8 * f.s, y, x + 1.8 * f.s, y - 8 * f.s);
      }
    },
  },
  lumoth: {
    name: "Monarch migration",
    c: 0xff9a1a,
    h: 0x24222c,
    burst: "leaf",
    draw: (f) => {
      // Monarch butterflies flutter round in a loop, wings beating.
      const n = f.full ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 3200, 28, 10, -12);
        const g = on(f, p.front),
          flap = 0.4 + 0.6 * Math.abs(Math.sin(f.t / 90 + i));
        g.fillStyle(f.c, 1)
          .fillTriangle(
            p.x,
            p.y,
            p.x - 6 * f.s * flap,
            p.y - 5 * f.s,
            p.x - 5 * f.s * flap,
            p.y + 3 * f.s,
          )
          .fillTriangle(
            p.x,
            p.y,
            p.x + 6 * f.s * flap,
            p.y - 5 * f.s,
            p.x + 5 * f.s * flap,
            p.y + 3 * f.s,
          );
        g.fillStyle(f.h, 1).fillRect(
          p.x - 0.5 * f.s,
          p.y - 3 * f.s,
          1 * f.s,
          6 * f.s,
        );
      }
    },
  },
  mystowl: {
    name: "Lotería cards",
    c: 0xf7f4ee,
    h: 0xff3a8a,
    burst: "confetti",
    draw: (f) => {
      // Lotería cards fan out overhead, each with its bright picture.
      const s = f.s * f.boost,
        n = f.full ? 5 : 3,
        spread = 0.6 + 0.4 * wave(f.t / 1500);
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.35 * spread;
        const x = f.x + Math.cos(a) * 26 * s,
          y = f.headY + 8 * f.s + Math.sin(a) * 26 * s;
        f.under
          .fillStyle(f.c, 1)
          .fillRect(x - 5 * s, y - 7 * s, 10 * s, 14 * s);
        f.under.fillStyle(MEX_FIESTA[i % 6], 1).fillCircle(x, y, 3 * s);
      }
    },
  },
  terradon: {
    name: "Talavera plates",
    c: 0x1f4fb8,
    h: 0xf7f4ee,
    burst: "pebble",
    draw: (f) => {
      // Blue-and-white Talavera plates circle round, their centres glowing.
      const n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 3600, 28, 9, -6);
        const g = on(f, p.front);
        g.fillStyle(f.h, 1).fillCircle(p.x, p.y, 6 * f.s);
        g.lineStyle(1.2 * f.s, f.c, 1).strokeCircle(p.x, p.y, 4.6 * f.s);
        g.fillStyle(f.c, 1).fillPoints(
          markPts(p.x, p.y, 3 * f.s, 8, 0.45, f.t / 1500),
          true,
        );
      }
    },
  },
  duskveil: {
    name: "Marigold path",
    c: 0xff9a1a,
    h: 0x8a3ad8,
    burst: "leaf",
    draw: (f) => {
      // Marigolds drift round the Catrina in a slow ring, glowing.
      const n = f.full ? 6 : 4;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 4200, 28, 9, -10);
        marigoldAt(
          on(f, p.front),
          p.x,
          p.y + Math.sin(f.t / 400 + i) * 2 * f.s,
          3 * f.s,
        );
      }
    },
  },
  coilemur: {
    name: "Champion's belt",
    c: 0xf2c14e,
    h: 0xff3a8a,
    burst: "star",
    draw: (f) => {
      // The championship belt rises overhead, stars bursting round it.
      const s = f.s * f.boost,
        x = f.x,
        y = f.headY - 16 * f.s - wave(f.t / 1200) * 3 * f.s;
      f.under
        .fillStyle(0x5a3a22, 1)
        .fillRect(x - 22 * s, y - 3 * s, 44 * s, 6 * s);
      f.under.fillStyle(f.c, 1).fillEllipse(x, y, 18 * s, 12 * s);
      f.under.fillStyle(f.h, 1).fillCircle(x, y, 3 * s);
      for (let i = 0; i < (f.full ? 4 : 2); i++)
        sparkle(
          f.under,
          x + (i % 2 ? 1 : -1) * (14 + i * 4) * s,
          y - 8 * s + i * 3 * s,
          2 * f.s,
          0xffffff,
          wave(f.t / 500 + i * 0.3),
        );
    },
  },
  pyranda: {
    name: "Elote ring",
    c: 0xffd84a,
    h: 0xd8323a,
    burst: "spark",
    draw: (f) => {
      // Ears of corn on their sticks circle round, dusted with chile.
      const n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 3000, 26, 8, -8);
        const g = on(f, p.front);
        g.fillStyle(f.c, 1).fillEllipse(p.x, p.y, 5 * f.s, 11 * f.s);
        g.fillStyle(f.h, 1)
          .fillCircle(p.x - 1 * f.s, p.y - 2 * f.s, 0.8 * f.s)
          .fillCircle(p.x + 1 * f.s, p.y + 2 * f.s, 0.8 * f.s);
      }
    },
  },
  glacelle: {
    name: "Paleta ring",
    c: 0xff5a8a,
    h: 0xe8d0a0,
    burst: "flake",
    draw: (f) => {
      // Ice pops in every flavour circle round on their sticks.
      const cols = [0xff5a8a, 0xffd84a, 0x7ae07a, 0x9a6aff],
        n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 3200, 26, 8, -8);
        const g = on(f, p.front);
        g.lineStyle(1 * f.s, f.h, 1).lineBetween(
          p.x,
          p.y + 4 * f.s,
          p.x,
          p.y + 9 * f.s,
        );
        g.fillStyle(cols[i % 4], 1).fillRect(
          p.x - 3 * f.s,
          p.y - 6 * f.s,
          6 * f.s,
          10 * f.s,
        );
      }
    },
  },
  halcyra: {
    name: "Folklórico skirt",
    c: 0xff3a8a,
    h: 0x1ab0a8,
    burst: "confetti",
    draw: (f) => {
      // A ribboned skirt swirls open round the dancer in bands of colour.
      const s = f.s * f.boost,
        open = 0.6 + 0.4 * wave(f.t / 900);
      for (let i = 0; i < (f.full ? 5 : 3); i++) {
        const r = (34 - i * 5) * s * open;
        f.under
          .lineStyle(3 * f.s, MEX_FIESTA[i % 6], 0.9)
          .strokeEllipse(f.x, f.ground - 4 * f.s - i * 2 * f.s, r * 2, r * 0.6);
      }
    },
  },
  sunbara: {
    name: "Pan dulce",
    c: 0xf4c08a,
    h: 0xffd0e0,
    burst: "coin",
    draw: (f) => {
      // Conchas circle the baker, their sugar shells pink and white.
      const n = f.full ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const p = orbit(f, i, n, 3400, 26, 9, -8);
        const g = on(f, p.front);
        g.fillStyle(f.c, 1).fillEllipse(
          p.x,
          p.y + 1.6 * f.s,
          11 * f.s,
          7 * f.s,
        );
        g.fillStyle(i % 2 ? f.h : 0xffffff, 1).fillEllipse(
          p.x,
          p.y,
          10 * f.s,
          5 * f.s,
        );
      }
    },
  },
  astrabun: {
    name: "Star piñata",
    c: 0xff3a8a,
    h: 0xffd84a,
    burst: "confetti",
    draw: (f) => {
      // A star piñata swings overhead on its rope, sweets dropping from it.
      const s = f.s * f.boost,
        sw = Math.sin(f.t / 400) * 0.4,
        x = f.x + Math.sin(sw) * 26 * f.s,
        y = f.headY - 26 * f.s + Math.cos(sw) * 8 * f.s;
      f.under
        .lineStyle(0.8 * f.s, 0xc8b890, 1)
        .lineBetween(f.x, f.headY - 50 * f.s, x, y);
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i / 5) * TAU;
        f.under
          .fillStyle(MEX_FIESTA[i], 1)
          .fillTriangle(
            x + Math.cos(a - 0.3) * 5 * s,
            y + Math.sin(a - 0.3) * 5 * s,
            x + Math.cos(a + 0.3) * 5 * s,
            y + Math.sin(a + 0.3) * 5 * s,
            x + Math.cos(a) * 14 * s,
            y + Math.sin(a) * 14 * s,
          );
      }
      f.under.fillStyle(f.h, 1).fillCircle(x, y, 5 * s);
      const k = (f.t / 700) % 1;
      dot(
        f.under,
        x + 3 * s,
        y + 6 * s + k * 30 * f.s,
        1.6 * f.s,
        MEX_FIESTA[Math.floor(f.t / 700) % 6],
        1 - k,
      );
    },
  },
  wombolder: {
    name: "Colossal head",
    c: 0x6a6a62,
    h: 0x3ac88a,
    burst: "pebble",
    draw: (f) => {
      // A colossal basalt head rises behind, its jade ear spools glowing.
      const s = f.s * f.boost,
        x = f.x - 24 * f.s,
        y = f.headY + 2 * f.s;
      f.under.fillStyle(f.c, 1).fillEllipse(x, y, 26 * s, 30 * s);
      f.under.fillStyle(0x5a5a54, 1).fillEllipse(x, y - 10 * s, 26 * s, 12 * s);
      f.under
        .fillStyle(0x4a4a44, 1)
        .fillEllipse(x - 5 * s, y + 1 * s, 4 * s, 2 * s)
        .fillEllipse(x + 5 * s, y + 1 * s, 4 * s, 2 * s)
        .fillEllipse(x, y + 8 * s, 8 * s, 3 * s);
      f.under
        .fillStyle(f.h, 0.6 + 0.4 * wave(f.t / 1000))
        .fillCircle(x - 13 * s, y + 2 * s, 2.4 * s)
        .fillCircle(x + 13 * s, y + 2 * s, 2.4 * s);
    },
  },
  shadopus: {
    name: "Marimba bars",
    c: 0xb8844a,
    h: 0xffe0a0,
    burst: "star",
    draw: (f) => {
      // Marimba bars stand behind and light up one after another, as played.
      const s = f.s * f.boost,
        n = f.full ? 8 : 5,
        hit = f.t / 150;
      for (let i = 0; i < n; i++) {
        const x = f.x - 28 * s + i * (56 / (n - 1)) * s,
          h = (16 - i * 1.2) * s;
        // Each bar lights as it is struck and dims as the next one sounds.
        const lit = fadeInOut((((hit - i) % n) + n) % n, 0.2, 0.5);
        f.under
          .fillStyle(mixColour(f.c, f.h, lit), 1)
          .fillRect(x - 2.6 * s, f.headY - 10 * f.s - h / 2, 5.2 * s, h);
      }
    },
  },
  pangrove: {
    name: "Nopal bloom",
    c: 0x2a9a4a,
    h: 0xe83a7a,
    burst: "leaf",
    draw: (f) => {
      // Nopal pads grow up beside, prickly pears ripening on their rims.
      const s = f.s * f.boost,
        x = f.x + 24 * f.s,
        y = f.ground - 6 * f.s,
        grow = Math.min(1, ((f.t / 1800) % 1) * 2);
      f.under.fillStyle(f.c, 1).fillEllipse(x, y - 8 * s, 10 * s, 16 * s);
      f.under
        .fillStyle(f.c, 1)
        .fillEllipse(x - 7 * s, y - 20 * s, 8 * s * grow, 13 * s * grow)
        .fillEllipse(x + 7 * s, y - 20 * s, 8 * s * grow, 13 * s * grow);
      f.under
        .fillStyle(f.h, 1)
        .fillEllipse(x - 7 * s, y - 28 * s * grow, 3 * s, 4 * s)
        .fillEllipse(x + 7 * s, y - 28 * s * grow, 3 * s, 4 * s);
    },
  },
  mossloth: {
    name: "Floating garden",
    c: 0x2a9a4a,
    h: 0xff9a1a,
    burst: "leaf",
    draw: (f) => {
      // A chinampa garden floats round the feet, its marigolds blooming in turn.
      const s = f.s * f.boost;
      f.under
        .fillStyle(0x6e4520, 1)
        .fillEllipse(f.x, f.ground + 2 * f.s, 66 * s, 16 * s);
      f.under.fillStyle(f.c, 1).fillEllipse(f.x, f.ground, 60 * s, 12 * s);
      for (let i = 0; i < (f.full ? 6 : 4); i++) {
        const a = (i / (f.full ? 6 : 4)) * TAU;
        marigoldAt(
          f.under,
          f.x + Math.cos(a) * 26 * s,
          f.ground + Math.sin(a) * 5 * s - 2 * f.s,
          (1.6 + 1.2 * wave(f.t / 900 + i * 0.2)) * f.s,
        );
      }
    },
  },
};

const TABLES: [string, Record<CharacterId, Signature>][] = [
  ["nova-vanguard", vanguard],
  ["sky-pirates", pirates],
  ["hon-viet", viet],
  ["stars-stripes", stars],
  ["sun-dynasty", sun],
  ["wa-no-kokoro", wa],
  ["arirang", han],
  ["hua-yun", hua],
  ["alma-mexicana", mex],
];
/** Every signature by skin id. */
export const EPIC_SIGNATURES: Record<string, Signature> = Object.fromEntries(
  TABLES.flatMap(([suffix, table]) =>
    Object.entries(table).map(([id, sig]) => [`${id}-${suffix}`, sig]),
  ),
);

/** How long a champion's own motif stays out once summoned. */
const FLOURISH_MS = 1900;
/** How long after an ultimate goes off its motif comes out (the
 * ultimate moment's flash is 180–220 ms; a caster's own burst a little more). */
const ULT_MOTIF_DELAY_MS = 350;
/** Fighters whose motif out now was summoned by an ultimate. */
const ULT_SUMMONED = new WeakSet<object>();
/**
 * An ultimate's motif swells to 1.5× (its peak held to 250 ms)
 * so it reads at battle size, then eases back to its size by 650 ms. Only
 * with the ambient budget (on Low, only yours), like every flourish.
 */
export function ultBoost(ms: number) {
  if (ms < 120) return Math.min(1.5, 0.6 + 0.9 * easeOutBack(ms / 120));
  if (ms < 250) return 1.5;
  const k = Math.min(1, (ms - 250) / 400);
  return 1.5 - 0.5 * (1 - (1 - k) * (1 - k));
}
/** When each fighter's motif was last summoned (ultimate, landing, win). */
const FLOURISHES = new WeakMap<object, number>();
const isPirate = (skin: string) => skin.endsWith("-sky-pirates");
const isViet = (skin: string) => skin.endsWith("-hon-viet");
const isStars = (skin: string) => skin.endsWith("-stars-stripes");
const isSun = (skin: string) => skin.endsWith("-sun-dynasty");
/** Sun Dynasty's sun-mosaic landing and winged-sunrise victory, drawn over time. */
const SUN_MOMENTS = new WeakMap<object, { land?: number; win?: number }>();
const SUN_LAND_MS = 1300,
  SUN_WIN_MS = 1900;
/** Stars & Stripes' Walk-of-Fame landing and fireworks victory, drawn over time. */
const STARS_MOMENTS = new WeakMap<object, { land?: number; win?: number }>();
const STARS_LAND_MS = 1300,
  STARS_WIN_MS = 1900;
/** Hồn Việt's drum landing and lantern victory, drawn over time. */
const VIET_MOMENTS = new WeakMap<object, { land?: number; win?: number }>();
const VIET_LAND_MS = 1200,
  VIET_WIN_MS = 1800;
/** A Sky Pirate's anchor landing and treasure victory, drawn over time. */
const PIRATE_MOMENTS = new WeakMap<object, { land?: number; win?: number }>();
const LAND_MS = 1100,
  WIN_MS = 1400;
/**
 * The same Graphics with every fill and line drawn at a fraction of its
 * alpha, so a motif can fade in and out without each one knowing about it.
 */
function faded(g: G, a: number): G {
  if (a >= 1) return g;
  const p: G = new Proxy(g, {
    get(t, k) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- a Proxy over the canvas context reads any of its members
      const v = (t as any)[k];
      if (typeof v !== "function") return v;
      if (k === "fillStyle")
        return (c: number, al = 1) => (t.fillStyle(c, al * a), p);
      if (k === "lineStyle")
        return (w: number, c: number, al = 1) => (t.lineStyle(w, c, al * a), p);
      return (...args: unknown[]) => {
        const r = v.apply(t, args);
        return r === t ? p : r;
      };
    },
  });
  return p;
}
/** Ease out with a little overshoot: a pop that settles (0 → ~1.1 → 1). */
const easeOutBack = (x: number) => {
  const c1 = 1.70158,
    c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

/**
 * Heritage sets (one for each of the game's languages' countries): each
 * gives its moments as data, so a new set adds an entry here rather than a
 * branch in `drawEpicSignature`. A set brings its aura marks, its idle
 * light and trail (`suit`), a burst at the landing's first frame, and its
 * landing and victory drawn over time (`land` and `win`, k from 0 to 1).
 */
interface Heritage {
  /** The collection's mark on the aura's ring (see AURA_MARKS). */
  mark: { n: number; inner: number; colors: number[] | null };
  landMs: number;
  winMs: number;
  /** Idle light on the costume and the trail when moving. */
  suit: (f: Frame) => void;
  /** Particles thrown the moment it lands. */
  landBurst?: (ctx: FxContext, ground: number) => void;
  land: (f: Frame, k: number) => void;
  win: (f: Frame, k: number) => void;
}
const HERITAGE: Record<string, Heritage> = {
  // Wa no Kokoro: sakura petals on the move, a ring of paper lanterns that
  // pops up round the feet on landing, and a hanabi (a chrysanthemum
  // firework with drooping willow trails) bursting behind on victory.
  "wa-no-kokoro": {
    mark: { n: 5, inner: 0.55, colors: [WA_SAKURA, WA_GOLD] },
    landMs: 1300,
    winMs: 1900,
    suit: (f) => {
      const { ctx, s } = f;
      f.g
        .fillStyle(0xffe0c4, 0.25 + 0.25 * wave(f.t / 1600))
        .fillCircle(f.x, f.body - 5 * s, 1.6 * s);
      const petal = (
        x: number,
        y: number,
        vx: number,
        vy: number,
        behind: boolean,
      ) =>
        ctx.emit({
          x,
          y,
          vx,
          vy,
          life: 1.2,
          size: 1.8 * ctx.sc,
          color: Math.random() < 0.7 ? WA_SAKURA : 0xffffff,
          to: 0xffe0ea,
          shape: "leaf",
          spin: (Math.random() - 0.5) * 8,
          behind,
          drag: 1.2,
          fadeIn: 0.15,
          sway: 3,
        });
      if (f.full && ctx.chance(0.8, ctx.dt))
        petal(
          f.x + (Math.random() - 0.5) * 30 * s,
          f.headY - 6 * s,
          (Math.random() - 0.5) * 10,
          12,
          Math.random() < 0.5,
        );
      if (
        ctx.dashing
          ? ctx.chance(24, ctx.dt)
          : ctx.moving && ctx.chance(f.full ? 6 : 3, ctx.dt)
      ) {
        const back = ctx.angle + Math.PI;
        petal(
          f.x + Math.cos(back) * 8 * s + (Math.random() - 0.5) * 10 * s,
          f.ground - 4 * s,
          Math.cos(back) * 40 + (Math.random() - 0.5) * 20,
          -20 - Math.random() * 20,
          true,
        );
      }
    },
    landBurst: (ctx, ground) => {
      // A puff of sakura petals off the ground.
      const n = ctx.ambient ? 10 : 5;
      for (let i = 0; i < n; i++) {
        const ang = Math.PI + ((i + 0.5) / n) * Math.PI;
        ctx.emit({
          x: ctx.x,
          y: ground - 4 * ctx.sc,
          vx: Math.cos(ang) * 110,
          vy: Math.sin(ang) * 90,
          life: 1,
          size: 2 * ctx.sc,
          color: i % 3 ? WA_SAKURA : 0xffffff,
          shape: "leaf",
          spin: 8,
          behind: true,
          drag: 2.5,
          fadeIn: 0.05,
          sway: 2,
        });
      }
    },
    land: (f, k) => {
      // Eight chochin pop up one after another round the feet, glowing,
      // on a ring of light that spreads and fades.
      const s = f.ctx.sc * 1.35;
      const flat = f.ctx.flat ?? WORLD_ART.groundY;
      const a = k < 0.7 ? Math.min(1, k / 0.12) : (1 - k) / 0.3;
      const r = 32 * s * (0.5 + 0.5 * easeOutBack(Math.min(1, k / 0.35)));
      flatRing(f, f.x, f.ground, r, r * flat, WA_GOLD, 0.8 * a, 1.6 * s, 12);
      const n = f.ctx.ambient ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const pop = Math.min(1, Math.max(0, (k - i * 0.04) / 0.2));
        if (pop <= 0) continue;
        const ang = (i / n) * TAU + Math.PI / 2;
        const front = Math.sin(ang) > 0;
        const x = f.x + Math.cos(ang) * r,
          y = f.ground + Math.sin(ang) * r * flat - 8 * s * easeOutBack(pop);
        chochinAt(
          faded(on(f, front), a),
          x,
          y,
          s * 0.8 * Math.min(1.1, easeOutBack(pop)),
        );
      }
    },
    win: (f, k) => {
      // A hanabi: the rocket climbs, then a chrysanthemum of gold and sakura
      // bursts behind the champion, its trails drooping like a willow.
      const s = f.ctx.sc * 1.35;
      const x = f.x,
        top = f.headY - 34 * s;
      if (k < 0.22) {
        const y = f.body + (top - f.body) * (k / 0.22);
        f.under
          .lineStyle(1.6 * s, 0xfff3a8, 0.9)
          .lineBetween(x, y, x, y + 12 * s);
        return;
      }
      const b = (k - 0.22) / 0.78;
      const a = b < 0.7 ? 1 : (1 - b) / 0.3;
      const r = 34 * s * Math.sqrt(Math.min(1, b / 0.6));
      const n = f.ctx.ambient ? 14 : 9;
      if (b < 0.2)
        f.under
          .fillStyle(0xfff3c4, 0.5 * (1 - b / 0.2))
          .fillCircle(x, top, 12 * s);
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * TAU;
        const droop = b * b * 22 * s;
        const pts = curve(4, (u) => ({
          x: x + Math.cos(ang) * r * u,
          y: top + Math.sin(ang) * r * u + droop * u * u,
        }));
        f.under
          .lineStyle(1.4 * s, i % 2 ? WA_GOLD : WA_SAKURA, 0.85 * a)
          .strokePoints(pts);
      }
      // A second, smaller burst to one side.
      if (b > 0.25) {
        const b2 = Math.min(1, (b - 0.25) / 0.6);
        const r2 = 16 * s * Math.sqrt(b2),
          x2 = x + (f.fx > 0.3 ? -30 : 30) * s,
          y2 = top + 14 * s;
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * TAU;
          dot(
            f.under,
            x2 + Math.cos(ang) * r2,
            y2 + Math.sin(ang) * r2 + b2 * b2 * 6 * s,
            1.4 * s,
            i % 2 ? 0xffffff : WA_SAKURA,
            (1 - b2) * a,
          );
        }
      }
    },
  },
  // Arirang: a trail in the five colours, a bojagi (patchwork wrapping
  // cloth) unfolding on the ground on landing, and white sangmo ribbons
  // whirling behind on victory with confetti in the five colours.
  arirang: {
    mark: { n: 4, inner: 1, colors: [0x2f5fb8, 0xd8323a, 0xffd23a] },
    landMs: 1300,
    winMs: 1900,
    suit: (f) => {
      const { ctx, s } = f;
      f.g
        .fillStyle(0xc8ffe0, 0.25 + 0.25 * wave(f.t / 1600))
        .fillCircle(f.x, f.body - 5 * s, 1.6 * s);
      if (
        ctx.dashing
          ? ctx.chance(24, ctx.dt)
          : ctx.moving && ctx.chance(f.full ? 6 : 3, ctx.dt)
      ) {
        const back = ctx.angle + Math.PI;
        ctx.emit({
          x: f.x + Math.cos(back) * 8 * s + (Math.random() - 0.5) * 10 * s,
          y: f.ground - 4 * s,
          vx: Math.cos(back) * 40 + (Math.random() - 0.5) * 20,
          vy: -24 - Math.random() * 20,
          life: 0.8,
          size: 1.8 * ctx.sc,
          color: OBANG[Math.floor(Math.random() * 3)],
          shape: "confetti",
          spin: (Math.random() - 0.5) * 10,
          behind: true,
          drag: 2,
          fadeIn: 0.1,
        });
      }
    },
    landBurst: (ctx, ground) => {
      const n = ctx.ambient ? 10 : 5;
      for (let i = 0; i < n; i++) {
        const ang = Math.PI + ((i + 0.5) / n) * Math.PI;
        ctx.emit({
          x: ctx.x,
          y: ground - 4 * ctx.sc,
          vx: Math.cos(ang) * 110,
          vy: Math.sin(ang) * 90,
          life: 1,
          size: 2 * ctx.sc,
          color: OBANG[i % 4],
          shape: "confetti",
          spin: 8,
          behind: true,
          drag: 2.5,
          fadeIn: 0.05,
        });
      }
    },
    land: (f, k) => {
      // The bojagi: a square of patches in the five colours unfolds flat on
      // the ground under the feet, its corners turning out, then fades.
      const s = f.ctx.sc * 1.35;
      const flat = f.ctx.flat ?? WORLD_ART.groundY;
      const a = k < 0.7 ? Math.min(1, k / 0.12) : (1 - k) / 0.3;
      const r = 30 * s * (0.3 + 0.7 * easeOutBack(Math.min(1, k / 0.35)));
      const rot = Math.PI / 4 + k * 0.4;
      const P = (u: number, v: number) => {
        const x = (u - 0.5) * 2 * r,
          y = (v - 0.5) * 2 * r;
        return {
          x: f.x + x * Math.cos(rot) - y * Math.sin(rot),
          y: f.ground + (x * Math.sin(rot) + y * Math.cos(rot)) * flat,
        };
      };
      const n = 3;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const c = OBANG[(i * 2 + j) % 4];
          f.under
            .fillStyle(c, 0.9 * a)
            .fillPoints(
              [
                P(i / n, j / n),
                P((i + 1) / n, j / n),
                P((i + 1) / n, (j + 1) / n),
                P(i / n, (j + 1) / n),
              ],
              true,
            );
        }
      f.under
        .lineStyle(1.2 * s, 0xf2c14e, a)
        .strokePoints([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], true);
    },
    win: (f, k) => {
      // Three white sangmo ribbons whirl up behind in widening loops.
      const s = f.ctx.sc * 1.35;
      const a = k < 0.8 ? Math.min(1, k / 0.1) : (1 - k) / 0.2;
      const n = 3;
      for (let i = 0; i < n; i++) {
        const cx = f.x + (i - 1) * 26 * s,
          cy = f.headY - (10 + (i % 2) * 12) * s - k * 10 * s,
          a0 = k * 14 + i * 2;
        f.under.lineStyle(2.4 * s, 0xffffff, 0.95 * a).strokePoints(
          curve(12, (u) => {
            const ang = a0 - u * 4.6;
            const rr = (6 + 14 * Math.min(1, k / 0.4)) * s * (0.3 + 0.7 * u);
            return {
              x: cx + Math.cos(ang) * rr,
              y: cy + Math.sin(ang) * rr * 0.4,
            };
          }),
        );
        dot(f.under, cx, cy, 2 * s, OBANG[i], a);
      }
      if (f.ctx.chance(f.ctx.ambient ? 12 : 5, f.ctx.dt) && k < 0.7)
        f.ctx.emit({
          x: f.x + (Math.random() - 0.5) * 60 * s,
          y: f.headY - 30 * s,
          vx: (Math.random() - 0.5) * 20,
          vy: 20,
          life: 1.3,
          size: 2 * f.ctx.sc,
          color: OBANG[Math.floor(Math.random() * 3)],
          shape: "confetti",
          spin: 6,
          behind: true,
          drag: 1,
          fadeIn: 0.1,
        });
    },
  },
  // Hua Yun: a trail of red and gold sparks, a red paper-cut window flower
  // opening on the ground on landing, and a golden silk dragon weaving up
  // behind on victory as red and gold sparks fall.
  "hua-yun": {
    mark: { n: 8, inner: 0.7, colors: [HUA_RED, HUA_GOLD] },
    landMs: 1300,
    winMs: 1900,
    suit: (f) => {
      const { ctx, s } = f;
      f.g
        .fillStyle(0xffe08a, 0.25 + 0.25 * wave(f.t / 1600))
        .fillCircle(f.x, f.body - 5 * s, 1.6 * s);
      if (
        ctx.dashing
          ? ctx.chance(24, ctx.dt)
          : ctx.moving && ctx.chance(f.full ? 6 : 3, ctx.dt)
      ) {
        const back = ctx.angle + Math.PI;
        ctx.emit({
          x: f.x + Math.cos(back) * 8 * s + (Math.random() - 0.5) * 10 * s,
          y: f.ground - 3 * s,
          vx: Math.cos(back) * 40 + (Math.random() - 0.5) * 20,
          vy: -20 - Math.random() * 20,
          life: 0.7,
          size: 1.8 * ctx.sc,
          color: Math.random() < 0.5 ? HUA_RED : HUA_GOLD,
          shape: "spark",
          glow: true,
          behind: true,
          drag: 2,
          grow: 0.3,
        });
      }
    },
    landBurst: (ctx, ground) => {
      const n = ctx.ambient ? 10 : 5;
      for (let i = 0; i < n; i++) {
        const ang = Math.PI + ((i + 0.5) / n) * Math.PI;
        ctx.emit({
          x: ctx.x,
          y: ground - 4 * ctx.sc,
          vx: Math.cos(ang) * 110,
          vy: Math.sin(ang) * 90,
          life: 0.9,
          size: 2 * ctx.sc,
          color: i % 2 ? HUA_RED : HUA_GOLD,
          shape: "confetti",
          spin: 8,
          behind: true,
          drag: 2.5,
          fadeIn: 0.05,
        });
      }
    },
    land: (f, k) => {
      // The paper-cut: a red disc with petals cut round it and a ring of
      // holes, opening flat under the feet, then fading.
      const s = f.ctx.sc * 1.35;
      const flat = f.ctx.flat ?? WORLD_ART.groundY;
      const a = k < 0.7 ? Math.min(1, k / 0.12) : (1 - k) / 0.3;
      const r = 32 * s * (0.3 + 0.7 * easeOutBack(Math.min(1, k / 0.35)));
      const rot = k * 0.6;
      f.under.fillStyle(HUA_RED, 0.9 * a);
      for (let i = 0; i < 8; i++) {
        const ang = rot + (i / 8) * TAU;
        f.under.fillEllipse(
          f.x + Math.cos(ang) * r * 0.7,
          f.ground + Math.sin(ang) * r * 0.7 * flat,
          r * 0.55,
          r * 0.55 * flat,
        );
      }
      f.under
        .fillStyle(HUA_RED, a)
        .fillEllipse(f.x, f.ground, r * 1.2, r * 1.2 * flat);
      f.under.fillStyle(0xfff0c8, 0.85 * a);
      for (let i = 0; i < 8; i++) {
        const ang = rot + ((i + 0.5) / 8) * TAU;
        f.under.fillEllipse(
          f.x + Math.cos(ang) * r * 0.42,
          f.ground + Math.sin(ang) * r * 0.42 * flat,
          r * 0.16,
          r * 0.16 * flat,
        );
      }
      f.under
        .lineStyle(1.4 * s, HUA_GOLD, a)
        .strokeEllipse(f.x, f.ground, r * 2.1, r * 2.1 * flat);
    },
    win: (f, k) => {
      // The silk dragon: a chain of gold scales with a red head weaves up
      // behind the champion in an S, then curls round over its head.
      const s = f.ctx.sc * 1.35;
      const a = k < 0.8 ? Math.min(1, k / 0.1) : (1 - k) / 0.2;
      const n = f.ctx.ambient ? 12 : 8;
      const head = Math.min(1, k / 0.6);
      for (let i = n - 1; i >= 0; i--) {
        const u = Math.max(0, head - i * 0.06);
        const x = f.x + Math.sin(u * 7 + k * 4) * 26 * s,
          y = f.body - u * (f.body - (f.headY - 30 * s));
        dot(
          f.under,
          x,
          y,
          (i === 0 ? 5.4 : 4.2 - (i / n) * 1.6) * s,
          i === 0 ? HUA_RED : HUA_GOLD,
          a,
        );
      }
      if (f.ctx.chance(f.ctx.ambient ? 12 : 5, f.ctx.dt) && k < 0.7)
        f.ctx.emit({
          x: f.x + (Math.random() - 0.5) * 60 * s,
          y: f.headY - 30 * s,
          vx: (Math.random() - 0.5) * 20,
          vy: 20,
          life: 1.2,
          size: 1.8 * f.ctx.sc,
          color: Math.random() < 0.5 ? HUA_RED : HUA_GOLD,
          shape: "spark",
          glow: true,
          behind: true,
          drag: 1,
          fadeIn: 0.1,
        });
    },
  },
  // Alma Mexicana: a trail of marigold petals, a ring of marigolds that
  // blooms round the feet on landing, and strings of papel picado that
  // unfurl across behind on victory as confetti falls.
  "alma-mexicana": {
    mark: { n: 10, inner: 0.75, colors: [MEX_MARIGOLD, MEX_PINK] },
    landMs: 1300,
    winMs: 1900,
    suit: (f) => {
      const { ctx, s } = f;
      f.g
        .fillStyle(0xffd27a, 0.25 + 0.25 * wave(f.t / 1600))
        .fillCircle(f.x, f.body - 5 * s, 1.6 * s);
      if (
        ctx.dashing
          ? ctx.chance(24, ctx.dt)
          : ctx.moving && ctx.chance(f.full ? 6 : 3, ctx.dt)
      ) {
        const back = ctx.angle + Math.PI;
        ctx.emit({
          x: f.x + Math.cos(back) * 8 * s + (Math.random() - 0.5) * 10 * s,
          y: f.ground - 4 * s,
          vx: Math.cos(back) * 40 + (Math.random() - 0.5) * 20,
          vy: -20 - Math.random() * 20,
          life: 1,
          size: 1.8 * ctx.sc,
          color: Math.random() < 0.75 ? MEX_MARIGOLD : MEX_PINK,
          shape: "leaf",
          spin: (Math.random() - 0.5) * 8,
          behind: true,
          drag: 1.4,
          fadeIn: 0.1,
          sway: 3,
        });
      }
    },
    landBurst: (ctx, ground) => {
      const n = ctx.ambient ? 10 : 5;
      for (let i = 0; i < n; i++) {
        const ang = Math.PI + ((i + 0.5) / n) * Math.PI;
        ctx.emit({
          x: ctx.x,
          y: ground - 4 * ctx.sc,
          vx: Math.cos(ang) * 110,
          vy: Math.sin(ang) * 90,
          life: 1,
          size: 2 * ctx.sc,
          color: i % 3 ? MEX_MARIGOLD : MEX_PINK,
          shape: "leaf",
          spin: 8,
          behind: true,
          drag: 2.5,
          fadeIn: 0.05,
          sway: 2,
        });
      }
    },
    land: (f, k) => {
      // Marigolds bloom one after another in a ring round the feet.
      const s = f.ctx.sc * 1.35;
      const flat = f.ctx.flat ?? WORLD_ART.groundY;
      const a = k < 0.7 ? Math.min(1, k / 0.12) : (1 - k) / 0.3;
      const r = 30 * s * (0.5 + 0.5 * easeOutBack(Math.min(1, k / 0.35)));
      const n = f.ctx.ambient ? 12 : 8;
      for (let i = 0; i < n; i++) {
        const bloom = Math.min(1, Math.max(0, (k - i * 0.03) / 0.2));
        if (bloom <= 0) continue;
        const ang = (i / n) * TAU + Math.PI / 2;
        marigoldAt(
          on(f, Math.sin(ang) > 0),
          f.x + Math.cos(ang) * r,
          f.ground + Math.sin(ang) * r * flat,
          4 * s * Math.min(1.1, easeOutBack(bloom)),
          a,
        );
      }
    },
    win: (f, k) => {
      // Three strings of papel picado unfurl across behind, fluttering.
      const s = f.ctx.sc * 1.35;
      const a = k < 0.8 ? Math.min(1, k / 0.1) : (1 - k) / 0.2;
      const span = Math.min(1, k / 0.4);
      for (let row = 0; row < 3; row++) {
        const y0 = f.headY - (22 + row * 13) * s,
          w = (70 - row * 8) * s * span,
          n = f.ctx.ambient ? 7 : 5;
        f.under
          .lineStyle(0.8 * s, 0xe8e0d0, a)
          .strokePoints(
            curve(6, (u) => ({
              x: f.x - w / 2 + u * w,
              y: y0 + Math.sin(u * Math.PI) * 6 * s,
            })),
          );
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n,
            fx = f.x - w / 2 + u * w,
            fy = y0 + Math.sin(u * Math.PI) * 6 * s,
            flut = Math.sin(f.ctx.now / 120 + i + row) * 1.4 * s;
          f.under
            .fillStyle(MEX_FIESTA[(i + row) % 6], a)
            .fillRect(fx - 3.4 * s, fy, 6.8 * s, 8 * s + flut);
        }
      }
      if (f.ctx.chance(f.ctx.ambient ? 12 : 5, f.ctx.dt) && k < 0.7)
        f.ctx.emit({
          x: f.x + (Math.random() - 0.5) * 60 * s,
          y: f.headY - 36 * s,
          vx: (Math.random() - 0.5) * 20,
          vy: 20,
          life: 1.3,
          size: 2 * f.ctx.sc,
          color: MEX_FIESTA[Math.floor(Math.random() * 6)],
          shape: "confetti",
          spin: 6,
          behind: true,
          drag: 1,
          fadeIn: 0.1,
        });
    },
  },
};
/** The heritage set a skin belongs to, if any (its id after the champion's). */
const heritageOf = (skin: string) =>
  HERITAGE[skin.slice(skin.indexOf("-") + 1)];
/** Each fighter's heritage landing and victory, when they started. */
const HERITAGE_MOMENTS = new WeakMap<object, { land?: number; win?: number }>();
/** Draw a heritage set's landing and victory over the frames that follow. */
function heritageMoments(f: Frame, h: Heritage) {
  const m = HERITAGE_MOMENTS.get(f.ctx.g);
  if (!m) return;
  const { ctx } = f;
  if (m.land !== undefined) {
    const k = (ctx.now - m.land) / h.landMs;
    if (k < 0 || k > 1) m.land = undefined;
    else h.land(f, k);
  }
  if (m.win !== undefined) {
    const k = (ctx.now - m.win) / h.winMs;
    if (k < 0 || k > 1) m.win = undefined;
    else h.win(f, k);
  }
}

/**
 * Draw a Legendary skin's effects for one frame.
 *
 * Modelled on how premium skins work in League of Legends, Mobile Legends
 * and Brawl Stars: the effects live on the costume and on what the fighter
 * does, not on props circling it all the time.
 *
 *  - Idle: light that belongs to the suit itself (Nova's energy running
 *    along its seams into a breathing emblem; a glint sweeping a pirate's
 *    gold-edged brim and buckle) and, with the ambient budget, a few motes
 *    drifting off it with air resistance.
 *  - Moving: a trail at the feet (Nova's energy ripples and dash streaks;
 *    the pirates' sea-spray puffs and gold dust), like Legend skin trails.
 *  - Moments: the landing and victory of each collection, and the
 *    champion's own motif summoned with a pop on its ultimate, landing and
 *    victory, then gone.
 */
/**
 * Where a Legendary's body and chest lines are. The rig gives the ground and
 * the head top; a chibi champion's head is a little over half its height,
 * the chest just under it. Its height is taken at rest (`standing`), and
 * the body and chest hang from the moving head, so pieces on the back follow
 * the body as it bobs, leans, attacks and jumps (owner, 16 Dec), while the
 * ground stays down.
 */
export function signatureBody(ctx: FxContext, ground: number) {
  const tall = Math.max(10, ctx.standing ?? ground - ctx.headY);
  return { tall, body: ctx.headY + tall * 0.7, chest: ctx.headY + tall * 0.64 };
}

export function drawEpicSignature(ctx: FxContext, skin: string) {
  const sig = EPIC_SIGNATURES[skin];
  if (!sig || ctx.defeated) return;
  const { sc } = ctx;
  const ground = fxGroundY(ctx);
  const pirate = isPirate(skin),
    vn = isViet(skin),
    us = isStars(skin),
    sunCourt = isSun(skin),
    heritage = heritageOf(skin);
  // The motif answers the ultimate; Nova also shows it on landing and win
  // (Sky Pirates, Hồn Việt, Stars & Stripes and Sun Dynasty have moments
  // of their own there).
  // On an ultimate the motif
  // comes out once the ultimate's own flash has passed, so it is seen.
  if (ctx.ultimate) {
    FLOURISHES.set(ctx.g, ctx.now + ULT_MOTIF_DELAY_MS);
    ULT_SUMMONED.add(ctx.g);
  } else if (ctx.greeting || ctx.celebrating) {
    ULT_SUMMONED.delete(ctx.g);
    if (!pirate && !vn && !us && !sunCourt && !heritage)
      FLOURISHES.set(ctx.g, ctx.now);
  }
  if (heritage && (ctx.greeting || ctx.celebrating)) {
    // A heritage set's own landing or victory, drawn over the next frames.
    let m = HERITAGE_MOMENTS.get(ctx.g);
    if (!m) HERITAGE_MOMENTS.set(ctx.g, (m = {}));
    if (ctx.greeting) {
      m.land = ctx.now;
      heritage.landBurst?.(ctx, ground);
    } else m.win = ctx.now;
  } else if (us && (ctx.greeting || ctx.celebrating)) {
    // Stars & Stripes: a star of the Walk of Fame lights up under the feet
    // as spotlights sweep, or fireworks burst behind; drawn over time.
    let m = STARS_MOMENTS.get(ctx.g);
    if (!m) STARS_MOMENTS.set(ctx.g, (m = {}));
    if (ctx.greeting) m.land = ctx.now;
    else m.win = ctx.now;
  } else if (vn && (ctx.greeting || ctx.celebrating)) {
    // Hồn Việt: a Đông Sơn drum face lights up under the feet, or lanterns
    // rise behind the champion; drawn over the next frames.
    let m = VIET_MOMENTS.get(ctx.g);
    if (!m) VIET_MOMENTS.set(ctx.g, (m = {}));
    if (ctx.greeting) {
      m.land = ctx.now;
      // A burst of mai and đào petals off the drum.
      for (let i = 0; i < (ctx.ambient ? 10 : 5); i++) {
        const ang = Math.PI + ((i + 0.5) / (ctx.ambient ? 10 : 5)) * Math.PI;
        ctx.emit({
          x: ctx.x,
          y: ground - 4 * sc,
          vx: Math.cos(ang) * 120,
          vy: Math.sin(ang) * 90,
          life: 1,
          size: 2 * sc,
          color: i % 2 ? 0xffd84a : 0xff6a5a,
          shape: "leaf",
          spin: 8,
          behind: true,
          drag: 2.5,
          fadeIn: 0.05,
          sway: 2,
        });
      }
    } else m.win = ctx.now;
  } else if (sunCourt && (ctx.greeting || ctx.celebrating)) {
    // Sun Dynasty: a mosaic sun opens on the ground under the feet, or a
    // winged sun rises behind; drawn over the next frames.
    let m = SUN_MOMENTS.get(ctx.g);
    if (!m) SUN_MOMENTS.set(ctx.g, (m = {}));
    if (ctx.greeting) {
      m.land = ctx.now;
      // Gold sand thrown up off the mosaic.
      for (let i = 0; i < (ctx.ambient ? 10 : 5); i++) {
        const ang = Math.PI + ((i + 0.5) / (ctx.ambient ? 10 : 5)) * Math.PI;
        ctx.emit({
          x: ctx.x,
          y: ground - 3 * sc,
          vx: Math.cos(ang) * 110,
          vy: Math.sin(ang) * 80,
          life: 0.8,
          size: 1.8 * sc,
          color: i % 2 ? SUN_GOLD : SAND,
          shape: "dot",
          behind: true,
          drag: 3,
          fadeIn: 0.05,
        });
      }
    } else m.win = ctx.now;
  } else if (pirate && (ctx.greeting || ctx.celebrating)) {
    // Sky Pirates: an anchor drops and bites the ground, or a treasure chest
    // bursts open behind the captain; drawn over the next frames.
    let m = PIRATE_MOMENTS.get(ctx.g);
    if (!m) PIRATE_MOMENTS.set(ctx.g, (m = {}));
    if (ctx.greeting) m.land = ctx.now;
    else m.win = ctx.now;
  } else if (ctx.greeting) {
    // Nova hero landing: a column of the suit's light behind it, a ring
    // over the ground and motes that slow in the air as they rise.
    ctx.emit({
      x: ctx.x,
      y: ground,
      vx: 0,
      vy: 0,
      life: 1,
      size: 11 * sc,
      color: sig.c,
      shape: "beam",
      glow: true,
      behind: true,
      fadeIn: 0.12,
    });
    ctx.emit({
      x: ctx.x,
      y: ground,
      vx: 0,
      vy: 0,
      life: 0.7,
      size: 12 * sc,
      color: sig.h,
      shape: "shock",
    });
    for (let i = 0; i < (ctx.ambient ? 10 : 5); i++) {
      const a = Math.PI + (i / 9) * Math.PI;
      ctx.emit({
        x: ctx.x,
        y: ground - 2 * sc,
        vx: Math.cos(a) * 150,
        vy: Math.sin(a) * 70,
        life: 0.8,
        size: 2.4 * sc,
        color: sig.h,
        to: sig.c,
        shape: "dot",
        glow: true,
        behind: true,
        drag: 3,
        grow: 0.3,
      });
    }
  } else if (ctx.celebrating) {
    // Nova victory: a fan of stars rises behind the hero, slowing as it goes.
    for (let i = 0; i < (ctx.ambient ? 12 : 6); i++) {
      const a = -Math.PI * (0.15 + (0.7 * i) / 11);
      ctx.emit({
        x: ctx.x,
        y: ctx.headY + 6 * sc,
        vx: Math.cos(a) * 130,
        vy: Math.sin(a) * 160,
        life: 1.1,
        size: 2.8 * sc,
        color: 0xfff3c4,
        to: sig.c,
        shape: "star",
        glow: true,
        behind: true,
        drag: 2.2,
        fadeIn: 0.1,
        grow: 0.5,
      });
    }
  }
  if (ctx.ultimate) {
    // One burst in the motif's own shape, plus a ring on the ground.
    const n = ctx.ambient ? 11 : 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + Math.random() * 0.3;
      ctx.emit({
        x: ctx.x,
        y: ctx.y - 14 * sc,
        vx: Math.cos(a) * 150,
        vy: Math.sin(a) * 100 - 30,
        life: 0.8,
        size: 2.4 * sc,
        color: i % 2 ? sig.c : sig.h,
        shape: sig.burst,
        spin: (Math.random() - 0.5) * 10,
        behind: true,
        drag: 2.5,
        grow: 0.4,
      });
    }
    ctx.emit({
      x: ctx.x,
      y: ground,
      vx: 0,
      vy: 0,
      life: 0.6,
      size: 10 * sc,
      color: sig.c,
      shape: "shock",
    });
  }
  const { tall, body, chest } = signatureBody(ctx, ground);
  const headR = tall * HEAD_RADIUS;
  const frame: Frame = {
    ctx,
    g: ctx.g,
    under: ctx.under,
    x: ctx.x,
    y: ctx.y,
    body,
    chest,
    ground,
    headX: ctx.headX,
    headY: ctx.headY,
    headCY: ctx.headY + headR,
    headR,
    // Motifs are drawn in units a little larger than the rig's, so they read
    // beside a fighter rather than as specks on it.
    s: sc * 1.35,
    t: ctx.now,
    fx: Math.cos(ctx.angle),
    fy: Math.sin(ctx.angle),
    full: ctx.ambient,
    boost: 1,
    c: sig.c,
    h: sig.h,
  };
  const since = ctx.now - (FLOURISHES.get(ctx.g) ?? -Infinity);
  const summoned = since >= 0 && since < FLOURISH_MS;
  // While the motif is out the aura steps back to its pool and rim, so the
  // ultimate's frames cost no more than before.
  // (A story comic draws no skin on the ground: FxContext.noGround.)
  const auraMode = summoned ? "rim" : ctx.ambient ? "full" : "compact";
  if (!ctx.noGround)
    legendaryGroundAura(
      frame,
      heritage?.mark ??
        (pirate
          ? "sky-pirates"
          : vn
            ? "hon-viet"
            : us
              ? "stars-stripes"
              : sunCourt
                ? "sun-dynasty"
                : "nova-vanguard"),
      auraMode,
    );
  if (auraMode === "full") legendaryBodyLight(frame);
  if (heritage) heritage.suit(frame);
  else if (pirate) pirateSuit(frame);
  else if (vn) vietSuit(frame);
  else if (us) starsSuit(frame);
  else if (sunCourt) sunSuit(frame);
  else novaSuit(frame);
  // A living prop (legend-props.ts).
  drawLegendProp(ctx, skin);
  // The champion's own motif, summoned: it pops in with a little overshoot
  // as it fades up, holds, then eases back as it fades out.
  if (since >= 0 && since < FLOURISH_MS) {
    const k = since / FLOURISH_MS;
    const a = Math.min(1, k / 0.1, (1 - k) / 0.2);
    frame.boost =
      ULT_SUMMONED.has(ctx.g) && ctx.ambient
        ? ultBoost(since) * (1 - 0.15 * Math.max(0, (k - 0.8) / 0.2))
        : k < 0.16
          ? 0.6 + 0.4 * easeOutBack(k / 0.16)
          : 1 - 0.15 * Math.max(0, (k - 0.8) / 0.2);
    drawMotif(sig, frame, a);
    frame.boost = 1;
  }
  if (pirate) pirateMoments(frame);
  if (vn) vietMoments(frame);
  if (us) starsMoments(frame);
  if (sunCourt) sunMoments(frame);
  if (heritage) heritageMoments(frame, heritage);
}

/**
 * Draw a champion's motif on the frame's layers at alpha `a`, kept off the
 * caster's face (face-guard.ts): a shape that would cover it goes behind
 * the fighter. Leaves the frame's layers as they were.
 */
export function drawMotif(sig: Signature, frame: Frame, a: number) {
  const { g, under } = frame;
  frame.under = faded(under, a);
  frame.g = faceGuard(
    faded(g, a),
    frame.under,
    faceBox(frame.headX, frame.headCY, frame.headR, frame.fx),
  );
  sig.draw(frame);
  frame.g = g;
  frame.under = under;
}

/** Legendary's gold, the tier colour (TIER_COLORS.legendary). */
const LEGEND_GOLD = 0xffbf3c;
/** The ink edge under the Legendary rim. */
const LEGEND_INK = 0x2a1a0e;
/**
 * Each collection's mark on the aura's ring: a small shape with `n` points
 * (`inner` is the notch depth, 1 for a plain polygon) in its colours.
 */
const AURA_MARKS: Record<
  string,
  { n: number; inner: number; colors: number[] | null }
> = {
  // Nova Vanguard: hex pips in the suit's own glow.
  "nova-vanguard": { n: 6, inner: 1, colors: null },
  // Sky Pirates: compass points in gold.
  "sky-pirates": { n: 4, inner: 0.34, colors: [0xffd36b] },
  // Hồn Việt: the Đông Sơn drum's sun in gold.
  "hon-viet": { n: 8, inner: 0.45, colors: [0xffd84a] },
  // Stars & Stripes: red and blue stars.
  "stars-stripes": { n: 5, inner: 0.45, colors: [0xe8434b, 0x5b8cff] },
  // Sun Dynasty: twelve-rayed suns in gold and lapis.
  "sun-dynasty": { n: 12, inner: 0.62, colors: [0xffd84a, 0x3a6ad0] },
};
const markPts = (
  x: number,
  y: number,
  r: number,
  n: number,
  inner: number,
  rot: number,
) =>
  inner >= 1
    ? poly(x, y, r, n, rot)
    : Array.from({ length: n * 2 }, (_, i) => {
        const a = -Math.PI / 2 + rot + (i * Math.PI) / n;
        const rr = i % 2 ? r * inner : r;
        return { x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr };
      });

/**
 * The Legendary aura, worn at rest so the tier reads from across the court:
 * a pool of the skin's light under the feet, a gold rim round them with a
 * comet of light running along it, and (with the ambient budget) a second
 * comet, the collection's marks turning slowly on the rim, a soft light
 * behind the shoulders and two glints rising either side of the body, off
 * the face. Lighter than a Mythical's rune circle and seal, and stateless:
 * a function of time only. "rim" (while the motif is out): 6 calls;
 * compact: 10; full: at most 25.
 */
/** How long a comet takes round the Legendary aura's rim (ms). Its marks
 * turn at every aura's speed (aura-turn.ts). */
const LEGEND_COMET_MS = 2200;

/** The aura's breath, one for its ground and its light. */
const auraBreath = (f: Frame) => wave(f.t / 2400);

/** The aura's half on the ground: the pool, the rim, its comets and marks. */
function legendaryGroundAura(
  f: Frame,
  collection: string | Heritage["mark"],
  mode: "rim" | "compact" | "full",
) {
  const full = mode === "full";
  const { s, t } = f;
  const flat = f.ctx.flat ?? WORLD_ART.groundY;
  const rx = 25 * s,
    ry = rx * flat;
  const breathe = auraBreath(f);
  // The pool of light, and the gold rim (its near half over the feet).
  // An ink edge under the
  // gold rim, so it stays apart from a warm champion's own ring (Voltkit,
  // Coilemur, Sunbara...) and from a light court. Within the compact
  // budget it takes the pool's call: the pool only draws in full.
  if (full)
    f.under
      .fillStyle(f.c, 0.1 + 0.06 * breathe)
      .fillEllipse(f.x, f.ground, rx * 2.3, ry * 2.3);
  f.under
    .lineStyle(3.6 * s, LEGEND_INK, 0.5)
    .strokeEllipse(f.x, f.ground, rx * 2, ry * 2);
  flatRing(
    f,
    f.x,
    f.ground,
    rx,
    ry,
    LEGEND_GOLD,
    0.7 + 0.25 * breathe,
    1.8 * s,
    10,
  );
  if (mode === "rim") return;
  // Comets of light running round the rim, each a tail and a bright head.
  const comets = full ? 2 : 1;
  const heads: { x: number; y: number; front: boolean }[] = [];
  f.under.lineStyle(2 * s, f.c, 0.7);
  for (let i = 0; i < comets; i++) {
    const a = (t / LEGEND_COMET_MS) * TAU + i * Math.PI;
    // Round enough to follow the rim's bend at the sides (one call still).
    f.under.strokePoints(
      curve(16, (u) => {
        const b = a - 0.9 * (1 - u);
        return { x: f.x + Math.cos(b) * rx, y: f.ground + Math.sin(b) * ry };
      }),
    );
    heads.push({
      x: f.x + Math.cos(a) * rx,
      y: f.ground + Math.sin(a) * ry,
      front: Math.sin(a) > 0,
    });
  }
  for (const p of heads)
    on(f, p.front)
      .fillStyle(0xffffff, 0.95)
      .fillCircle(p.x, p.y, 1.7 * s);
  if (!full) return;
  // The collection's marks, turning slowly on the rim.
  const mark =
    typeof collection === "string"
      ? (AURA_MARKS[collection] ?? AURA_MARKS["nova-vanguard"])
      : collection;
  const colors = mark.colors ?? [f.c];
  const rot = auraTurn(t);
  colors.forEach((c, ci) => {
    f.under.fillStyle(c, 0.95);
    for (let i = ci; i < 4; i += colors.length) {
      const a = rot + (i * Math.PI) / 2;
      f.under.fillPoints(
        markPts(
          f.x + Math.cos(a) * rx,
          f.ground + Math.sin(a) * ry,
          3.4 * s,
          mark.n,
          mark.inner,
          rot * 2,
        ),
        true,
      );
    }
  });
}

/** The aura's half round the body: a light behind it, a glint each side. */
function legendaryBodyLight(f: Frame) {
  const { s, t } = f;
  const breathe = auraBreath(f);
  // A soft light behind the shoulders.
  f.under
    .fillStyle(f.c, 0.07 + 0.05 * breathe)
    .fillCircle(f.x, f.chest, f.headR * 1.7);
  // Two glints rise either side of the body, fading in and out.
  for (const side of [-1, 1]) {
    const k = (t / 1700 + (side > 0 ? 0.5 : 0)) % 1;
    const a = Math.sin(k * Math.PI);
    const gx = f.x + side * (f.headR + 5 * s),
      gy = f.body - k * 26 * s,
      r = (1 + 1.4 * a) * s;
    f.under.fillStyle(f.h, 0.9 * a).fillPoints(
      [
        { x: gx, y: gy - r * 1.8 },
        { x: gx + r * 0.6, y: gy },
        { x: gx, y: gy + r * 1.8 },
        { x: gx - r * 0.6, y: gy },
      ],
      true,
    );
  }
}

/** Nova Vanguard: energy running along the suit's seams into its emblem. */
function novaSuit(f: Frame) {
  const { ctx, s } = f;
  const ex = f.x,
    ey = f.body - 2 * s;
  // The emblem breathes.
  const b = wave(f.t / 1800);
  f.g.fillStyle(f.c, 0.1 + 0.1 * b).fillCircle(ex, ey, 7 * s);
  f.g.fillStyle(f.h, 0.45 + 0.35 * b).fillCircle(ex, ey, 1.8 * s);
  // A pulse runs up one seam, through the emblem and down the other, with a
  // short fading tail, every couple of seconds.
  const seam = [
    [-10, 11],
    [-5, 2],
    [0, -2],
    [5, 2],
    [10, 11],
  ].map(([u, v]) => ({ x: ex + u * s, y: ey + v * s }));
  const at = (q: number) => {
    const p = Math.max(0, Math.min(0.9999, q)) * (seam.length - 1);
    const i = Math.floor(p),
      r = p - i;
    return {
      x: seam[i].x + (seam[i + 1].x - seam[i].x) * r,
      y: seam[i].y + (seam[i + 1].y - seam[i].y) * r,
    };
  };
  const k = (f.t / 2200) % 1;
  if (k < 0.55) {
    const head = k / 0.55,
      // The run of light fades in as it sets off and out as it arrives.
      lit = fadeInOut(head, 0.1, 0.15);
    for (let i = 0; i < (f.full ? 4 : 2); i++) {
      const q = head - i * 0.06;
      if (q < 0) continue;
      const p = at(q);
      dot(
        f.g,
        p.x,
        p.y,
        (1.6 - i * 0.3) * s,
        i ? f.c : f.h,
        (0.9 - i * 0.2) * lit,
      );
    }
  }
  // With the ambient budget, motes lift off the emblem and slow in the air.
  if (f.full && ctx.chance(3, ctx.dt))
    ctx.emit({
      x: ex + (Math.random() - 0.5) * 6 * s,
      y: ey,
      vx: (Math.random() - 0.5) * 24,
      vy: -42 - Math.random() * 18,
      life: 1,
      size: 1.4 * s,
      color: f.h,
      to: f.c,
      shape: "dot",
      glow: true,
      drag: 1.6,
      grow: 0.3,
      fadeIn: 0.2,
      sway: 2,
    });
  // Moving: energy ripples where the feet land; dashing: light streaks.
  if (
    ctx.dashing
      ? ctx.chance(30, ctx.dt)
      : ctx.moving && ctx.chance(f.full ? 6 : 3, ctx.dt)
  ) {
    const side = Math.random() < 0.5 ? -1 : 1;
    ctx.emit({
      x: f.x + side * 5 * s,
      y: f.ground,
      vx: 0,
      vy: 0,
      life: 0.5,
      size: 3 * ctx.sc,
      color: f.c,
      shape: "shock",
      behind: true,
    });
    if (ctx.dashing) {
      const back = ctx.angle + Math.PI;
      ctx.emit({
        x: f.x,
        y: f.body,
        vx: Math.cos(back) * 160,
        vy: Math.sin(back) * 60,
        life: 0.3,
        size: 3 * ctx.sc,
        color: f.h,
        shape: "ray",
        glow: true,
        behind: true,
        drag: 3,
      });
    }
  }
}

/** Sky Pirates: gold catching the light, and sea spray at the feet. */
function pirateSuit(f: Frame) {
  const { ctx, s } = f;
  // A glint sweeps along the tricorne's gold-edged brim now and then...
  const k = (f.t / 2800) % 1;
  if (k < 0.22) {
    const u = k / 0.22;
    const half = f.headR * 0.95;
    const gx = f.headX - half + u * half * 2;
    const gy = f.headY + 1 * s + Math.sin(u * Math.PI) * 3 * s;
    const a = Math.sin(u * Math.PI);
    f.g.fillStyle(0xfff3c4, 0.25 * a).fillCircle(gx, gy, 4 * s);
    sparkle(f.g, gx, gy, (1.4 + 1.2 * a) * s, 0xffffff, a);
  }
  // The gold buckle always holds a little warm light...
  f.g
    .fillStyle(0xffe08a, 0.3 + 0.2 * wave(f.t / 1600))
    .fillCircle(f.x + 1.5 * s, f.body + 4 * s, 1.6 * s);
  // ...and flashes, a beat after the brim.
  const kb = (f.t / 2800 + 0.5) % 1;
  if (kb < 0.12) {
    const a = Math.sin((kb / 0.12) * Math.PI);
    sparkle(f.g, f.x + 1.5 * s, f.body + 4 * s, (1.2 + a) * s, 0xfff3c4, a);
  }
  // With the ambient budget, flecks of gold dust drift off the coat.
  if (f.full && ctx.chance(2, ctx.dt))
    ctx.emit({
      x: f.x + (Math.random() - 0.5) * 22 * s,
      y: f.body + (Math.random() - 0.3) * 10 * s,
      vx: (Math.random() - 0.5) * 8,
      vy: 10 + Math.random() * 8,
      life: 1.4,
      size: 1.2 * s,
      color: 0xffe08a,
      to: 0xffb347,
      shape: "dot",
      fadeIn: 0.3,
      grow: 0.4,
      sway: 3,
    });
  // Moving: sea-spray puffs that bloom and thin out, with gold dust.
  if (
    ctx.dashing
      ? ctx.chance(30, ctx.dt)
      : ctx.moving && ctx.chance(f.full ? 7 : 3, ctx.dt)
  ) {
    const back = ctx.angle + Math.PI;
    ctx.emit({
      x: f.x + Math.cos(back) * 8 * s + (Math.random() - 0.5) * 10 * s,
      y: f.ground - 2 * s,
      vx: Math.cos(back) * 30 + (Math.random() - 0.5) * 20,
      vy: -14 - Math.random() * 10,
      life: 0.7,
      size: 1.5 * ctx.sc,
      color: 0xeef8ff,
      to: 0xbfe3f2,
      shape: "puff",
      behind: true,
      drag: 3,
      grow: 1.4,
      fadeIn: 0.15,
      sway: 1.5,
    });
    if (Math.random() < 0.7)
      ctx.emit({
        x: f.x + (Math.random() - 0.5) * 12 * s,
        y: f.ground - 4 * s,
        vx: (Math.random() - 0.5) * 30,
        vy: -60 - Math.random() * 30,
        life: 0.6,
        size: 1.2 * ctx.sc,
        color: 0xfff3c4,
        to: 0xffb347,
        shape: "dot",
        glow: true,
        drag: 2.5,
        grow: 0.4,
      });
  }
}

/**
 * The Sky Pirates' landing and victory. Landing: an anchor falls (faster as
 * it drops), bites the ground with a small rebound, a ring and a bloom of
 * dust. Victory: a treasure chest behind the captain springs open with an
 * overshoot, glows, and doubloons arc up and fall back. Both stay within a
 * step of the fighter and off the face.
 */
function pirateMoments(f: Frame) {
  const m = PIRATE_MOMENTS.get(f.ctx.g);
  if (!m) return;
  const { ctx } = f;
  const s = ctx.sc * 1.35;
  if (m.land !== undefined) {
    const k = (ctx.now - m.land) / LAND_MS;
    if (k < 0 || k > 1) m.land = undefined;
    else {
      const side = f.fx > 0.3 ? -1 : 1;
      const ax = f.x + side * 30 * s;
      const drop = 0.25;
      const fall = Math.min(1, k / drop);
      const rebound =
        k > drop && k < drop + 0.14
          ? Math.sin(((k - drop) / 0.14) * Math.PI) * 4 * s
          : 0;
      const ay = f.ground - 90 * s * (1 - fall * fall) - rebound;
      const a = k > 0.75 ? (1 - k) / 0.25 : 1;
      const g = f.under;
      // The chain up out of sight, the shank, the stock and the flukes.
      g.lineStyle(1.4 * s, 0x8a8a8a, 0.9 * a).lineBetween(
        ax,
        ay - 40 * s,
        ax,
        ay - 22 * s,
      );
      g.lineStyle(3.4 * s, 0x5a6a7a, a)
        .lineBetween(ax, ay - 22 * s, ax, ay - 2 * s)
        .lineBetween(ax - 7 * s, ay - 17 * s, ax + 7 * s, ay - 17 * s);
      g.beginPath()
        .arc(ax, ay - 8 * s, 9 * s, 0.25, Math.PI - 0.25)
        .strokePath();
      g.lineStyle(1.6 * s, 0xe6c46a, a).strokeCircle(ax, ay - 24 * s, 2.4 * s);
      if (k >= drop && k - (ctx.dt * 1000) / LAND_MS < drop) {
        ctx.emit({
          x: ax,
          y: f.ground,
          vx: 0,
          vy: 0,
          life: 0.6,
          size: 10 * ctx.sc,
          color: 0xe6c46a,
          shape: "shock",
        });
        for (let i = 0; i < (ctx.ambient ? 7 : 4); i++) {
          const d = Math.PI + ((i + 0.5) / (ctx.ambient ? 7 : 4)) * Math.PI;
          ctx.emit({
            x: ax,
            y: f.ground - 2 * ctx.sc,
            vx: Math.cos(d) * 120,
            vy: Math.sin(d) * 40,
            life: 0.8,
            size: 1.6 * ctx.sc,
            color: 0xe8dcc4,
            to: 0xf8f4ec,
            shape: "puff",
            behind: true,
            drag: 4,
            grow: 1.3,
            fadeIn: 0.1,
            sway: 1.5,
          });
        }
      }
    }
  }
  if (m.win !== undefined) {
    const k = (ctx.now - m.win) / WIN_MS;
    if (k < 0 || k > 1) m.win = undefined;
    else {
      const side = f.fx > 0.3 ? -1 : 1;
      const cx = f.x + side * 26 * s,
        cy = f.ground - 2 * s;
      const a = k > 0.8 ? (1 - k) / 0.2 : 1;
      const raw = Math.min(1, Math.max(0, (k - 0.15) / 0.15));
      const open = raw > 0 ? Math.min(1.15, easeOutBack(raw)) : 0;
      const w = 11 * s,
        hgt = 8 * s;
      const g = f.under;
      // Gold glow from inside, the box, its bands and the lid tipping back.
      if (open > 0)
        g.fillStyle(
          0xffe08a,
          0.35 * Math.min(1, open) * a * (0.8 + 0.2 * Math.sin(ctx.now / 90)),
        ).fillCircle(cx, cy - hgt, 13 * s);
      g.fillStyle(0x7a4a24, a).fillRect(cx - w, cy - hgt, w * 2, hgt);
      g.lineStyle(1.2 * s, 0xe6c46a, a)
        .strokeRect(cx - w, cy - hgt, w * 2, hgt)
        .lineBetween(cx - w * 0.5, cy - hgt, cx - w * 0.5, cy)
        .lineBetween(cx + w * 0.5, cy - hgt, cx + w * 0.5, cy);
      const lidY = cy - hgt - open * 8 * s;
      g.fillStyle(0x8a5a2c, a).fillEllipse(
        cx,
        lidY,
        w * 2,
        Math.max(1, (5 - open * 3) * s + 1),
      );
      g.lineStyle(1.2 * s, 0xe6c46a, a).strokeEllipse(
        cx,
        lidY,
        w * 2,
        Math.max(1, (5 - open * 3) * s + 1),
      );
      if (raw >= 1 && k - (ctx.dt * 1000) / WIN_MS < 0.3)
        for (let i = 0; i < (ctx.ambient ? 12 : 6); i++) {
          const d = -Math.PI * (0.2 + (0.6 * i) / 11);
          ctx.emit({
            x: cx,
            y: cy - hgt,
            vx: Math.cos(d) * (60 + Math.random() * 40),
            vy: Math.sin(d) * (150 + Math.random() * 60),
            life: 1.1,
            size: 2.6 * ctx.sc,
            color: i % 3 ? 0xffd65b : 0xfff3c4,
            shape: "coin",
            spin: 8 + Math.random() * 6,
            behind: true,
            fadeIn: 0.08,
            drag: 0.6,
          });
        }
    }
  }
}

/**
 * Hồn Việt: its costume's pieces already glow (lume layers); the signature
 * adds a soft gold glint at the collar, a petal now and then with the
 * ambient budget, and a trail of mai and đào petals when moving.
 */
function vietSuit(f: Frame) {
  const { ctx, s } = f;
  f.g
    .fillStyle(0xffe08a, 0.25 + 0.25 * wave(f.t / 1700))
    .fillCircle(f.x, f.body - 5 * s, 1.6 * s);
  const petal = (
    x: number,
    y: number,
    vx: number,
    vy: number,
    behind: boolean,
  ) =>
    ctx.emit({
      x,
      y,
      vx,
      vy,
      life: 1.2,
      size: 1.8 * ctx.sc,
      color: Math.random() < 0.5 ? 0xffd84a : 0xff7a8a,
      to: 0xffffff,
      shape: "leaf",
      spin: (Math.random() - 0.5) * 8,
      behind,
      drag: 1.2,
      fadeIn: 0.15,
      sway: 3,
    });
  if (f.full && ctx.chance(0.8, ctx.dt))
    petal(
      f.x + (Math.random() - 0.5) * 30 * s,
      f.headY - 6 * s,
      (Math.random() - 0.5) * 10,
      12,
      Math.random() < 0.5,
    );
  if (
    ctx.dashing
      ? ctx.chance(24, ctx.dt)
      : ctx.moving && ctx.chance(f.full ? 6 : 3, ctx.dt)
  ) {
    const back = ctx.angle + Math.PI;
    petal(
      f.x + Math.cos(back) * 8 * s + (Math.random() - 0.5) * 10 * s,
      f.ground - 4 * s,
      Math.cos(back) * 40 + (Math.random() - 0.5) * 20,
      -20 - Math.random() * 20,
      true,
    );
  }
}

/**
 * Hồn Việt's landing and victory. Landing: the face of a Đông Sơn bronze
 * drum (its 14-ray sun inside rings) lights up on the ground under the feet,
 * spreads and fades, with a burst of petals. Victory: three paper lanterns
 * rise one after another behind the champion, swaying, as petals fall.
 */
function vietMoments(f: Frame) {
  const m = VIET_MOMENTS.get(f.ctx.g);
  if (!m) return;
  const { ctx } = f;
  const s = ctx.sc * 1.35;
  if (m.land !== undefined) {
    const k = (ctx.now - m.land) / VIET_LAND_MS;
    if (k < 0 || k > 1) m.land = undefined;
    else {
      const grow = 0.3 + 0.7 * easeOutBack(Math.min(1, k / 0.35));
      const a = k < 0.6 ? 1 : (1 - k) / 0.4;
      const r = 34 * s * grow;
      f.under
        .lineStyle(2.4 * s, 0xf2c14e, 0.9 * a)
        .strokeEllipse(f.x, f.ground, r * 2, r * 0.64);
      f.under
        .lineStyle(1.2 * s, 0xf2c14e, 0.7 * a)
        .strokeEllipse(f.x, f.ground, r * 1.6, r * 0.5);
      f.under
        .lineStyle(1.6 * s, 0xf2c14e, 0.8 * a)
        .strokeEllipse(f.x, f.ground, r * 1.1, r * 0.35);
      drumSun(f.under, f.x, f.ground, r * 0.45, 0xffd84a, a, 0.32);
    }
  }
  if (m.win !== undefined) {
    const k = (ctx.now - m.win) / VIET_WIN_MS;
    if (k < 0 || k > 1) m.win = undefined;
    else {
      for (let i = 0; i < 3; i++) {
        const u = Math.max(0, Math.min(1, (k - i * 0.15) / 0.7));
        if (u <= 0) continue;
        const a = u < 0.15 ? u / 0.15 : u > 0.85 ? (1 - u) / 0.15 : 1;
        const x = f.x + (i - 1) * 22 * s + Math.sin(u * 6 + i) * 3 * s;
        const y = f.body - u * u * 80 * s;
        const g = faded(f.under, a);
        lanternAt(g, x, y, 0.9 * s, i === 1 ? 0xffb347 : 0xe8322a, 0xffd27a);
      }
      if (
        k - (ctx.dt * 1000) / VIET_WIN_MS < 0.3 &&
        ctx.chance(ctx.ambient ? 12 : 5, ctx.dt)
      )
        ctx.emit({
          x: f.x + (Math.random() - 0.5) * 50 * s,
          y: f.headY - 20 * s,
          vx: (Math.random() - 0.5) * 20,
          vy: 20,
          life: 1.3,
          size: 2 * ctx.sc,
          color: Math.random() < 0.5 ? 0xffd84a : 0xff7a8a,
          shape: "leaf",
          spin: 6,
          behind: true,
          drag: 1,
          fadeIn: 0.1,
          sway: 3,
        });
    }
  }
}

/**
 * Stars & Stripes: the costume's pieces glow (lume layers); the signature
 * adds a soft gold glint at the collar and, when moving, a trail of red,
 * white and blue star sparks.
 */
function starsSuit(f: Frame) {
  const { ctx, s } = f;
  f.g
    .fillStyle(0xfff3a8, 0.25 + 0.25 * wave(f.t / 1500))
    .fillCircle(f.x, f.body - 5 * s, 1.6 * s);
  if (
    ctx.dashing
      ? ctx.chance(24, ctx.dt)
      : ctx.moving && ctx.chance(f.full ? 6 : 3, ctx.dt)
  ) {
    const back = ctx.angle + Math.PI;
    const color = [RED, 0xffffff, 0x3a6ad0][Math.floor(Math.random() * 3)];
    ctx.emit({
      x: f.x + Math.cos(back) * 8 * s + (Math.random() - 0.5) * 10 * s,
      y: f.ground - 4 * s,
      vx: Math.cos(back) * 40 + (Math.random() - 0.5) * 20,
      vy: -30 - Math.random() * 20,
      life: 0.7,
      size: 2 * ctx.sc,
      color,
      shape: "star",
      glow: true,
      behind: true,
      drag: 2,
      grow: 0.4,
    });
  }
}

/**
 * Stars & Stripes' landing and victory. Landing: a pink terrazzo star with a
 * gold rim lights up under the feet like one on the Walk of Fame, as two
 * spotlights sweep across behind. Victory: three fireworks rise behind and
 * burst one after another into rings of red, white and blue.
 */
function starsMoments(f: Frame) {
  const m = STARS_MOMENTS.get(f.ctx.g);
  if (!m) return;
  const { ctx } = f;
  const s = ctx.sc * 1.35;
  if (m.land !== undefined) {
    const k = (ctx.now - m.land) / STARS_LAND_MS;
    if (k < 0 || k > 1) m.land = undefined;
    else {
      const a = k < 0.7 ? Math.min(1, k / 0.12) : (1 - k) / 0.3;
      const grow = 0.4 + 0.6 * easeOutBack(Math.min(1, k / 0.3));
      f.under
        .fillStyle(0xe8a0b0, 0.9 * a)
        .fillPoints(starPts(f.x, f.ground, 30 * s * grow, 0.32), true);
      f.under
        .lineStyle(2 * s, 0xf2c14e, a)
        .strokePoints(starPts(f.x, f.ground, 30 * s * grow, 0.32), true);
      for (const side of [-1, 1]) {
        const ang = -Math.PI / 2 + side * (0.5 - Math.sin(k * Math.PI) * 0.4);
        const len = 90 * s;
        const bx = f.x + side * 40 * s,
          by = f.ground;
        const tx = bx + Math.cos(ang) * len,
          ty = by + Math.sin(ang) * len;
        f.under
          .fillStyle(0xfff6d0, 0.18 * a)
          .fillTriangle(bx, by, tx - 10 * s, ty, tx + 10 * s, ty);
      }
    }
  }
  if (m.win !== undefined) {
    const k = (ctx.now - m.win) / STARS_WIN_MS;
    if (k < 0 || k > 1) m.win = undefined;
    else {
      const colors = [RED, 0xffffff, 0x3a6ad0];
      for (let i = 0; i < 3; i++) {
        const u = (k - i * 0.18) / 0.55;
        if (u <= 0 || u >= 1) continue;
        const x = f.x + (i - 1) * 30 * s,
          top = f.headY - (30 + (i % 2) * 14) * s;
        if (u < 0.35) {
          // The rocket climbs, trailing sparks.
          const y = f.body + (top - f.body) * (u / 0.35);
          f.under
            .lineStyle(1.6 * s, 0xfff3a8, 0.9)
            .lineBetween(x, y, x, y + 10 * s);
        } else {
          // The burst: a ring of sparks spreading and fading.
          const b = (u - 0.35) / 0.65;
          const r = 24 * s * Math.sqrt(b);
          const a = 1 - b;
          const n = ctx.ambient ? 12 : 8;
          for (let j = 0; j < n; j++) {
            const ang = (j / n) * TAU;
            f.under
              .fillStyle(colors[(i + j) % 3], a)
              .fillCircle(
                x + Math.cos(ang) * r,
                top + Math.sin(ang) * r + b * b * 8 * s,
                1.6 * s,
              );
          }
        }
      }
    }
  }
}

/**
 * Sun Dynasty: the costume's collar drops, pectoral and jewels glow (lume
 * layers); the signature adds a soft gold glint at the collar and, when
 * moving, a trail of gold and lapis sparks off the sand.
 */
function sunSuit(f: Frame) {
  const { ctx, s } = f;
  f.g
    .fillStyle(0xfff3a8, 0.25 + 0.25 * wave(f.t / 1500))
    .fillCircle(f.x, f.body - 5 * s, 1.6 * s);
  if (
    ctx.dashing
      ? ctx.chance(24, ctx.dt)
      : ctx.moving && ctx.chance(f.full ? 6 : 3, ctx.dt)
  ) {
    const back = ctx.angle + Math.PI;
    const color = [SUN_GOLD, SAND, 0x3a6ad0][Math.floor(Math.random() * 3)];
    ctx.emit({
      x: f.x + Math.cos(back) * 8 * s + (Math.random() - 0.5) * 10 * s,
      y: f.ground - 3 * s,
      vx: Math.cos(back) * 40 + (Math.random() - 0.5) * 20,
      vy: -20 - Math.random() * 20,
      life: 0.7,
      size: 1.8 * ctx.sc,
      color,
      shape: "spark",
      glow: color !== SAND,
      behind: true,
      drag: 2,
      grow: 0.3,
    });
  }
}

/**
 * Sun Dynasty's landing and victory. Landing: a mosaic sun of twelve gold
 * and lapis rays opens on the ground under the feet, a lapis heart in a gold
 * rim. Victory: a sun rises behind the champion, its rays fanning out as
 * gold falcon wings unfold either side of it.
 */
function sunMoments(f: Frame) {
  const m = SUN_MOMENTS.get(f.ctx.g);
  if (!m) return;
  const { ctx } = f;
  const s = ctx.sc * 1.35;
  const flat = ctx.flat ?? WORLD_ART.groundY;
  if (m.land !== undefined) {
    const k = (ctx.now - m.land) / SUN_LAND_MS;
    if (k < 0 || k > 1) m.land = undefined;
    else {
      const a = k < 0.7 ? Math.min(1, k / 0.12) : (1 - k) / 0.3;
      const r = 34 * s * (0.4 + 0.6 * easeOutBack(Math.min(1, k / 0.3)));
      const rot = k * 0.5;
      for (const [c, off] of [
        [SUN_GOLD, 0],
        [SUN_LAPIS, Math.PI / 12],
      ] as const) {
        f.under.fillStyle(c, 0.9 * a);
        for (let i = 0; i < 6; i++) {
          const ang = rot + off + (i / 6) * TAU;
          f.under.fillTriangle(
            f.x + Math.cos(ang - 0.18) * r * 0.55,
            f.ground + Math.sin(ang - 0.18) * r * 0.55 * flat,
            f.x + Math.cos(ang + 0.18) * r * 0.55,
            f.ground + Math.sin(ang + 0.18) * r * 0.55 * flat,
            f.x + Math.cos(ang) * r * 1.25,
            f.ground + Math.sin(ang) * r * 1.25 * flat,
          );
        }
      }
      f.under
        .fillStyle(SUN_GOLD, a)
        .fillEllipse(f.x, f.ground, r * 1.2, r * 1.2 * flat);
      f.under
        .fillStyle(SUN_LAPIS, a)
        .fillEllipse(f.x, f.ground, r * 0.7, r * 0.7 * flat);
      f.under
        .lineStyle(1.4 * s, 0xfff3a8, a)
        .strokeEllipse(f.x, f.ground, r * 1.2, r * 1.2 * flat);
    }
  }
  if (m.win !== undefined) {
    const k = (ctx.now - m.win) / SUN_WIN_MS;
    if (k < 0 || k > 1) m.win = undefined;
    else {
      const a = k < 0.8 ? Math.min(1, k / 0.1) : (1 - k) / 0.2;
      const g = faded(f.under, a);
      const rise = easeOutBack(Math.min(1, k / 0.4));
      const x = f.x,
        y = f.body - rise * (f.body - (f.headY - 18 * s));
      // The rays fan out round it.
      const n = ctx.ambient ? 12 : 8,
        reach = (14 + 14 * Math.min(1, k / 0.5)) * s;
      g.fillStyle(0xffd84a, 0.5);
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * TAU + k * 0.6;
        g.fillTriangle(
          x + Math.cos(ang - 0.1) * 10 * s,
          y + Math.sin(ang - 0.1) * 10 * s,
          x + Math.cos(ang + 0.1) * 10 * s,
          y + Math.sin(ang + 0.1) * 10 * s,
          x + Math.cos(ang) * reach,
          y + Math.sin(ang) * reach,
        );
      }
      // Gold falcon wings unfold either side.
      const open = Math.min(1, Math.max(0, (k - 0.25) / 0.35));
      for (const side of [-1, 1]) {
        g.fillStyle(SUN_GOLD, 1).fillTriangle(
          x + side * 9 * s,
          y - 2 * s,
          x + side * (10 + 30 * open) * s,
          y - (4 + 8 * open) * s,
          x + side * (10 + 22 * open) * s,
          y + 5 * s,
        );
        g.fillStyle(SUN_LAPIS, 1).fillTriangle(
          x + side * 9 * s,
          y + 2 * s,
          x + side * (10 + 18 * open) * s,
          y - 2 * open * s,
          x + side * (10 + 12 * open) * s,
          y + 7 * s,
        );
      }
      g.fillStyle(0xff8a1f, 1).fillCircle(x, y, 10 * s);
      g.fillStyle(0xfff3a8, 0.9).fillCircle(x - 3 * s, y - 3 * s, 3 * s);
    }
  }
}
