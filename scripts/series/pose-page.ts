/** In the page: one figure alone on plain paper, its arms in a pose of the
 *  library, drawn by the film's own code. For pose-sheet.mts. */
import type { CharacterId } from "@arena/shared";
import type { MoveStage } from "../../apps/client/src/animation/champion-moves";
import { seated } from "./engine/acting";
import type { ArmPart, ArmPose } from "./engine/arms";
import { drawConstruction } from "./engine/construction";
import { drawFigure } from "./engine/figure";
import { opensTorso } from "./engine/front-arms";
import type { FigurePose } from "./engine/figures";
import { loadFonts, type FontUrls } from "./engine/fonts";
import { hugged } from "./engine/holding";
import { ALL_PARTS } from "./engine/parts-shown";
import type { Placed } from "./engine/stage";
import { createStudio } from "./engine/studio";
import { paintPoseScenes, type PoseScene } from "./pose-scenes";
import { paintArms } from "./props/arms";
import { paintChestnuts } from "./props/chestnuts";

/** What one picture of the sheet shows. */
export interface Shown {
  id: "voltkit" | "pyranda" | "mossloth";
  facing: "down" | "left" | "right";
  arms: readonly ArmPose[];
  sits?: boolean;
  bag?: boolean;
  construction?: boolean;
  /** Pyranda without its chestnut. */
  empty?: boolean;
  /** In its place in the film, with what it does it to (pose-scenes.ts). */
  scene?: PoseScene;
  /** No arms of the scene's own: the rig's, as the game draws them. */
  own?: boolean;
}
const PAPER = "#a9bacb";
/** The figure's height and its foot in the picture, and what of that picture
 *  is on the sheet. */
const AT = { x: 540, y: 1300, tall: 1190 } as const;
export const CUT = { x: 60, y: 700, width: 960, height: 720 } as const;
const CAST: readonly CharacterId[] = ["voltkit", "pyranda", "mossloth"];

export async function openPosePage(fonts: FontUrls) {
  await loadFonts(fonts);
  const studio = await createStudio(CAST);
  const [arms, chestnuts, drawScene] = await Promise.all([
    paintArms(),
    paintChestnuts(),
    paintPoseScenes(studio),
  ]);
  const cut = document.createElement("canvas");
  Object.assign(cut, { width: CUT.width, height: CUT.height });
  return (shown: Shown): string => {
    const { c, figures, canvas } = studio;
    const p: Placed = shown.scene
      ? drawScene.placed(shown)
      : {
          ...{ id: shown.id, x: AT.x, y: AT.y, tall: AT.tall },
          arms: shown.own ? [] : shown.arms,
          sits: shown.sits ? 1 : undefined,
          holds: shown.bag
            ? {
                ...{ what: "chestnuts", hugged: true },
                ...(shown.facing === "down"
                  ? { x: 0, y: 9 }
                  : { x: 10.6, y: 9 }),
              }
            : undefined,
        };
    const bent = new Set<string>(
      (p.arms ?? []).map(({ arm }: { arm: ArmPart }) => arm),
    );
    const pose: FigurePose = {
      facing: shown.facing,
      mood: "normal",
      mouth: shown.scene === "hush" ? "small" : "own",
      empty: shown.empty,
      open: opensTorso(p),
      only: ALL_PARTS.filter(
        (part) =>
          !bent.has(part) &&
          !(shown.sits && shown.facing !== "down" && part.startsWith("leg")),
      ),
      act: (s: MoveStage) => {
        if (shown.sits) seated(s, shown.id);
      },
    };
    const elsewhere: FigurePose = { ...pose, only: undefined, act: () => {} };
    const poseOf = (id: CharacterId) =>
      id === shown.id ? pose : (drawScene.friend(shown.scene, id) ?? elsewhere);
    for (let i = 45; i >= 0; i--) figures.pose(5 - i / 30, poseOf);
    figures.draw(5, poseOf);
    studio.limbsDrawn.length = 0;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = PAPER;
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.imageSmoothingQuality = "high";
    if (shown.scene) drawScene.draw(shown.scene, p, arms, CUT);
    else drawFigure(studio, arms, p, hugged(studio, chestnuts, p));
    if (shown.construction) drawConstruction(studio, p);
    cut.getContext("2d")!.drawImage(canvas, -CUT.x, -CUT.y);
    return cut.toDataURL("image/png");
  };
}
