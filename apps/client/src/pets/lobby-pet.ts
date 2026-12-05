/**
 * The pet that stands beside a fighter in the Lobby (docs/pets.md, "In the
 * Lobby"): yours, and each party member's. This half is small and in the
 * startup script; the drawing (lobby-pet-rig.ts, with the pets' art) loads
 * the first time a pet shows, so a player without one never downloads it
 * and the startup script stays within its budget (scripts/verify-pwa.mjs).
 */
import { PET_SKIN_BY_ID } from "../../../../packages/shared/src/pets";
import type { PetTrick } from "./pet-rig";

export interface LobbyPetLook {
  species: string;
  skin: string;
}
export interface LobbyPetHandle {
  /** Show this pet (null: none). The same skin again changes nothing. */
  set(pet: LobbyPetLook | null | undefined): void;
  /** A trick now (its champion was tapped). */
  play(trick: PetTrick): void;
  /** Rest while a screen covers the Lobby. */
  suspend(covered: boolean): void;
  /** Its canvas, once drawn (tests and the perf read-out). */
  readonly canvas: HTMLCanvasElement | null;
  /** A pet is asked for (it may still be loading): its room is kept. */
  readonly shown: boolean;
  destroy(): void;
}

/** The skin a look asks for, if the game knows it. */
export function lobbyPetSkin(pet: LobbyPetLook | null | undefined) {
  const skin = pet ? PET_SKIN_BY_ID[pet.skin] : undefined;
  return skin && skin.species === pet?.species ? skin : null;
}

let drawing: Promise<typeof import("./lobby-pet-rig")> | undefined;

/**
 * Put a pet in `host` (a fighter's figure, or a seat's pet host). Calls
 * made while the drawing loads are kept and played once it is there.
 */
export function mountLobbyPet(host: HTMLElement): LobbyPetHandle {
  let inner: LobbyPetHandle | undefined;
  let wish: LobbyPetLook | null = null;
  let covered = false;
  let dead = false;
  const load = () => {
    if (inner || dead) return;
    drawing ??= import("./lobby-pet-rig");
    void drawing
      .then(({ mountLobbyPetNow }) => {
        if (inner || dead) return;
        inner = mountLobbyPetNow(host);
        inner.suspend(covered);
        inner.set(wish);
      })
      .catch(() => {
        // Offline mid-update: no pet this time; the next Lobby tries again.
        drawing = undefined;
      });
  };
  return {
    set(pet) {
      wish = lobbyPetSkin(pet) ? pet! : null;
      // Its room on the stage at once, before it is drawn (no jump).
      host.classList.toggle("has-pet", !!wish);
      if (inner) inner.set(wish);
      else if (wish) load();
    },
    play(trick) {
      inner?.play(trick);
    },
    suspend(value) {
      covered = value;
      inner?.suspend(value);
    },
    get canvas() {
      return inner?.canvas ?? null;
    },
    get shown() {
      return !!wish;
    },
    destroy() {
      dead = true;
      inner?.destroy();
      host.classList.remove("has-pet");
    },
  };
}
