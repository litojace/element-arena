import type { CharacterId } from "@arena/shared";
import { liftedViewBox, stageLift } from "../fighter-art";
import { reducedMotion } from "../reduced-motion";
import type { ShopPreviewHandle } from "../shop-preview";
import { previewViewBox, stageView } from "../shop-preview-layout";
import { STAGE_FLOOR_Y } from "../ground";
import { stageScene, stageShows } from "./stage-scene";
import { mountWideStage } from "./wide-stage";

export interface FitStageHost {
  /** The panel, which holds the stage and the list. */
  root(): HTMLElement;
  /** The live fighter, where the graphics level has one. */
  preview(): ShopPreviewHandle | undefined;
  /** A scene that played over the list is done: the fighter rests again. */
  rest(): void;
  /** The selector of what has the focus now, "" for nothing of the panel's. */
  focusKey(): string;
}

/** Frame one stage's light and still fighter on its real size. */
export function frameStage(stage: HTMLElement) {
  const { action, size } = stageShows(stage),
    view = stageView(stage, size);
  if (!view) return;
  const box = previewViewBox(
    action,
    view.height,
    view.band,
    view.maxZoom,
    size.top,
  );
  stage.querySelector(":scope > .stage-light")?.setAttribute("viewBox", box);
  // The still fighter is raised onto the light's floor, as the rig is.
  const lift = stageLift(
    stage.dataset.previewChampion as CharacterId,
    STAGE_FLOOR_Y,
  );
  stage
    .querySelectorAll(".shop-preview-fallback > svg")
    .forEach((svg) => svg.setAttribute("viewBox", liftedViewBox(box, lift)));
}

/** The fitting room's stage: framed on its real size, and grown over the list
 *  for a scene wider than it (wide-stage.ts). */
export function mountFitStage(host: FitStageHost) {
  const { root } = host;
  /** The stage is being moved: a size read now is the movement's. */
  let held = false,
    /** The button pressed for the scene that plays on the wide stage. */
    pressed = "";
  /** The fighter's stage, where one stands (not a frame's portrait). */
  const live = () =>
    root().querySelector<HTMLElement>(
      "[data-fit-region=stage] .shop-live-stage:not(.is-frame)",
    );
  /**
   * Frame the stage light (and the still fighter) on the stage's real size,
   * as the live rig frames its camera (shop-preview.ts resizeStage): the
   * markup can only carry the default size, and the light, unlike the still
   * fighter, stays in view over the rig.
   */
  const frame = () => {
    const stage = live();
    if (stage && !held) frameStage(stage);
  };
  const size = new ResizeObserver(frame);
  const wide = mountWideStage({
    root,
    calm: reducedMotion,
    hold: (on) => {
      held = false;
      frame();
      held = on;
      host.preview()?.holdSize(on);
    },
    ended: () => {
      host.rest();
      // Fallen to the panel or the page: a tap on the stage takes it there.
      const at = document.activeElement;
      if (pressed && (at === root() || !root().contains(at)))
        root()
          .querySelector<HTMLElement>(pressed)
          ?.focus({ preventScroll: true });
    },
  });
  return {
    frame,
    /** Keeps the framing on the stage's size from here on. */
    watch: () => size.observe(root()),
    /** Plays what was just pressed or picked, from its start. */
    play() {
      const preview = host.preview(),
        stage = live();
      preview?.replay();
      const clock = reducedMotion() ? undefined : preview?.clock,
        scene = stage && stageScene(stage, clock);
      if (!scene) return;
      pressed = host.focusKey();
      wide.play(scene);
    },
    /** Gives the list back at once. */
    finish: wide.finish,
    destroy() {
      size.disconnect();
      wide.destroy();
    },
  };
}
