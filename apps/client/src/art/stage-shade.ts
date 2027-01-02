/**
 * The shadow under a fighter on the menus' stages, as the page draws it
 * (themes/poster/stage-shade.css): one shape, round, and longer on the side of
 * a tail near the floor (animation/tail-shade.ts says how far).
 */
import type { CharacterId } from "@arena/shared";
import { stillTailShade } from "../animation/tail-shade";
import type { SkinLook } from "../creature-design";
import { menuFootprint } from "../ground";

/** From its middle to its rim, in rig units: in the Lobby every shadow is one
 *  size, on the results' stage its champion's own. */
const LOBBY_RIM = 21.5;
export type ShadePlace = "lobby" | "results";
export const shadeRim = (place: ShadePlace, id: CharacterId) =>
  place === "lobby" ? LOBBY_RIM : menuFootprint(id) / 2;

const REACH = "--tail-reach";
/** In the stylesheet's measure: shares of the rim. */
const share = (reach: number, rim: number) => (reach / rim).toFixed(3);

/** How far a still's shadow reaches, as a style of its element. */
export function stillShadeStyle(
  place: ShadePlace,
  id: CharacterId,
  look?: SkinLook | null,
) {
  const rim = shadeRim(place, id);
  return `${REACH}:${share(stillTailShade(id, look, rim), rim)}`;
}
/** The same for an element that is there already. */
export function setStillShade(
  element: HTMLElement,
  place: ShadePlace,
  id: CharacterId,
  look?: SkinLook | null,
) {
  const rim = shadeRim(place, id);
  element.style.setProperty(REACH, share(stillTailShade(id, look, rim), rim));
}

/** So many rig units a second it goes out or back. */
const MOVES = 120;
/** It is written again once it is so far off (rig units): the far end is too
 *  pale to show a step this small, and a resting tail's sway is a few. */
const STEP = 0.5;

/** What casts it: the live rig. */
interface Shaded {
  tailShade(rim: number): number;
}
/** A live fighter's: follows its tail from frame to frame. */
export class LiveShade {
  private at?: number;
  private written?: number;
  private readonly rim: number;
  constructor(
    private readonly element: HTMLElement,
    place: ShadePlace,
    id: CharacterId,
  ) {
    this.rim = shadeRim(place, id);
  }
  /** As `figure` was just drawn, `since` seconds after the frame before. */
  follow(figure: Shaded, since: number) {
    const reach = figure.tailShade(this.rim),
      most = MOVES * since,
      was = this.at ?? reach,
      at = was + Math.max(-most, Math.min(most, reach - was));
    this.at = at;
    const home = at === 0 && this.written !== 0;
    if (
      this.written !== undefined &&
      Math.abs(at - this.written) < STEP &&
      !home
    )
      return;
    this.written = at;
    this.element.style.setProperty(REACH, share(at, this.rim));
  }
}
