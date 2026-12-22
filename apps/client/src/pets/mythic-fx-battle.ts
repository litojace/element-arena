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
import { CURTAIN_RAYS, SIGIL_ASPECT, type MythicSprite } from "./mythic-fx";
import { RING_NEAR_REACH, RING_OVERLAP } from "./mythic/kit";
import { ORBIT_PENS } from "./mythic/nebula-rings";
import { colorNumber, dark, light as lighter } from "./pet-colour";
import { mul, type Mat } from "./pet-rig";

/**
 * Points round an ellipse (art units, `tilt` radians) from `a0` to `a1`,
 * taken to the world by `m`: enough of them that its ends stay round (a
 * flat ellipse in Phaser's 32 points turns at its ends in a corner; owner,
 * 15 Dec: "2 đầu corner nhìn như bị gãy"). One buffer, reused.
 */
const ELLIPSE_STEPS = 96;
const pts = Array.from({ length: ELLIPSE_STEPS + 1 }, () => ({ x: 0, y: 0 }));
function ellipsePoints(
  m: Mat,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tilt: number,
  a0: number,
  a1: number,
) {
  const n = Math.max(
    8,
    Math.round((ELLIPSE_STEPS * Math.abs(a1 - a0)) / (Math.PI * 2)),
  );
  const ct = Math.cos(tilt),
    st = Math.sin(tilt);
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const ex = Math.cos(a) * rx,
      ey = Math.sin(a) * ry;
    const ax = cx + ex * ct - ey * st,
      ay = cy + ex * st + ey * ct;
    const p = pts[i]!;
    p.x = m[0] * ax + m[2] * ay + m[4];
    p.y = m[1] * ax + m[3] * ay + m[5];
  }
  return pts.slice(0, n + 1);
}
/** A ring's half (as on the canvases): far in the `back` layer, else near, reaching `reach` past its ends. */
const halfOf = (s: MythicSprite, reach: number): [number, number] =>
  s.layer === "back"
    ? [Math.PI - reach, Math.PI * 2 + reach]
    : [-reach, Math.PI + reach];

/** A curtain ray's light, its foot to its tip (as on the canvases). */
const RAY_FADE = [0.5, 0.32, 0.17, 0.06] as const;

/**
 * Draw a frame's sprites: `base` takes the art's units to the world, with
 * its pose; `bones` its ornament's and its body's (what rides them). What is drawn where it stands
 * (MythicSprite `space`: its aura) goes by `ground`, its spot and facing
 * only, never its pose (owner, 15 Dec), a flier's lifted by `lift` (world
 * px); without `ground`, by `base`.
 */
