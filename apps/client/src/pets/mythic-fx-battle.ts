/**
 * A Mythical pet's aura and head sprites (pets/mythic-fx.ts) in a match,
 * through the effects engine (CLAUDE.md: skill and pet effects draw through
 * fx-engine.ts, never their own scene objects): light on its additive layer
 * (`g`), solid shapes on its normal one (`solid`), the far side of an orbit
 * on the floor's layers, under the fighters. Shapes only: nothing is made
 * or fetched in the fight. Drawn on High and Medium (`fx.lavish`), never
 * with Reduce motion: the caller decides.
 */
import type { Fx } from "../fx-engine";
import { CURTAIN_RAYS, type MythicSprite } from "./mythic-fx";
import { colorNumber } from "./pet-colour";
import { mul, type Mat } from "./pet-rig";

/** A curtain ray's light, its foot to its tip (as on the canvases). */
const RAY_FADE = [0.5, 0.32, 0.17, 0.06] as const;

/** Draw a frame's sprites: `base` takes the art's units to the world; `accTop` is its ornament's bone. */
export function drawMythicInFight(
  fx: Fx,
  sprites: readonly MythicSprite[],
  t: number,
  base: Mat,
  accTop: Mat | undefined,
) {
  const onTop = accTop ? mul(base, accTop) : base;
  for (const s of sprites) {
    if (s.alpha <= 0.02 || s.r <= 0.05) continue;
    const m = s.layer === "top" ? onTop : base;
    const x = m[0] * s.x + m[2] * s.y + m[4],
      y = m[1] * s.x + m[3] * s.y + m[5];
    const k = Math.hypot(m[0], m[1]);
    const r = s.r * k;
    const color = colorNumber(s.color);
    const back = s.layer === "back";
    const light = back ? fx.floor : fx.g;
    const solid = back ? fx.floorSolid : fx.solid;
    switch (s.kind) {
      case "streak": {
        const dx = m[0] * Math.cos(s.a) + m[2] * Math.sin(s.a),
          dy = m[1] * Math.cos(s.a) + m[3] * Math.sin(s.a);
        light
          .lineStyle(Math.max(1, k * 1.1), color, s.alpha)
          .lineBetween(x, y, x + dx * s.r, y + dy * s.r);
        break;
      }
      case "spark":
      case "glint":
        light
          .fillStyle(color, s.alpha)
          .fillCircle(x, y, Math.max(0.8, r * 0.45));
        light.fillStyle(color, s.alpha * 0.4).fillCircle(x, y, r);
        break;
      case "mote":
      case "seed":
        light.fillStyle(color, s.alpha * 0.3).fillCircle(x, y, r * 2.2);
        light.fillStyle(color, s.alpha).fillCircle(x, y, r);
        break;
      case "bubble":
        solid
          .lineStyle(Math.max(0.8, k * 0.6), color, s.alpha)
          .strokeCircle(x, y, r);
        break;
      case "comet": {
        const dx = (m[0] * Math.cos(s.a) + m[2] * Math.sin(s.a)) * s.r * 4.4,
          dy = (m[1] * Math.cos(s.a) + m[3] * Math.sin(s.a)) * s.r * 4.4;
        // A shooting star: a narrow faint tail, a bright head (as on the
        // canvases, smaller here).
        light
          .fillStyle(color, s.alpha * 0.45)
          .fillTriangle(
            x + dy * 0.16,
            y - dx * 0.16,
            x - dx,
            y - dy,
            x - dy * 0.16,
            y + dx * 0.16,
          );
        light.fillStyle(color, s.alpha * 0.5).fillCircle(x, y, r * 1.6);
        light.fillStyle(0xffffff, s.alpha).fillCircle(x, y, r * 0.8);
        break;
      }
      case "fish": {
        const dir = Math.cos(s.a) < 0 ? -1 : 1,
          w = 4 * r;
        solid.fillStyle(color, s.alpha).fillEllipse(x, y, w * 2, w * 1.3);
        solid
          .fillStyle(color, s.alpha)
          .fillTriangle(
            x - dir * w,
            y,
            x - dir * w * 1.7,
            y - w * 0.55,
            x - dir * w * 1.7,
            y + w * 0.55,
          );
        break;
      }
      case "ray": {
        // The curtain of light: its rays from a waving hem, fading upward
        // in four steps (as on the canvases).
        for (let i = 0; i < CURTAIN_RAYS; i++) {
          const ax = 12 + (76 * i) / (CURTAIN_RAYS - 1);
          const hem = s.y + 4 * Math.sin(ax / 11 + t * 1.7),
            h = 13 + 6 * Math.sin(ax / 7 + t * 2.1);
          const edge = 1 - Math.abs(ax - 50) / 60;
          for (let q = 0; q < RAY_FADE.length; q++) {
            const ay0 = hem - (h * q) / RAY_FADE.length,
              ay1 = hem - (h * (q + 1)) / RAY_FADE.length;
            light
              .lineStyle(
                Math.max(1, k * 2),
                color,
                s.alpha * RAY_FADE[q]! * edge,
              )
              .lineBetween(
                m[0] * ax + m[2] * ay0 + m[4],
                m[1] * ax + m[3] * ay0 + m[5],
                m[0] * ax + m[2] * ay1 + m[4],
                m[1] * ax + m[3] * ay1 + m[5],
              );
          }
        }
        break;
      }
      case "planet":
        // A small world and its lit cap up-left (as on the canvases).
        solid.fillStyle(color, s.alpha).fillCircle(x, y, r);
        solid
          .fillStyle(0xffffff, s.alpha * 0.7)
          .fillCircle(x - r * 0.35, y - r * 0.35, r * 0.35);
        break;
      case "arc":
      case "ring":
        // (A signature's: none plays in a fight, drawn here for whole.)
        light
          .lineStyle(Math.max(1, k * 1.2), color, s.alpha)
          .strokeEllipse(x, y, r * 2, r * 2 * s.a);
        break;
    }
  }
}
