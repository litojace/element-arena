/** A raid's boss, beaten: its battle rig held in its own defeat pose. */
import type { BossDesigns } from "../../../apps/client/src/boss-redesign/registry";
// Lent to the page by directions.spec.ts (lendBossDrawing).
import { drawBoss, seenOn } from "../../boss-redesign/page/guide";
import { showDesign } from "../../boss-redesign/page/designs";

/** Seconds into its defeat: down, and past any last move. */
const DOWN = 9;

/** Runs `draw` and takes away the boards it left on the page: they are wider than a phone. */
async function withoutBoards<T>(draw: () => Promise<T>): Promise<T> {
  const boards = () => [...document.querySelectorAll("body > canvas")],
    before = new Set(boards());
  try {
    return await draw();
  } finally {
    for (const canvas of boards()) if (!before.has(canvas)) canvas.remove();
  }
}

/** Trimmed to what is seen, so its foot is the picture's bottom edge. */
export async function beatenBoss(boss: string) {
  showDesign("a");
  const { board } = await withoutBoards(() =>
    drawBoss(boss as keyof BossDesigns, {
      dead: true,
      deathAge: DOWN,
      deadAge: DOWN,
    }),
  );
  const box = seenOn(board),
    canvas = document.createElement("canvas");
  canvas.width = box.width;
  canvas.height = box.height;
  canvas.getContext("2d")!.drawImage(board, -box.x, -box.y);
  canvas.className = "rx-boss";
  return canvas;
}
