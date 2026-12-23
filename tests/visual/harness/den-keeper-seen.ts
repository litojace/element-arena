/**
 * How the small Keepers and the Lobby's fighters stand to each other as they
 * are drawn on the page this moment (../den-keepers.spec.ts), judged by the
 * game's own measure of what is hidden and what looks worn.
 */
import {
  figureBoxes,
  type PageBox,
} from "../../../apps/client/src/story/den-keepers/figure-boxes";
import { boxOf } from "../../../apps/client/src/story/den-keepers/rooms/fits";
import type { Box } from "../../../apps/client/src/story/den-keepers/rooms/types";
import {
  behindFighters,
  type Sight,
} from "../../../apps/client/src/story/den-keepers/sight";
import { FIGHTERS } from "../../../apps/client/src/story/den-keepers/stage-boxes";
import type { BodyId } from "../../../apps/client/src/story/den-keepers/who";
import { looksWorn } from "../../../apps/client/src/story/den-keepers/worn";

export interface Seen {
  id: string;
  /** On its way somewhere. */
  going: boolean;
  /** 0 to 1: it fades as the stage changes. */
  shows: number;
  /** So much of it is behind the fighters, 0 to 1. */
  hidden: number;
  worn: boolean;
}

export function keepersSeen(): Seen[] {
  const origin = document.querySelector<HTMLElement>("#lobby-keepers .dk-k")!,
    plane = origin.parentElement!,
    { left, top } = origin.getBoundingClientRect(),
    k = [plane, origin]
      .map((e) => new DOMMatrix(getComputedStyle(e).transform).a)
      .reduce((a, b) => a * b, 1),
    inDen = (r: PageBox): Box => [
      (r.left - left) / k,
      (r.top - top) / k,
      (r.right - left) / k,
      (r.bottom - top) / k,
    ],
    sight: Sight = {
      view: [0, 0, 1600, 720],
      fighters: [...document.querySelectorAll<HTMLElement>(FIGHTERS)].map(
        (art) => ({ x: 0, parts: figureBoxes(art).map(inDen) }),
      ),
      controls: [],
      signs: [],
      berth: 0,
    };
  return [...origin.querySelectorAll<HTMLElement>(".dk")]
    .filter((el) => el.style.display !== "none")
    .map((el) => {
      const { e: x, f: y } = new DOMMatrix(getComputedStyle(el).transform),
        id = el.dataset.keeper as BodyId,
        box = boxOf(id, el.classList.contains("is-on-wall"), x, y);
      return {
        id,
        going: el.classList.contains("is-going"),
        shows: Number(getComputedStyle(el.querySelector(".dk-at")!).opacity),
        hidden: behindFighters(sight, box),
        worn: looksWorn(sight, box),
      };
    });
}
