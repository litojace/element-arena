import type { CharacterId } from "@arena/shared";
import type { SkinLook } from "../creature-design";
import type { SceneBox } from "../shop-stage/held-box";
import { sceneSeconds } from "../skins/collection-fx";
import { ownScene } from "../skins/own-scene";
import { sceneBox } from "../skins/scene-box";
import { STILL_PIECE_S } from "../skins/still-piece";

/** An entrance or a victory the Shop's stage plays, and what it needs. */
export interface StageScene {
  action: "entrance" | "victory";
  /** The room it takes, its fighter included (skins/scene-box.ts). */
  box: SceneBox;
  /** How long it is (ms), by `clock`: the live stage's own, or the wall's for
   *  a still picture. */
  ms: number;
  clock: () => number;
}

/** What a stage's markup says it shows (fitting-room-view.ts). */
function shown(host: HTMLElement) {
  let look: { entrance?: string; victory?: string } = {};
  try {
    look = JSON.parse(decodeURIComponent(host.dataset.previewLook ?? "%7B%7D"));
  } catch {
    // (A look that can't be read is shown as none.)
  }
  return {
    action: host.dataset.previewAction ?? "idle",
    look,
    champion: host.dataset.previewChampion as CharacterId,
    skin: host.dataset.previewSkin
      ? ({
          skin: host.dataset.previewSkin,
          stage: Number(host.dataset.previewStage ?? 1),
        } as SkinLook)
      : null,
  };
}

/** The room the scene on the stage `host` takes; undefined where its fighter
 *  rests. */
export function stageBox(host: HTMLElement) {
  const { action, champion, look, skin } = shown(host);
  return sceneBox(action, champion, look, skin);
}

/** The scene the stage `host` plays, if it plays one. `live`: the clock of the
 *  stage that plays it; unset, it is a still picture. */
export function stageScene(
  host: HTMLElement,
  live?: () => number,
): StageScene | undefined {
  const { action, look, skin } = shown(host);
  if (action !== "entrance" && action !== "victory") return undefined;
  const box = stageBox(host)!;
  const worn = look[action],
    seconds = live
      ? Math.max(
          sceneSeconds(worn),
          ownScene(action, skin?.skin, worn)?.length ?? 0,
        )
      : STILL_PIECE_S[action];
  return {
    action,
    box,
    ms: seconds * 1000,
    clock: live ?? (() => performance.now()),
  };
}
