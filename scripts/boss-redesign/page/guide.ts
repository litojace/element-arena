// In the harness page: a redesigned boss as the raid briefing's diagrams show
// it, calm and with its weak point open, drawn by the battle's own rig and
// trimmed to its pixels; and the shape that stands in for it in a fight while
// its picture is on its way.
import type {
  GuideLook,
  GuideMap,
  GuideSpot,
} from "../../../apps/client/src/boss-redesign/guide";
import type { BossDesigns } from "../../../apps/client/src/boss-redesign/registry";
import type { Outline } from "../../../apps/client/src/boss-redesign/stand-in/outline";
import { showDesign } from "./designs";
import {
  APART,
  BOARD,
  DRAWN,
  POSED,
  blank,
  context,
  drawBoss,
  poseDesign,
  seenOn,
} from "./posed-boss";
import { trace } from "./trace";

/** The briefing's frame is 90 × 80 (raid-guide-sprites.ts): the picture has this many pixels for each. */
const FRAME = { width: 90, height: 80, pixels: 4 };
/** Kept clear round the boss, in the picture's pixels. */
const MARGIN = 3;

/** What is seen on a board as the briefing's picture. */
async function picture(
  board: HTMLCanvasElement,
  cores: { x: number; y: number }[],
) {
  const box = seenOn(board),
    room = (side: "width" | "height") =>
      (FRAME[side] * FRAME.pixels - 2 * MARGIN) / box[side],
    scale = Math.min(1, room("width"), room("height")),
    side = (length: number) => Math.ceil(length * scale) + 2 * MARGIN,
    canvas = blank(side(box.width), side(box.height));
  // createImageBitmap brings it down smoothly, whatever the ratio.
  const small = await createImageBitmap(
    board,
    box.x,
    box.y,
    box.width,
    box.height,
    {
      resizeWidth: Math.round(box.width * scale),
      resizeHeight: Math.round(box.height * scale),
      resizeQuality: "high",
    },
  );
  context(canvas).drawImage(small, MARGIN, MARGIN);
  return {
    canvas,
    cores: cores.map((at): GuideSpot => [
      Math.round(MARGIN + (at.x - box.x) * scale),
      Math.round(MARGIN + (at.y - box.y) * scale),
    ]),
  };
}

/** Both of a boss's pictures as WebP files, and what the briefing needs to lay them out. */
export async function paintGuide(
  boss: keyof BossDesigns,
  design: string,
  quality: number,
) {
  poseDesign(design);
  const webp = {} as Record<GuideLook, string>,
    map = {} as GuideMap;
  for (const look of ["calm", "exposed"] as const) {
    const drawn = await drawBoss(boss, POSED[boss][look]),
      { canvas, cores } = await picture(drawn.board, drawn.cores),
      start = "data:image/webp;base64,",
      data = canvas.toDataURL("image/webp", quality);
    if (!data.startsWith(start))
      throw Error(`${boss} (${look}): this browser can't write WebP`);
    webp[look] = data.slice(start.length);
    map[look] = { width: canvas.width, height: canvas.height, cores };
  }
  return { webp, map };
}

/** The shape of each of a boss's bodies as it rests in the fight, turned to its right. */
export async function traceOutlines(
  boss: keyof BossDesigns,
  design: string,
): Promise<Outline[]> {
  showDesign(design);
  const { calm, fight = calm } = POSED[boss],
    { board, cores } = await drawBoss(boss, fight),
    wide = BOARD.width / cores.length;
  return cores.map((core, i) => {
    const pair = cores.length > 1,
      // The first twin stands on the left, turned to its right; the other mirrors it.
      place = BOARD.width / 2 + (pair ? (i ? APART : -APART) * DRAWN : 0),
      side = i ? -1 : 1,
      inWorld = ({ x, y }: { x: number; y: number }): GuideSpot => [
        Math.round((side * (x - place)) / DRAWN),
        Math.round((y - BOARD.floor) / DRAWN),
      ];
    return {
      points: trace(board, i * wide, (i + 1) * wide).flatMap(([x, y]) =>
        inWorld({ x, y }),
      ),
      core: inWorld(core),
    };
  });
}
