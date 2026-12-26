import type { SceneSize } from "../shop-preview-layout";
import { sceneRoom, sceneSeconds } from "../skins/collection-fx";
import { ownScene } from "../skins/own-scene";
import { STILL_PIECE_S } from "../skins/still-piece";

/** An entrance or a victory the Shop's stage plays, and what it needs. */
export interface StageScene {
  action: "entrance" | "victory";
  size: SceneSize;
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
    skin: host.dataset.previewSkin,
  };
}

/** What the stage `host` shows, and the room that takes round its fighter. */
export function stageShows(host: HTMLElement) {
  const { action, look, skin } = shown(host);
  return { action, size: sceneRoom(action, look, skin) };
}

/** The scene the stage `host` plays, if it plays one. `live`: the clock of the
 *  stage that plays it; unset, it is a still picture. */
export function stageScene(
  host: HTMLElement,
  live?: () => number,
): StageScene | undefined {
  const { action, look, skin } = shown(host);
  if (action !== "entrance" && action !== "victory") return undefined;
  const worn = look[action],
    seconds = live
      ? Math.max(sceneSeconds(worn), ownScene(action, skin, worn)?.length ?? 0)
      : STILL_PIECE_S[action];
  return {
    action,
    size: sceneRoom(action, look, skin),
    ms: seconds * 1000,
    clock: live ?? (() => performance.now()),
  };
}
