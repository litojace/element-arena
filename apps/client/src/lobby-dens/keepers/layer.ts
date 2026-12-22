/**
 * The small Keepers in the Lobby's den (docs/den-keepers.md): a box over
 * the den and under the party, drawn at the den's scale and moved by its
 * camera, each Keeper a button on its spot (spots.ts) that answers a tap.
 * lobby-screen.ts mounts it once and tells it the den, who lives there and
 * where the camera is.
 */
import type { DenId } from "../../../../../packages/shared/src/lobby-dens";
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../../../../packages/shared/src/raid-roster";
import { t } from "../../i18n";
import { cameraTransform, type DenCamera } from "../camera";
import { scaleWith } from "../index";
import { answer, liveliness } from "./acts";
import { HABITS } from "./habits";
import { partMarkup, sheetReady } from "./pictures";
import { DEN_SPOTS, FLOATERS, HIT, type PerchId } from "./spots";

/** How long a line stays. */
const LINE_MS = 2600;

export interface KeepersShown {
  den: DenId;
  keepers: readonly RaidBossId[];
  /** Low graphics or Reduce motion: nothing moves. */
  still: boolean;
}
export interface KeepersLayer {
  show(shown: KeepersShown): void;
  aim(camera: DenCamera): void;
  dispose(): void;
}

function keeperMarkup(id: RaidBossId, den: DenId) {
  const { perch, at } = DEN_SPOTS[den],
    { x, y } = at[id],
    habit = HABITS[id];
  const part = (name: string) => {
    const loop = habit.loops?.[name];
    const face = habit.blinks.includes(name) || habit.faces.includes(name);
    return partMarkup(
      id,
      name,
      `${loop ? `dk-${loop}` : ""}${face ? " dk-face" : ""}`,
      habit.pivots?.[name],
    );
  };
  const seat = FLOATERS.has(id)
    ? ""
    : partMarkup("perches", perch satisfies PerchId, "dk-perch");
  const body = habit.groups
    .map(
      (g, i) =>
        `<span class="dk-group${g.loop ? ` dk-${g.loop}` : ""}" style="--i:${i}">${g.parts.map(part).join("")}</span>`,
    )
    .join("");
  return `<button type="button" class="dk" data-keeper="${id}" aria-label="${RAID_BOSSES[id].name}" style="left:${x - HIT.w / 2}px;top:${y - HIT.h}px;width:${HIT.w}px;height:${HIT.h}px"><span class="dk-feet">${seat}${body}</span></button>`;
}

export function mountKeepers(box: HTMLElement): KeepersLayer {
  box.innerHTML = `<div class="dk-plane"><div class="dk-k"></div></div><output class="lobby-emote-bubble is-line dk-line" hidden></output>`;
  const plane = box.querySelector<HTMLElement>(".dk-plane")!,
    room = box.querySelector<HTMLElement>(".dk-k")!,
    line = box.querySelector<HTMLOutputElement>(".dk-line")!;
  scaleWith(box);
  let shown = "";
  let still = false;
  let lineTimer: ReturnType<typeof setTimeout> | undefined;
  const hush = () => {
    clearTimeout(lineTimer);
    line.hidden = true;
  };
  const resting = () =>
    still || document.hidden || !!box.closest(".is-away, .is-covered");
  const stop = liveliness(
    () => Array.from(room.querySelectorAll<HTMLElement>(".dk")),
    resting,
  );

  /** Its line over its head, inside the screen and under the top bar. */
  const say = (keeper: HTMLElement, text: string) => {
    line.textContent = text;
    line.classList.remove("is-popping");
    line.hidden = false;
    const head = keeper.getBoundingClientRect(),
      own = line.getBoundingClientRect(),
      all = box.getBoundingClientRect();
    const middle = head.left + head.width / 2 - all.left,
      centre = Math.min(
        Math.max(middle, own.width / 2 + 8),
        all.width - own.width / 2 - 8,
      );
    line.style.left = `${Math.round(centre)}px`;
    line.style.top = `${Math.round(head.top - all.top - own.height - 6)}px`;
    line.style.setProperty("--tail", `${Math.round(middle - centre)}px`);
    line.classList.add("is-popping");
    clearTimeout(lineTimer);
    lineTimer = setTimeout(hush, LINE_MS);
  };
  room.addEventListener("click", (event) => {
    const keeper = (event.target as Element).closest<HTMLElement>(".dk");
    if (!keeper) return;
    answer(keeper, still, LINE_MS);
    say(keeper, t(`keepers.say.${keeper.dataset.keeper as RaidBossId}`));
  });

  return {
    show(next) {
      still = next.still;
      box.classList.toggle("is-still", still);
      const key = `${next.den}:${next.keepers.join()}`;
      if (key === shown) return;
      shown = key;
      if (!next.keepers.length) {
        room.replaceChildren();
        hush();
        return;
      }
      // Whole at once: shown when every sheet it needs is decoded.
      void Promise.all(
        (["perches", ...next.keepers] as const).map(sheetReady),
      ).then(
        () => {
          if (shown !== key || !box.isConnected) return;
          hush();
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
      stop();
      hush();
    },
  };
}
