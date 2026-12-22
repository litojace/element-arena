/**
 * Paint each champion's comic portrait: the game's own rig, held in its
 * pose by the comic's rig game, on its element's colour with a comic's rays
 * and halftone, cut to the avatars' circle. Run in a browser page by
 * scripts/friend-portraits, which saves them. Never loaded by the game.
 */
import { CHARACTERS, FIGHTER_IDS, type CharacterId } from "@arena/shared";
import { poseKey, type PoseOrder } from "../comic/comic-actors";
import { ComicRigGame } from "../comic/comic-rig-game";
import { webpOf } from "../comic/scenery/paint/build";
import { PORTRAIT_POSES } from "./portrait-poses";

/** The picture's side: the avatar library's (avatars.ts). */
export const PORTRAIT_SIZE = 256;
/** Painted this many times larger, then brought down. */
const OVER = 2;
/** Canvas pixels per rig unit, and how many champions one canvas holds. */
const ZOOM = 6;
const BATCH = 8;
const RAYS = 12;

const orderFor = (champion: CharacterId): PoseOrder => {
  const { pose, at, mood } = PORTRAIT_POSES[champion];
  return { champion, skin: null, pose, at, facing: "down", shell: false, mood };
};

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
  c.fillStyle = "rgba(255,255,255,0.28)";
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

function portrait(champion: CharacterId, figure: HTMLCanvasElement) {
  const side = PORTRAIT_SIZE * OVER;
  const large = document.createElement("canvas");
  large.width = large.height = side;
  const c = large.getContext("2d")!;
  c.beginPath();
  c.arc(side / 2, side / 2, side / 2, 0, Math.PI * 2);
  c.clip();
  backdrop(c, side, elementColour(champion));
  const { size, top, x } = PORTRAIT_POSES[champion];
  const scale = side / (size * figure.height);
  c.imageSmoothingQuality = "high";
  c.drawImage(
    figure,
    side / 2 - x * figure.width * scale,
    -top * figure.height * scale,
    figure.width * scale,
    figure.height * scale,
  );
  const out = document.createElement("canvas");
  out.width = out.height = PORTRAIT_SIZE;
  const o = out.getContext("2d")!;
  o.imageSmoothingQuality = "high";
  o.drawImage(large, 0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
  return out;
}

/** Every portrait by champion, as base64 WebP. `only` limits it to some. */
export async function paintPortraits(only: readonly string[] = []) {
  const ids = FIGHTER_IDS.filter((id) => !only.length || only.includes(id));
  const out: Record<string, string> = {};
  for (let i = 0; i < ids.length; i += BATCH) {
    const orders = ids.slice(i, i + BATCH).map(orderFor);
    const game = await ComicRigGame.boot(orders, ZOOM);
    const stills = game.paintStills();
    for (const order of orders)
      out[order.champion] = webpOf(
        portrait(order.champion, stills.get(poseKey(order))!.canvas),
      );
    game.destroy();
  }
  return out;
}
