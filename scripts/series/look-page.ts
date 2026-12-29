/** In the page: one champion on the film's own rig, from every side, on plain
 *  paper. For look-at.mts. */
import type { CharacterId } from "@arena/shared";
import { CELL, createFigures, type FigurePose } from "./engine/figures";
import type { Looks } from "./engine/looks";

const VIEWS = ["down", "left", "right", "up"] as const;
const PAPER = "#a9bacb";
/** Frames a rig needs to come to rest in a new view. */
const RUN_UP = 45;
const FPS = 30;

export async function drawFromEverySide(
  id: CharacterId,
  { looks, mouth = "own" }: { looks?: Looks; mouth?: FigurePose["mouth"] } = {},
) {
  const figures = await createFigures([id], undefined, looks);
  const sheet = document.createElement("canvas");
  Object.assign(sheet, {
    width: CELL.width * VIEWS.length,
    height: CELL.height,
  });
  const c = sheet.getContext("2d")!;
  c.fillStyle = PAPER;
  c.fillRect(0, 0, sheet.width, sheet.height);
  let clock = 5;
  for (const [i, facing] of VIEWS.entries()) {
    const pose: FigurePose = {
      facing,
      mood: "normal",
      mouth,
      act: () => {},
    };
    for (let k = 0; k < RUN_UP; k++)
      figures.pose((clock += 1 / FPS), () => pose);
    figures.draw(clock, () => pose);
    c.drawImage(figures.canvas, i * CELL.width, 0);
  }
  return sheet.toDataURL("image/png");
}
