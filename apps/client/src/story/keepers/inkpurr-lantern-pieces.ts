/**
 * The pieces of "Lights On" the Lantern Yard hasn't got (docs/story/
 * chapter-3.md, section 8): the lantern Duskveil hands over, and the empty
 * posts along the north wall it can hang on. Painted once into a small atlas
 * of their own (inkpurr-lantern-art.ts), in the yard's materials, so the raid
 * outside the story carries neither. Pure, as raid-yard-pieces.ts: (ctx, k),
 * one unit a world pixel, the origin at the piece's anchor.
 */
import type { Ctx, PieceDef } from "../../raid-piece-stage";
import { bronze, piece, stoneBlock } from "../../raid-yard-pieces";

const INK = "#16131f";
/** The hook's end, from the post's foot: the lantern's ring hangs there. */
export const HOOK = { x: 21, y: -72 } as const;
/** The lantern's height from its ring to its foot. */
export const LAMP_HEIGHT = 40;

/** An empty post: the yard's stone foot and iron pole, ending in a crook. */
function drawHookPost(c: Ctx, k: number) {
  stoneBlock(c, k, -17, 15, 34, 6, 10, 17, false);
  stoneBlock(c, k, -10.5, 8.5, 21, 4, 5.5, 29, false);
  const crook = () => {
    c.beginPath();
    c.moveTo(0, 10);
    c.lineTo(0, -66);
    c.bezierCurveTo(0, -96, HOOK.x, -98, HOOK.x, -82);
    c.quadraticCurveTo(HOOK.x, HOOK.y + 1, HOOK.x - 5, HOOK.y - 1);
  };
  c.lineCap = c.lineJoin = "round";
  for (const [width, color] of [
    [7, "#0e0c16"],
    [5, "#2e2a45"],
  ] as const) {
    c.lineWidth = width;
    c.strokeStyle = color;
    crook();
    c.stroke();
  }
  // Moonlight down its left side.
  c.translate(-1.3, 0);
  c.lineWidth = 1;
  c.strokeStyle = "rgba(178,172,228,.7)";
  c.beginPath();
  c.moveTo(0, 6);
  c.lineTo(0, -66);
  c.bezierCurveTo(0, -93, HOOK.x - 1, -96, HOOK.x + 0.6, -84);
  c.stroke();
  c.translate(1.3, 0);
  bronze(c, -5.4, 4, 10.8, 4, 1.2);
  bronze(c, -4.6, -40, 9.2, 3, 1);
}

/** Duskveil's lantern, lit: hung from its ring at the origin. */
function drawHandLamp(c: Ctx) {
  c.lineJoin = c.lineCap = "round";
  c.lineWidth = 2;
  c.strokeStyle = INK;
  c.beginPath();
  c.arc(0, 1, 4, Math.PI * 0.85, Math.PI * 2.15);
  c.stroke();
  const glass = () => {
    c.beginPath();
    c.moveTo(-10, 11);
    c.lineTo(10, 11);
    c.lineTo(7.5, 34);
    c.lineTo(-7.5, 34);
    c.closePath();
  };
  glass();
  const g = c.createRadialGradient(0, 25, 0, 0, 23, 15);
  g.addColorStop(0, "#fffbe8");
  g.addColorStop(0.35, "#ffe49c");
  g.addColorStop(0.75, "#ffb44c");
  g.addColorStop(1, "#d8701f");
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 1.7;
  c.stroke();
  c.lineWidth = 1.2;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(s * 3.6, 11);
    c.lineTo(s * 2.8, 34);
    c.stroke();
  }
  // Its cap and foot, in Duskveil's violet iron.
  for (const [half, y, h] of [
    [6, 5, 4],
    [12, 8.5, 3.5],
    [9.5, 33.5, 4],
  ] as const) {
    c.beginPath();
    c.roundRect(-half, y, half * 2, h, 1.4);
    c.fillStyle = "#4a3f74";
    c.fill();
    c.lineWidth = 1.2;
    c.stroke();
  }
}

export const lanternPieces = (): PieceDef[] => [
  piece("hookPost", 64, 136, 24, 102, 2, drawHookPost),
  piece("handLamp", 32, LAMP_HEIGHT + 8, 16, 6, 3, drawHandLamp),
];
