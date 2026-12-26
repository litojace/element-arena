import { lowGraphics } from "../graphics-quality";
import { selected, state } from "../app/app-state";
import { pickFocus } from "./pick-room";
import { myLocked } from "./room-data";
import type { RoomDeps as Deps } from "../main";

/*
 * The pick room's 3D fighter (docs/code-health-plan.md, step D2): the
 * Shop's rig, posed in the pick room's middle, made once and dropped when
 * the pick room goes. Moved out of main.ts as it was.
 */

// main.ts's part, bound once by bindPickRig.
let $!: Deps["$"];
export function bindPickRig(deps: Deps) {
  ({ $ } = deps);
}

/**
 * The pick room's live fighter (shop-preview.ts, as the roster's stage):
 * mounted once, moved to each new stage as the fighter on show changes,
 * dropped when the room goes. Not on Low graphics (the still fighter).
 */
let pickRig: import("../shop-preview").ShopPreviewHandle | undefined;
export let pickRigHost: Element | null = null;
let pickRigLoading = false;
export function dropPickRig() {
  pickRig?.();
  pickRig = undefined;
  pickRigHost = null;
}
export function syncPickRig(room: HTMLElement) {
  if (lowGraphics()) return dropPickRig();
  const stage = room.querySelector<HTMLElement>(".pr-stage");
  const host = stage?.querySelector(".fighter-rig-stage") ?? null;
  if (!stage || !host) return void pickRig?.suspend(true);
  if (pickRig) {
    if (host !== pickRigHost) {
      pickRig.update(stage, "selection");
      pickRigHost = host;
    }
    pickRig.suspend(false);
    return;
  }
  if (pickRigLoading) return;
  pickRigLoading = true;
  void import("../shop-preview")
    .then(({ mountShopPreview }) => {
      pickRigLoading = false;
      const now = $("menu").querySelector<HTMLElement>(
        ":scope > .room-screen.is-pick .pr-stage",
      );
      if (!now || pickRig) return;
      pickRig = mountShopPreview(now, "selection");
      pickRigHost = now.querySelector(".fighter-rig-stage");
    })
    .catch(() => {
      // The still fighter stays.
      pickRigLoading = false;
    });
}
/** In a PvP pick room, not yet locked in: the fighter you're looking at. */
export function pickShown() {
  return pickFocus && state?.phase === "lobby" && !state.raid && !myLocked()
    ? pickFocus
    : selected;
}
