/**
 * A Mythical pet's aura and head sprites (pets/mythic-fx.ts) on a canvas:
 * the Lobby's, the Plaza's and the Shop's stage. Drawn in the art's units
 * (the canvas set as for its parts: 100 to the box, the ground at y 92),
 * a layer at a time: `back` before its parts, `front` after them, `top`
 * under its ornament's bone (the caller sets that matrix). Small paths, no
 * pictures: nothing is made a frame.
 */
import { CURTAIN_RAYS, type MythicSprite } from "./mythic-fx";
import { curtainEdge } from "./mythic-curtain";

/** A four-point star (a glint, a spark). */
function star4(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const k = r * 0.28;
  g.beginPath();
  g.moveTo(x, y - r);
  g.lineTo(x + k, y - k);
  g.lineTo(x + r, y);
  g.lineTo(x + k, y + k);
  g.lineTo(x, y + r);
  g.lineTo(x - k, y + k);
  g.lineTo(x - r, y);
  g.lineTo(x - k, y - k);
  g.closePath();
  g.fill();
}
const INK = "#1d1440";
/** A curtain ray's light, its foot to its tip. */
const RAY_FADE = [0.5, 0.32, 0.17, 0.06] as const;
/** A curtain ray's edge, under its light (mythic-curtain.ts): its strength and width. */
const RAY_EDGE = { alpha: 1.6, width: 3.2 } as const;

function sprite(g: CanvasRenderingContext2D, s: MythicSprite, t: number) {
  if (s.alpha <= 0.02 || s.r <= 0.05) return;
  g.globalAlpha = s.alpha;
  switch (s.kind) {
    case "streak": {
      g.strokeStyle = s.color;
      g.lineWidth = 1.1;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(s.x, s.y);
      g.lineTo(s.x + Math.cos(s.a) * s.r, s.y + Math.sin(s.a) * s.r);
      g.stroke();
      break;
    }
    case "spark":
    case "glint":
      g.fillStyle = s.color;
      star4(g, s.x, s.y, s.r);
      break;
    case "mote":
    case "seed": {
      g.fillStyle = s.color;
      g.globalAlpha = s.alpha * 0.3;
      g.beginPath();
      g.arc(s.x, s.y, s.r * 2.2, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = s.alpha;
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      g.fill();
      break;
    }
    case "bubble": {
      g.fillStyle = s.color;
      g.globalAlpha = s.alpha * 0.25;
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = s.alpha;
      g.strokeStyle = s.color;
      g.lineWidth = 0.6;
      g.stroke();
      break;
    }
    case "comet": {
      // A shooting star: a four-point star, its tail a faint narrow wedge
      // behind it (a ball on a bar read as an "!").
      const tx = Math.cos(s.a) * s.r * 4.4,
        ty = Math.sin(s.a) * s.r * 4.4;
      g.fillStyle = s.color;
      g.globalAlpha = s.alpha * 0.45;
      g.beginPath();
      g.moveTo(s.x + ty * 0.16, s.y - tx * 0.16);
      g.lineTo(s.x - tx, s.y - ty);
      g.lineTo(s.x - ty * 0.16, s.y + tx * 0.16);
      g.closePath();
      g.fill();
      g.globalAlpha = s.alpha;
      g.fillStyle = s.color;
      star4(g, s.x, s.y, s.r * 2);
      g.fillStyle = "#ffffff";
      star4(g, s.x, s.y, s.r * 1.4);
      break;
    }
    case "fish": {
      g.save();
      g.translate(s.x, s.y);
      g.scale(Math.cos(s.a) < 0 ? -s.r : s.r, s.r);
      g.fillStyle = s.color;
      g.strokeStyle = INK;
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(-4, 0);
      g.bezierCurveTo(-2, -3, 3, -3, 4, 0);
      g.bezierCurveTo(3, 3, -2, 3, -4, 0);
      g.moveTo(-4, 0);
      g.lineTo(-7, -2.4);
      g.lineTo(-7, 2.4);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = INK;
      g.beginPath();
      g.arc(2, -0.6, 0.7, 0, Math.PI * 2);
      g.fill();
      g.restore();
      break;
    }
    case "ray": {
      // A curtain of light: rays from a waving hem, fading upward in four
      // steps (no gradient made a frame), soft: a wide faint stroke under a
      // narrow one, in a light tint of its colour, over a darker edge.
      g.lineCap = "butt"; // flat ends: the steps meet without beads
      const ink = curtainEdge(s.color);
      for (let i = 0; i < CURTAIN_RAYS; i++) {
        const x = 12 + (76 * i) / (CURTAIN_RAYS - 1);
        const hem = s.y + 4 * Math.sin(x / 11 + t * 1.7);
        const h = 13 + 6 * Math.sin(x / 7 + t * 2.1);
        const edge = 1 - Math.abs(x - 50) / 60;
        for (let k = 0; k < RAY_FADE.length; k++) {
          const fade = RAY_FADE[k]! * edge * s.alpha;
          g.beginPath();
          g.moveTo(x, hem - (h * k) / RAY_FADE.length);
          g.lineTo(x, hem - (h * (k + 1)) / RAY_FADE.length);
          g.strokeStyle = ink;
          g.globalAlpha = Math.min(1, fade * RAY_EDGE.alpha);
          g.lineWidth = RAY_EDGE.width;
          g.stroke();
          g.strokeStyle = s.color;
          g.globalAlpha = fade * 0.3;
          g.lineWidth = 4.5;
          g.stroke();
          g.globalAlpha = fade;
          g.lineWidth = 1.8;
          g.stroke();
        }
      }
      break;
    }
    case "ring": {
      // A ring of water or light: an outline (`a` its height to its width).
      g.strokeStyle = s.color;
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(s.x, s.y, s.r, s.r * s.a, 0, 0, Math.PI * 2);
      g.stroke();
      break;
    }
    case "arc": {
      g.strokeStyle = s.color;
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(s.x, s.y, s.r, s.r * s.a, 0, 0, Math.PI);
      g.stroke();
      break;
    }
    case "planet": {
      g.fillStyle = s.color;
      g.strokeStyle = INK;
      g.lineWidth = 0.7;
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      break;
    }
  }
}

/** Draw one layer's sprites (the canvas in the art's units). */
export function drawMythicSprites(
  g: CanvasRenderingContext2D,
  sprites: readonly MythicSprite[],
  layer: MythicSprite["layer"],
  t: number,
) {
  const prev = g.globalAlpha;
  for (const s of sprites) if (s.layer === layer) sprite(g, s, t);
  g.globalAlpha = prev;
}

/**
 * A rigged pet's parts with its Mythical sprites round them: `back`, then
 * the parts (the caller's), then `front`, then `top` on its ornament's bone
 * (`accTop`, its matrix in the art's units, from the rig).
 */
export function drawWithMythic(
  g: CanvasRenderingContext2D,
  sprites: readonly MythicSprite[],
  t: number,
  accTop: readonly number[] | undefined,
  parts: () => void,
) {
  if (!sprites.length) return parts();
  drawMythicSprites(g, sprites, "back", t);
  parts();
  drawMythicSprites(g, sprites, "front", t);
  g.save();
  if (accTop)
    g.transform(
      accTop[0]!,
      accTop[1]!,
      accTop[2]!,
      accTop[3]!,
      accTop[4]!,
      accTop[5]!,
    );
  drawMythicSprites(g, sprites, "top", t);
  g.restore();
}