export function drawMythicInFight(
  fx: Fx,
  sprites: readonly MythicSprite[],
  t: number,
  base: Mat,
  bones: { accTop?: Mat; body?: Mat },
  ground?: Mat,
  lift = 0,
) {
  const onTop = bones.accTop ? mul(base, bones.accTop) : base;
  const onBody = bones.body ? mul(base, bones.body) : base;
  const float: Mat | undefined = ground && [
    ground[0],
    ground[1],
    ground[2],
    ground[3],
    ground[4],
    ground[5] - lift,
  ];
  for (const s of sprites) {
    if (s.alpha <= 0.02 || s.r <= 0.05) continue;
    const m =
      s.space && ground
        ? s.space === "float"
          ? float!
          : ground
        : s.layer === "top"
          ? onTop
          : s.bone === "body"
            ? onBody
            : base;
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
        // (Its starlight tight round it, fading: no flat disc.)
        light.fillStyle(color, s.alpha * 0.12).fillCircle(x, y, r * 1.9);
        light.fillStyle(color, s.alpha * 0.3).fillCircle(x, y, r * 1.4);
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
      case "planet": {
        // A small world, glowing (as on the canvases): its halo, its body,
        // its lit core up-left.
        light.fillStyle(color, s.alpha * 0.3).fillCircle(x, y, r * 2.2);
        solid
          .fillStyle(colorNumber(dark(s.color, 0.5)), s.alpha)
          .fillCircle(x, y, r * 1.15);
        solid.fillStyle(color, s.alpha).fillCircle(x, y, r);
        solid
          .fillStyle(0xffffff, s.alpha * 0.85)
          .fillCircle(x - r * 0.35, y - r * 0.35, r * 0.4);
        break;
      }
      case "orbit": {
        // A world's ring (drawn live only on the canvases; a match paints it
        // with the shell): its glow whole behind, then its half.
        const ry = s.r * s.a;
        if (back)
          for (const p of ORBIT_PENS.glow)
            light
              .lineStyle(
                p.width * k,
                colorNumber(lighter(s.color, 0.25)),
                s.alpha * p.alpha,
              )
              .strokePoints(
                ellipsePoints(
                  m,
                  s.x,
                  s.y,
                  s.r,
                  ry,
                  s.tilt ?? 0,
                  0,
                  Math.PI * 2,
                ),
                true,
              );
        const pens = [
          [colorNumber(dark(s.color, 0.6)), ORBIT_PENS.edge],
          [color, ORBIT_PENS.band],
        ] as const;
        pens.forEach(([pen, width], i) => {
          const [a0, a1] = halfOf(s, back ? RING_OVERLAP : RING_NEAR_REACH[i]!);
          solid
            .lineStyle(width * k, pen, s.alpha)
            .strokePoints(
              ellipsePoints(m, s.x, s.y, s.r, ry, s.tilt ?? 0, a0, a1),
            );
        });
        break;
      }
      case "sigil": {
        // The Mythical aura's circle (as on the canvases, in fewer strokes,
        // as bold: owner, 15 Dec, "hơi khó thấy"): a glow, a dark edge, its
        // line, its inner ring, its band of gems turning, flat on the ground
        // or standing behind a flier. Whole paths: no corners, no seams.
        const kx = s.sx ?? 1,
          ky = s.sy ?? SIGIL_ASPECT;
        const outer = ellipsePoints(
          m,
          s.x,
          s.y,
          s.r * kx,
          s.r * ky,
          0,
          0,
          Math.PI * 2,
        );
        light
          .lineStyle(Math.max(2.4, k * 5.2), color, s.alpha * 0.3)
          .strokePoints(outer, true);
        solid
          .lineStyle(
            Math.max(1.6, k * 3),
            colorNumber(dark(s.color, 0.55)),
            s.alpha * 0.45,
          )
          .strokePoints(outer, true);
        light
          .lineStyle(
            Math.max(1.2, k * 1.9),
            colorNumber(lighter(s.color, 0.2)),
            s.alpha,
          )
          .strokePoints(outer, true)
          .lineStyle(Math.max(1, k * 1.1), color, s.alpha * 0.85)
          .strokePoints(
            ellipsePoints(
              m,
              s.x,
              s.y,
              s.r * 0.72 * kx,
              s.r * 0.72 * ky,
              0,
              0,
              Math.PI * 2,
            ),
            true,
          );
        for (let i = 0; i < 12; i += 2) {
          const ang = s.a + (i * Math.PI) / 6;
          const gx = x + Math.cos(ang) * r * 0.86 * kx,
            gy = y + Math.sin(ang) * r * 0.86 * ky,
            w = 2 * k;
          light
            .fillStyle(
              color,
              s.alpha * (0.6 + 0.4 * Math.max(0, Math.sin(ang))),
            )
            .fillTriangle(gx - w, gy, gx, gy - w, gx + w, gy)
            .fillTriangle(gx - w, gy, gx, gy + w * 0.8, gx + w, gy);
        }
        break;
      }
      case "arc":
      case "ring": {
        // A ring on the ground (an aura's, a signature's): a soft halo under
        // a bright line, as on the canvases. An arc is one half of it (far
        // in the back layer, near in front), so the two meet at its ends.
        // See-through: its halo whole once (an arc's in the back layer), its
        // line split exactly at its ends, never overlapped.
        const whole = s.kind === "ring";
        if (whole || back)
          light
            .lineStyle(Math.max(2, k * 3.6), color, s.alpha * 0.28)
            .strokePoints(
              ellipsePoints(m, s.x, s.y, s.r, s.r * s.a, 0, 0, Math.PI * 2),
              true,
            );
        const [a0, a1] = whole ? [0, Math.PI * 2] : halfOf(s, 0);
        light
          .lineStyle(Math.max(1, k * 1.1), color, s.alpha)
          .strokePoints(
            ellipsePoints(m, s.x, s.y, s.r, s.r * s.a, 0, a0, a1),
            whole,
          );
        break;
      }
    }
  }
}
