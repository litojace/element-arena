/**
 * The small Keepers in the Lobby's den (docs/den-keepers.md): a box over
 * the den and under the party, drawn at the den's scale and moved by its
 * camera, each Keeper a button on its spot (spots.ts) that answers a tap.
 * lobby-screen.ts mounts it once and tells it the den, who lives there and
 * where the camera is.
 */
import type { DenId } from "../../../../../packages/shared/src/lobby-dens";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { t } from "../../i18n";
import { reducedMotion } from "../../reduced-motion";
import { cameraTransform, type DenCamera } from "../../lobby-dens/camera";
import { scaleWith } from "../../lobby-dens/index";
import { answer, idOf, liveliness } from "./acts";
import { sheetReady } from "./pictures";
import { placeMarkup } from "./place";
import { murmurs, type KeeperVoice } from "./sounds";
import { speechBubble } from "./speech";
import { stirring } from "./stirs";
import { placeOf, stageShape } from "./spots";
import type { StageShape } from "./spots/types";

const FIGHTER_TAPS = ".lobby-fighter-tap, .lobby-member-tap";
/** Whether a point is in the middle half of a box. */
const inMiddle = (r: DOMRect, x: number, y: number) =>
  Math.abs(x - (r.left + r.right) / 2) < r.width / 4 &&
  Math.abs(y - (r.top + r.bottom) / 2) < r.height / 4;

/** How long a line stays. */
const LINE_MS = 2600;

export interface KeepersShown {
  den: DenId;
  keepers: readonly RaidBossId[];
  /** How many stand on the stage: some Keepers live elsewhere beside more. */
  fighters: number;
  /** Low graphics: nothing moves (nor with Reduce motion, read live). */
  still: boolean;
}
export interface KeepersLayer {
  show(shown: KeepersShown): void;
  /** Where the camera is, on a stage this big (px; unmeasured: hidden). */
  aim(camera: DenCamera, stage?: { w: number; h: number }): void;
  /** Someone else on the stage talks now: one bubble at a time. */
  hush(): void;
  dispose(): void;
}

export function mountKeepers(
  box: HTMLElement,
  voice: KeeperVoice,
  /** A Keeper is about to talk: whoever else does stops. */
  talks: () => void,
): KeepersLayer {
  const stage = box.parentElement!;
  box.innerHTML = `<div class="dk-plane"><div class="dk-k"></div></div>`;
  // Over the party, which the Keepers themselves stand behind.
  const line = document.createElement("output");
  line.className = "dk-line";
  line.hidden = true;
  stage.append(line);
  const plane = box.querySelector<HTMLElement>(".dk-plane")!,
    room = box.querySelector<HTMLElement>(".dk-k")!;
  scaleWith(box);
  /** What was asked for last, and the key of what is drawn (or on its way). */
  let asked: KeepersShown | undefined,
    drawn = "";
  /** The stage's shape, once it has been measured. */
  let shape: StageShape | undefined;
  let low = false;
  const still = () => low || reducedMotion();
  const speech = speechBubble(box, line);
  const unseen = () =>
    document.hidden || !!box.closest(".is-away, .is-covered");
  const present = () => Array.from(room.querySelectorAll<HTMLElement>(".dk"));
  const stops = [
    liveliness(present, () => still() || unseen()),
    stirring(present, () => still() || unseen()),
    murmurs(() => (unseen() ? [] : present().map(idOf)), voice),
  ];

  const tapped = (keeper: HTMLElement) => {
    const id = idOf(keeper);
    answer(keeper, still(), LINE_MS);
    voice(id);
    talks();
    speech.say(keeper, t(`keepers.say.${id}`), LINE_MS);
  };
  room.addEventListener("click", (event) => {
    const keeper = (event.target as Element).closest<HTMLElement>(".dk");
    if (keeper) tapped(keeper);
  });
  // A fighter's tap box is looser than its drawing and lies over the room:
  // a tap on the middle of a Keeper in sight there is the Keeper's.
  const throughFighter = (event: MouseEvent) => {
    if (!(event.target as Element).closest(FIGHTER_TAPS)) return;
    const keeper = present().find((el) =>
      inMiddle(el.getBoundingClientRect(), event.clientX, event.clientY),
    );
    if (!keeper) return;
    event.stopPropagation();
    event.preventDefault();
    tapped(keeper);
  };
  stage.addEventListener("click", throughFighter, true);

  /** Draw what was asked for, in the places this stage's shape shows. */
  const draw = () => {
    if (!asked || !shape) return;
    const { den, keepers, fighters } = asked,
      at = shape,
      key = `${den}:${at}:${fighters}:${keepers.join()}`;
    if (key === drawn) return;
    drawn = key;
    if (!keepers.length) {
      room.replaceChildren();
      speech.hush();
      return;
    }
    // Whole at once: shown when every sheet it needs is decoded.
    void Promise.all((["perches", ...keepers] as const).map(sheetReady)).then(
      () => {
        if (drawn !== key || !box.isConnected) return;
        speech.hush();
        box.dataset.den = den;
        room.innerHTML = keepers
          .map((id) => placeMarkup(id, placeOf(den, id, fighters, at)))
          .join("");
      },
      (error: unknown) => {
        // Offline: the den stands without them, and the next update asks.
        if (drawn === key) drawn = "";
        console.warn(error);
      },
    );
  };

  return {
    show(next) {
      asked = next;
      low = next.still;
      box.classList.toggle("is-still", low);
      draw();
    },
    aim(camera, stage) {
      plane.style.transform = cameraTransform(camera);
      if (!stage) return;
      shape = stageShape(stage.w, stage.h);
      draw();
    },
    hush: speech.hush,
    dispose() {
      for (const stop of stops) stop();
      stage.removeEventListener("click", throughFighter, true);
      speech.hush();
      line.remove();
    },
  };
}
