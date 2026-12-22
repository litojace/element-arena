/**
 * The hub has scenes, switched in the middle of the top bar: the Lobby (one
 * screen, PLAY) and the Plaza (the walkable world). The choice is remembered
 * on this device.
 */
import { featureLocked, lockBadge, lockedLabel } from "./feature-unlocks";
import { t } from "./i18n";
import { menuIcon } from "./menu-icons";

export type HubScene = "lobby" | "plaza";
const KEY = "ea-hub-scene";
export const HUB_SCENES: readonly { id: HubScene }[] = [
  { id: "lobby" },
  { id: "plaza" },
];
export function savedHubScene(): HubScene {
  try {
    const value = localStorage.getItem(KEY) as HubScene | null;
    // A scene that is gone (the Farm, the Bistro) opens the Lobby.
    if (value && HUB_SCENES.some((s) => s.id === value)) return value;
  } catch {
    /* Optional preference. */
  }
  return "lobby";
}
export function saveHubScene(scene: HubScene) {
  try {
    localStorage.setItem(KEY, scene);
  } catch {
    /* Optional preference. */
  }
}
/**
 * The segmented scene switch for the top bar. The Plaza opens by level
 * (feature-unlocks.ts): until then its tab wears the padlock. Which scene
 * shows is marked on the drawn switch (markHubScene), so changing scenes
 * keeps its buttons and the den icon can fold away and come back.
 */
export function sceneSwitchMarkup(level?: number) {
  // Your den (docs/lobby-dens.md) beside the Lobby's tab: the Lobby's room,
  // so it lives with the Lobby. On the Plaza it folds away (owner, 4 Dec)
  // and comes back with the Lobby (markHubScene, lobby-dens.css).
  const den = `<button type="button" class="hub-den" id="hub-den" data-hub-den aria-label="${t("hub.den.aria")}" title="${t("hub.den.aria")}" aria-haspopup="dialog">${menuIcon("sofa")}</button>`;
  return (
    den +
    HUB_SCENES.map((s) => {
      const locked = s.id === "plaza" && featureLocked("plaza", level);
      const label = t(`lobby.scene.${s.id}`);
      return `<button type="button" data-hub-scene="${s.id}" aria-pressed="false"${locked ? ` class="is-locked" aria-label="${lockedLabel(label, "plaza")}"` : ""}>${label}${locked ? lockBadge("plaza") : ""}</button>`;
    }).join("")
  );
}
/**
 * The scene showing, on the drawn switch: its tab pressed, and the den icon
 * there only on the Lobby (out of reach and of the tab order elsewhere).
 */
export function markHubScene(nav: HTMLElement, scene: HubScene) {
  nav.dataset.scene = scene;
  nav.querySelectorAll<HTMLElement>("[data-hub-scene]").forEach((tab) => {
    tab.setAttribute("aria-pressed", String(tab.dataset.hubScene === scene));
  });
  const den = nav.querySelector<HTMLElement>("[data-hub-den]");
  if (den) den.inert = scene !== "lobby";
}
