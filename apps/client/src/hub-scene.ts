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
 * (feature-unlocks.ts): until then its tab wears the padlock.
 */
export function sceneSwitchMarkup(scene: HubScene, level?: number) {
  // Your den (docs/lobby-dens.md) beside the Lobby's tab: the Lobby's room,
  // so it lives with the Lobby. Always there (the tabs never move); from
  // the Plaza it takes you to the Lobby and opens the picker.
  const den = `<button type="button" class="hub-den" id="hub-den" data-hub-den aria-label="${t("hub.den.aria")}" title="${t("hub.den.aria")}" aria-haspopup="dialog">${menuIcon("sofa")}</button>`;
  return (
    den +
    HUB_SCENES.map((s) => {
      const locked = s.id === "plaza" && featureLocked("plaza", level);
      const label = t(`lobby.scene.${s.id}`);
      return `<button type="button" data-hub-scene="${s.id}" aria-pressed="${s.id === scene}"${locked ? ` class="is-locked" aria-label="${lockedLabel(label, "plaza")}"` : ""}>${label}${locked ? lockBadge("plaza") : ""}</button>`;
    }).join("")
  );
}
