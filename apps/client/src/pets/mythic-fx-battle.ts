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
        light
          .fillStyle(color, s.alpha * 0.7)
          .fillTriangle(
            x,
            y,
            x - dx + dy * 0.25,
            y - dy - dx * 0.25,
            x - dx - dy * 0.25,
            y - dy + dx * 0.25,
          );
        light.fillStyle(0xffffff, s.alpha).fillCircle(x, y, r);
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
        // The curtain of light: its rays, faint, from a waving hem.
        for (let i = 0; i < CURTAIN_RAYS; i++) {
          const ax = 12 + (76 * i) / (CURTAIN_RAYS - 1);
          const hem = s.y + 4 * Math.sin(ax / 11 + t * 1.7),
            h = 13 + 6 * Math.sin(ax / 7 + t * 2.1);
          const x0 = m[0] * ax + m[2] * hem + m[4],
            y0 = m[1] * ax + m[3] * hem + m[5];
          const x1 = x0 + m[2] * -h,
            y1 = y0 + m[3] * -h;
          light
            .lineStyle(
              Math.max(1, k * 2),
              color,
              s.alpha * 0.4 * (1 - Math.abs(ax - 50) / 60),
            )
            .lineBetween(x0, y0, x1, y1);
        }
        break;
      }
      case "planet":
        solid.fillStyle(color, s.alpha).fillCircle(x, y, r);
        break;
      case "shade":
        solid.fillStyle(color, s.alpha).fillCircle(x, y, r);
        break;
    }
  }
}
