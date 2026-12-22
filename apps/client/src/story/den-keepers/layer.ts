/**
 * The small Keepers in the Lobby's den (docs/den-keepers.md): a box over
 * the den and under the party, drawn at the den's scale and moved by its
 * camera, each Keeper a button that answers a tap wherever it is.
 * lobby-screen.ts mounts it once and tells it the den, who lives there and
 * where the camera is; lives.ts has them live.
 */
import type { DenId } from "../../../../../packages/shared/src/lobby-dens";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { t } from "../../i18n";
import { reducedMotion, reducedMotionQuery } from "../../reduced-motion";
import { cameraTransform, type DenCamera } from "../../lobby-dens/camera";
import { scaleWith } from "../../lobby-dens/index";
import { answer, idOf } from "./acts";
import { blinking } from "./blinks";
import { createLives } from "./lives";
import { sheetReady } from "./pictures";
import type { Sight } from "./sight";
import type { Pace } from "./minds/paces";
import { murmurs, type KeeperVoice } from "./sounds";
import { speechBubble } from "./speech";
import { measureSight, sameSight } from "./stage-boxes";
import { bodiesOf, twinOf, type Twin } from "./who";

const FIGHTER_TAPS = ".lobby-fighter-tap, .lobby-member-tap";
/** Whether a point is in the middle half of a box. */
const inMiddle = (r: DOMRect, x: number, y: number) =>
  Math.abs(x - (r.left + r.right) / 2) < r.width / 4 &&
  Math.abs(y - (r.top + r.bottom) / 2) < r.height / 4;

/** How long a line stays. */
const LINE_MS = 2600;
/** How often a twin has something to say when the other is tapped. */
const SAYS_TOO = 0.5;
/** The stage is measured once its camera and fighters stand still. */
const SETTLES_MS = 780;

export interface KeepersShown {
  den: DenId;
  keepers: readonly RaidBossId[];
  /** How many stand on the stage. */
  fighters: number;
  /** Low graphics: less at once (Reduce motion is read live). */
  low: boolean;
}
export interface KeepersLayer {
  show(shown: KeepersShown): void;
  /** Where the camera is. */
  aim(camera: DenCamera): void;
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
  /** The camera, and what the stage shows of the den with it, once measured. */
  let camera: DenCamera | undefined,
    sight: Sight | undefined,
    settling: ReturnType<typeof setTimeout> | undefined,
    aside: ReturnType<typeof setTimeout> | undefined;
  let low = false;
  const calm = () => reducedMotion(),
    pace = (): Pace => (calm() ? "calm" : low ? "light" : "lively");
  const speech = speechBubble(box, line);
  const unseen = () =>
    document.hidden || !!box.closest(".is-away, .is-covered");
  const lives = createLives(room, { pace, unseen });
  const present = () => Array.from(room.querySelectorAll<HTMLElement>(".dk"));
  const stops = [
    blinking(present, () => calm() || unseen()),
    murmurs(() => (unseen() ? [] : present().map(idOf)), voice),
  ];

  const tapped = (keeper: HTMLElement) => {
    const id = idOf(keeper);
    clearTimeout(aside);
    lives.tapped(id, LINE_MS);
    answer(keeper, calm(), LINE_MS);
    voice.says(id);
    talks();
    speech.say(keeper, t(`keepers.say.${id}`), LINE_MS);
    // Whoever has a twin is talked about, now and then.
    const twin = twinOf(id);
    if (twin && Math.random() < SAYS_TOO)
      aside = setTimeout(() => comments(twin), LINE_MS + 250);
  };
  /** The other twin has something to say about that. */
  const comments = (id: Twin) => {
    const keeper = present().find((k) => idOf(k) === id);
    if (!keeper || unseen()) return;
    lives.tapped(id, LINE_MS);
    answer(keeper, calm(), LINE_MS);
    speech.say(keeper, t(`keepers.aside.${id}`), LINE_MS);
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

  /** Draw who was asked for, once the stage they look for places on is known. */
  const draw = () => {
    if (!asked || !sight) return;
    const { den, keepers } = asked,
      // Calm, they don't walk to a new place: they are there.
      key = `${den}:${keepers.join()}:${pace()}${calm() ? `:${JSON.stringify(sight)}` : ""}`;
    if (key === drawn) return;
    drawn = key;
    speech.hush();
    if (!keepers.length) {
      delete box.dataset.den;
      return lives.clear();
    }
    // Whole at once: shown when every sheet it needs is decoded.
    const ids = keepers.flatMap(bodiesOf);
    voice.movesIn(ids);
    void Promise.all(ids.map(sheetReady)).then(
      () => {
        if (drawn !== key || !box.isConnected || !sight) return;
        box.dataset.den = den;
        lives.open({ den, ids, sight });
      },
      (error: unknown) => {
        // Offline: the den stands without them, and the next update asks.
        if (drawn === key) drawn = "";
        console.warn(error);
      },
    );
  };
  /** Look at the stage again, once it stands still. */
  const lookAgain = () => {
    clearTimeout(settling);
    settling = setTimeout(() => {
      if (!camera || !asked?.keepers.length || unseen()) return;
      const seen = measureSight(stage, camera);
      if (!seen) return;
      const before = sight;
      if (!before || !sameSight(before, seen)) {
        sight = seen;
        lives.sees(seen);
        const joined = seen.fighters[seen.fighters.length - 1];
        if (before && joined && seen.fighters.length > before.fighters.length)
          lives.noticed(joined.x);
      }
      draw();
    }, SETTLES_MS);
  };

  // Asked for less motion in the middle of things, each is at a resting place.
  reducedMotionQuery.addEventListener("change", draw);

  return {
    show(next) {
      asked = next;
      low = next.low;
      box.classList.toggle("is-light", low);
      draw();
      lookAgain();
    },
    aim(next) {
      camera = next;
      plane.style.transform = cameraTransform(next);
      lookAgain();
    },
    hush() {
      clearTimeout(aside);
      speech.hush();
    },
    dispose() {
      for (const stop of stops) stop();
      clearTimeout(settling);
      clearTimeout(aside);
      lives.dispose();
      reducedMotionQuery.removeEventListener("change", draw);
      stage.removeEventListener("click", throughFighter, true);
      speech.hush();
      line.remove();
    },
  };
}
