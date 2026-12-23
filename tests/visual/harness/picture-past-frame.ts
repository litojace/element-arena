// How far a champion's whole picture is drawn past its own frame
// (tests/visual/picture-frame.spec.ts).
import type { CharacterId } from "@arena/shared";
import {
  CREATURE_VIEWBOX,
  creatureSvg,
  type SkinLook,
} from "../../../apps/client/src/creature-design";
import type { Facing } from "../../../apps/client/src/animation/controller";

const [X, Y, W, H] = CREATURE_VIEWBOX.split(" ").map(Number);
/** Room drawn on every side of the frame (art units), pixels per unit. */
const ROOM = 60,
  SCALE = 2;
const WIDE = [X - ROOM, Y - ROOM, W + 2 * ROOM, H + 2 * ROOM] as const;

export interface PastFrame {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

async function pixels(svg: string) {
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await image.decode();
  const canvas = new OffscreenCanvas(WIDE[2] * SCALE, WIDE[3] * SCALE);
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(image, 0, 0, canvas.width, canvas.height);
  return g.getImageData(0, 0, canvas.width, canvas.height);
}

/** Art units past each side of the frame; pixels up to `faint` don't count. */
export async function picturePastFrame(
  id: CharacterId,
  view: Facing,
  look: SkinLook | null,
  faint: number,
): Promise<PastFrame> {
  const svg = creatureSvg(id, view, undefined, WIDE.join(" "), "normal", look);
  const { data, width, height } = await pixels(svg);
  const past: PastFrame = { left: 0, top: 0, right: 0, bottom: 0 };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] <= faint) continue;
      past.left = Math.max(past.left, ROOM - x / SCALE);
      past.top = Math.max(past.top, ROOM - y / SCALE);
      past.right = Math.max(past.right, (x + 1) / SCALE - ROOM - W);
      past.bottom = Math.max(past.bottom, (y + 1) / SCALE - ROOM - H);
    }
  return past;
}
