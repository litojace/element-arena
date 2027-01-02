import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { dust } from "../../fx-bits/earth";
import { soilOf, tuft, turfOf } from "../../fx-bits/soil";
import { roughStone, type StoneTones } from "../../fx-bits/stone";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, ease, hash, type Shot } from "../../fx-kits";
import { clamp01 } from "../../skins/fx-timing";
import { floorEdge, struckEdge } from "../../ultimate-fx/floor-edge";
import { footShade, onRing } from "../../ultimate-fx/solids";
import type { HitFx, MoveFx } from "../move";

/**
 * Grudge Thump: Wombolder stamps one foot and then the other. Each stamp
 * leaves its print in the floor, and the clods lying about hop as the thump
 * passes under them, out to where the taunt reaches.
 */
const FEET = WORLD_ART.fighterFeet;
const TOTAL = 900;
/** When each foot comes down, the two thumps of its sound (ms). */
export const STAMPS = [0, 180];
/** A thump runs from the foot to the edge in this long (ms). */
const RUNS = 300;
/** One clod is in the air this long (ms). */
const HOP = 230;

/** One foot's print: a broad pad and four toes, pressed in. */
function print(
  fx: Fx,
  x: number,
  y: number,
  side: number,
  pressed: number,
  tones: StoneTones,
  alpha: number,
) {
  if (pressed <= 0 || alpha <= 0) return;
  const g = fx.floorSolid,
    size = 1.12 - 0.12 * pressed,
    hollow = (px: number, py: number, w: number, h: number) => {
      // The lip of earth pushed up round it, the hole, and its lit far side.
      const at = { x: x + px * size, y: y + py * size };
      g.fillStyle(tones.pale, 0.85 * alpha).fillEllipse(
        at.x,
        at.y + 1.6,
        w * size + 5,
        h * size + 5,
      );
      g.fillStyle(tones.ink, alpha).fillEllipse(at.x, at.y, w * size, h * size);
      g.fillStyle(tones.shade, alpha).fillEllipse(
        at.x,
        at.y + h * 0.14,
        w * size * 0.82,
        h * size * 0.62,
      );
    };
  hollow(0, 0, 30, 21);
  for (let i = 0; i < 4; i++) {
    const t = i / 3 - 0.5;
    hollow(t * 34 + side * 1.5, 15 - Math.abs(t) * 9, 8.5, 9);
  }
}

