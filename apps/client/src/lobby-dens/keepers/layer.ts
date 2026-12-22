/**
 * The small Keepers in the Lobby's den (docs/den-keepers.md): a box over
 * the den and under the party, drawn at the den's scale and moved by its
 * camera, each Keeper a button on its spot (spots.ts) that answers a tap.
 * lobby-screen.ts mounts it once and tells it the den, who lives there and
 * where the camera is.
 */
import {
  DEFAULT_DEN,
  type DenId,
} from "../../../../../packages/shared/src/lobby-dens";
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../../../../packages/shared/src/raid-roster";
import { t } from "../../i18n";
import { reducedMotion } from "../../reduced-motion";
import { cameraTransform, type DenCamera } from "../camera";
import { scaleWith } from "../index";
import { answer, idOf, liveliness } from "./acts";
import { figureMarkup } from "./figure";
import { partMarkup, sheetReady } from "./pictures";
import { murmurs, type KeeperVoice } from "./sounds";
import { speechBubble } from "./speech";
import { DEN_SPOTS, FLOATERS, HIT, type PerchId } from "./spots";

/** How long a line stays. */
const LINE_MS = 2600;

export interface KeepersShown {
  den: DenId;
  keepers: readonly RaidBossId[];
  /** Low graphics: nothing moves (nor with Reduce motion, read live). */
  still: boolean;
}
export interface KeepersLayer {
  show(shown: KeepersShown): void;
  aim(camera: DenCamera): void;
  dispose(): void;
}

function keeperMarkup(id: RaidBossId, den: DenId) {
  const { perch, at } = DEN_SPOTS[den],
    { x, y, perch: own } = at[id];
  const seat = FLOATERS.has(id)
    ? ""
    : partMarkup("perches", (own ?? perch) satisfies PerchId, "dk-perch");
  return `<button type="button" class="dk" data-keeper="${id}" aria-label="${RAID_BOSSES[id].name}" style="left:${x - HIT.w / 2}px;top:${y - HIT.h}px;width:${HIT.w}px;height:${HIT.h}px"><span class="dk-feet">${seat}${figureMarkup(id)}</span></button>`;
}

export function mountKeepers(
  box: HTMLElement,
  voice: KeeperVoice,
): KeepersLayer {
  box.innerHTML = `<div class="dk-plane"><div class="dk-k"></div></div><output class="lobby-emote-bubble is-line dk-line" hidden></output>`;
  const plane = box.querySelector<HTMLElement>(".dk-plane")!,
    room = box.querySelector<HTMLElement>(".dk-k")!,
    line = box.querySelector<HTMLOutputElement>(".dk-line")!;
  scaleWith(box);
  let shown = "";
  let den: DenId = DEFAULT_DEN;
  let low = false;
  const still = () => low || reducedMotion();
  const speech = speechBubble(box, line);
  const unseen = () =>
    document.hidden || !!box.closest(".is-away, .is-covered");
  const present = () => Array.from(room.querySelectorAll<HTMLElement>(".dk"));
  const stops = [
    liveliness(present, () => still() || unseen()),
    murmurs(() => (unseen() ? [] : present().map(idOf)), voice),
  ];

  room.addEventListener("click", (event) => {
    const keeper = (event.target as Element).closest<HTMLElement>(".dk");
    if (!keeper) return;
    const id = idOf(keeper);
    answer(keeper, still(), LINE_MS);
    voice(id);
    speech.say(keeper, den, t(`keepers.say.${id}`), LINE_MS);
  });

  return {
    show(next) {
      low = next.still;
      box.classList.toggle("is-still", low);
      const key = `${next.den}:${next.keepers.join()}`;
      if (key === shown) return;
      shown = key;
      den = next.den;
      if (!next.keepers.length) {
        room.replaceChildren();
        speech.hush();
        return;
      }
      // Whole at once: shown when every sheet it needs is decoded.
      void Promise.all(
        (["perches", ...next.keepers] as const).map(sheetReady),
      ).then(
        () => {
          if (shown !== key || !box.isConnected) return;
          speech.hush();
          room.innerHTML = next.keepers
            .map((id) => keeperMarkup(id, next.den))
            .join("");
        },
        (error: unknown) => {
          // Offline: the den stands without them, and the next update asks.
          if (shown === key) shown = "";
          console.warn(error);
        },
      );
    },
    aim(camera) {
      plane.style.transform = cameraTransform(camera);
    },
    dispose() {
      for (const stop of stops) stop();
      speech.hush();
    },
  };
}
