/**
 * The Lobby pet's shadow: a page element under the fighter's canvas
 * (themes/poster/lobby-pet.css), in the Lobby's ink (--lobby-shadow-ink) so
 * it matches the fighter's beside it (owner, 5 Dec), and the size every
 * other place draws (pet-art.ts petShadowShape). Its size came from a
 * gradient's core, and when the fighters' lighter rim went (owner, 7 Dec,
 * #1032) a Shellkin's shrank to 52 units under a 75-unit shell (owner,
 * 17 Dec: "coi có vấn đề gì chưa sửa và cần chỉnh lại cho thống nhất ko").
 */
import type { PetSkin } from "../../../../packages/shared/src/pets";
import { petShadowShape, type PetView } from "./pet-art";

/** The CSS variables it is drawn from (art units; lobby-pet.css reads them). */
export function lobbyPetShadowVars(skin: PetSkin, view: PetView) {
  const { cy, rx, ry } = petShadowShape(skin, view);
  return {
    "--pet-shadow-w": String(rx * 2),
    "--pet-shadow-h": String(ry * 2),
    // Its middle from the ground (art units, + is in front).
    "--pet-shadow-y": String(Math.round((cy - 92) * 100) / 100),
  };
}

/** Its element, shown with its pet, and the two things that change it: a turn and a hop. */
export function createLobbyPetShadow(skin: PetSkin) {
  const el = document.createElement("span");
  el.className = "lobby-pet-shadow";
  el.setAttribute("aria-hidden", "true");
  let view: PetView | null = null;
  let shaded = 1;
  return {
    el,
    /** Its shape for the way the pet faces, written when that changes. */
    setView(next: PetView) {
      if (next === view) return;
      view = next;
      for (const [k, v] of Object.entries(lobbyPetShadowVars(skin, next)))
        el.style.setProperty(k, v);
    },
    /** Its pet is drawn: it comes in with it, never waiting on an empty floor. */
    show() {
      el.classList.add("is-ready");
    },
    /** Smaller and fainter as its pet rises (pet-gait.ts petShade). */
    setShade(v: number) {
      const k = Math.round(v * 100) / 100;
      if (k === shaded) return;
      shaded = k;
      el.style.setProperty("--pet-shade", String(k));
    },
  };
}