function thump(
  scene: Phaser.Scene,
  a: Ability,
  x0: number,
  y0: number,
  _angle: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = soilOf(color),
    turf = turfOf(color),
    R = a.radius || 240,
    x = x0,
    foot = y0 + FEET - 2,
    // Clods over the whole area, further apart than they are big.
    rings = fx.lavish ? [0.42, 0.7, 0.95] : [0.55, 0.93],
    clods = rings.flatMap((far, n) => {
      const count = Math.round((fx.lavish ? 4 : 3) + far * 8);
      return Array.from({ length: count }, (_, i) => {
        const seed = n * 40 + i;
        return {
          seed,
          far: R * (far - 0.05 * hash(seed * 3)),
          ...onRing(
            x,
            foot,
            R * (far - 0.05 * hash(seed * 3)),
            ((i + 0.7 * hash(seed * 5)) / count) * TAU + n,
          ),
          r: 5 + 7 * hash(seed * 7),
          high: 24 + 20 * hash(seed * 11),
        };
      });
    });
  fx.shake(150, 0.006);
  dust(fx, x, foot, 5, [60, 150], { size: [9, 15] });
  // Two snorts: small, off to the sides of its head.
  for (const side of [-1, 1])
    fx.burst({
      x: x + side * 14,
      y: y0,
      z: 18,
      count: 2,
      kind: "smoke",
      color: [0xf2e6d6, 0xd8c3a8],
      angle: side < 0 ? Math.PI : 0,
      spread: 0.35,
      speed: [40, 80],
      up: [8, 24],
      life: [0.3, 0.5],
      size: [5, 8],
      drag: 2,
    });
  let second = false;
  const lasts = fx.reduced ? 620 : TOTAL;
  shot(lasts, (k) => {
    const ms = fx.reduced ? 380 + k * 520 : k * TOTAL,
      fade = 1 - smoothstep(0.62, 1, k);
    if (!second && ms >= STAMPS[1]) {
      second = true;
      if (!fx.reduced) fx.shake(110, 0.004);
      dust(fx, x + 17, foot, 3, [50, 120], { size: [8, 13] });
    }
    STAMPS.forEach((at, i) =>
      print(
        fx,
        x + (i ? 17 : -17),
        foot + (i ? 5 : 1),
        i ? 1 : -1,
        clamp01((ms - at) / 60 + (at ? 0 : 0.35)),
        tones,
        fade * clamp01((ms - at) / 40 + (at ? 0 : 1)),
      ),
    );
    // How far the taunt reaches.
    fx.essential(() =>
      floorEdge(
        fx,
        x,
        foot - FEET + 2,
        R,
        {
          width: 6,
          color: mixColour(tones.pale, 0xfff0d8, 0.55),
          ink: tones.ink,
        },
        struckEdge((k * lasts) / 1000),
      ),
    );
    for (const c of clods) {
      let up = 0,
        there = fx.reduced ? 1 : 0;
      STAMPS.forEach((at, i) => {
        if (fx.reduced) return;
        const t = (ms - at - RUNS * ease(c.far / R) * (c.far / R)) / HOP;
        if (t >= 0) there = 1;
        if (t > 0 && t < 1)
          up = Math.max(up, Math.sin(t * Math.PI) * (i ? 0.75 : 1));
      });
      // Knocked loose as the first thump gets there, it lies there after.
      if (!there) continue;
      const lies = fx.resting(c, c.r),
        { x, y } = lies,
        g = fx.restLayer(lies, c.high * up);
      footShade(
        fx,
        x,
        y,
        c.r * 1.7,
        (0.75 * fade) / (1 + up),
        fx.shadeLayer(lies),
      );
      roughStone(
        g,
        x,
        y - c.r * 0.6 - c.high * up,
        c.r,
        c.seed + up * 0.7,
        tones,
        { sides: 6, seed: c.seed, alpha: fade },
      );
      // The bigger ones came up with their grass on.
      if (c.r > 8)
        tuft(g, { x, y: y - c.r * 1.5 - c.high * up }, 7, 1, turf, fade);
    }
  });
}

const PUFF = 520;
/**
 * Whoever is taunted: a cross little scribble of dust beside their head, along
 * with them as they stomp off to Wombolder.
 */
const cross: HitFx = (scene, x0, y0, color, shot, follow) => {
  const fx = fxFor(scene),
    tones = soilOf(color);
  shot(fx.reduced ? 420 : PUFF, (k) => {
    const { x, y } = follow?.() ?? { x: x0, y: y0 },
      g = fx.stand(y + 60),
      alpha = smoothstep(0, 0.14, k) * (1 - smoothstep(0.62, 1, k)),
      at = { x: x + 27, y: y - 27 - 5 * ease(k) },
      line = Array.from({ length: 22 }, (_, i) => {
        const t = i / 21,
          a = t * TAU * 2.6 + k * 1.5,
          r = 3.5 + 6 * Math.sin(t * Math.PI) + 2 * hash(i * 3);
        return {
          x: at.x + (t - 0.5) * 15 + Math.cos(a) * r,
          y: at.y + Math.sin(a) * r * 0.85,
        };
      });
    g.lineStyle(5, tones.ink, alpha).strokePoints(line);
    g.lineStyle(2.4, tones.pale, alpha).strokePoints(line);
  });
};

export const grudgeThump: MoveFx = { cast: thump, hit: cross };
