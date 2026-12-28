/**
 * Paint each champion's comic portrait: the champion with the face it shows
 * a friend (portrait-figure.ts), on its element's colour with a comic's rays
 * and halftone, cut to the avatars' circle. Run in a browser page by
 * scripts/friend-portraits, which saves them. Never loaded by the game.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { AVATARS } from "../../../../../packages/shared/src/avatars";
import { pictureReady } from "../../art/picture-ready";
import { webpOf } from "../comic/scenery/paint/build";
import { FRIEND_FACES } from "./friend-faces";
import { portraitFigure } from "./portrait-figure";

/** The picture's side: the avatar library's (avatars.ts). */
export const PORTRAIT_SIZE = 256;
/** Painted this many times larger, then brought down. */
const OVER = 2;
const RAYS = 12;

/** The champion's element colour, read from the shared tokens. */
function elementColour(champion: CharacterId) {
  const name = `--el-${CHARACTERS[champion].element.toLowerCase()}`;
  const colour = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  if (!colour)
    throw new Error(`friend-portraits: ${champion}: no colour ${name}`);
  return colour;
}

/** The element's colour, lighter rays from behind the head, dots below. */
function backdrop(c: CanvasRenderingContext2D, side: number, colour: string) {
  c.fillStyle = colour;
  c.fillRect(0, 0, side, side);
  const cx = side / 2,
    cy = side * 0.52;
  c.fillStyle = "rgba(255,255,255,0.4)";
  for (let i = 0; i < RAYS; i++) {
    const a = (i / RAYS) * Math.PI * 2,
      half = Math.PI / RAYS / 2;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos(a - half) * side, cy + Math.sin(a - half) * side);
    c.lineTo(cx + Math.cos(a + half) * side, cy + Math.sin(a + half) * side);
    c.fill();
  }
  const step = side / 22;
  c.fillStyle = "rgba(20,16,24,0.3)";
  for (let row = 0; row * step < side; row++)
    for (let col = 0; col <= 22; col++) {
      const y = row * step,
        r = step * 0.46 * Math.max(0, (y / side - 0.4) / 0.6);
      if (r < 0.6) continue;
      c.beginPath();
      c.arc((col + (row % 2) / 2) * step, y, r, 0, Math.PI * 2);
      c.fill();
    }
}

/** The figure's SVG as an image the canvas can draw. */
async function picture(champion: CharacterId, svg: string) {
  const image = new Image(PORTRAIT_SIZE * OVER, PORTRAIT_SIZE * OVER);
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await pictureReady(image).catch((error: unknown) => {
    throw new Error(`friend-portraits: ${champion}'s drawing: ${error}`);
  });
  return image;
}

function portrait(champion: CharacterId, figure: HTMLImageElement) {
  const side = PORTRAIT_SIZE * OVER;
  const large = document.createElement("canvas");
  large.width = large.height = side;
  const c = large.getContext("2d")!;
  c.beginPath();
  c.arc(side / 2, side / 2, side / 2, 0, Math.PI * 2);
  c.clip();
  backdrop(c, side, elementColour(champion));
  c.drawImage(figure, 0, 0, side, side);
  const out = document.createElement("canvas");
  out.width = out.height = PORTRAIT_SIZE;
  const o = out.getContext("2d")!;
  o.imageSmoothingQuality = "high";
  o.drawImage(large, 0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
  return out;
}

/** The portraits by avatar id, as base64 WebP. `only` limits it to some champions. */
export async function paintPortraits(only: readonly string[] = []) {
  const out: Record<string, string> = {};
  for (const { id, friendOf } of AVATARS) {
    if (!friendOf || (only.length && !only.includes(friendOf))) continue;
    const figure = portraitFigure(friendOf, FRIEND_FACES[friendOf]);
    out[id] = webpOf(portrait(friendOf, await picture(friendOf, figure)));
  }
  return out;
}
