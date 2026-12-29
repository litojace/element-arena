import type { DenId } from "../../../../../packages/shared/src/lobby-dens";
import { lowGraphics } from "../../graphics-quality";
import { denThumb, showDen } from "../../lobby-dens";
import { reducedMotion } from "../../reduced-motion";
import type { ShopPreviewHandle } from "../../shop-preview";
import { frameStage } from "../fit-stage";
import { createPetStageRig, type StageEnv } from "../pet-stage-rig";
import { createPetStageStill } from "../pet-stage-still";
import { stageScene } from "../stage-scene";
import type { BoughtStage } from "./bought-view";

/**
 * What brings each kind of drawing to life on the popup's stage. Each takes
 * the open dialog and returns what ends it.
 */

/** The scene has played: the stage rests on its best moment (bought.css). */
const RESTING = "is-resting";

/**
 * A fighter (a skin, an aura, an entrance, a victory, a set) or a frame's
 * portrait. The Shop's own live fighter is borrowed: one renderer, whatever
 * is open. An entrance or a victory plays once, then the stage rests on its
 * best moment, painted under the live fighter from the start, so what was
 * bought stays in view.
 */
export function playFighter(
  modal: HTMLElement,
  preview: ShopPreviewHandle | undefined,
) {
  const stage = modal.querySelector<HTMLElement>(".shop-live-stage")!;
  const frame = () => {
    if (!stage.classList.contains("is-frame")) frameStage(stage);
  };
  const size = new ResizeObserver(frame);
  size.observe(stage);
  frame();
  const scene = preview && stageScene(stage, preview.clock);
  let watching = 0;
  // Reduce motion: the best moment at once, nothing to play.
  if (scene && reducedMotion()) stage.classList.add(RESTING);
  else preview?.update(modal, "shop", true);
  if (preview && scene && !reducedMotion()) {
    preview.replay();
    const watch = () => {
      if (stage.classList.contains("is-ready") && scene.clock() >= scene.ms) {
        stage.classList.add(RESTING);
        return;
      }
      watching = requestAnimationFrame(watch);
    };
    watching = requestAnimationFrame(watch);
  }
  return () => {
    cancelAnimationFrame(watching);
    size.disconnect();
  };
}

/** A pet, moving part by part as on the Shop's Pets tab; still where nothing
 *  moves. */
export function playPet(modal: HTMLElement) {
  const env: StageEnv = {
    pet: () => modal.querySelector<SVGSVGElement>(".pet-art.is-live"),
    still: () => reducedMotion() || lowGraphics(),
  };
  const rig = createPetStageRig(env, () => {}),
    still = createPetStageStill(env);
  rig.sync();
  still.sync();
  return () => {
    rig.stop();
    still.stop();
  };
}

/** A den: its small picture at once, then the den itself, still. */
export const denStage = (id: DenId): BoughtStage => ({
  style: "",
  wide: true,
  art: `<span class="bought-den" aria-hidden="true">${denThumb(id)}</span><span class="den-art is-still" aria-hidden="true"></span>`,
});
export function playDen(modal: HTMLElement, id: DenId) {
  void showDen(modal.querySelector<HTMLElement>(".den-art")!, id);
  return () => {};
}
