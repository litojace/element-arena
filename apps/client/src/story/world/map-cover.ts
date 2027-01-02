/**
 * The clouds a tap on the story opens on while its screens are still on
 * their way (a first visit on a slow line): the map's own sky, clouds and
 * words (themes/poster/story-flight.css), a turning mark, and a way out. The map
 * takes its place without a cut, since it opens in the same clouds
 * (world-flight.ts). In the game's first bundle, so it waits for nothing.
 */
import { pictureReady } from "../../art/picture-ready";
import { t } from "../../i18n";
import { menuIcon } from "../../menu-icons";
import { esc } from "../../ui/components";
import flight0 from "./painted/flight-0.webp";
import flight1 from "./painted/flight-1.webp";
import flight2 from "./painted/flight-2.webp";
import { watchLine } from "./quiet-line";
import type { WorldLeave } from "./world-map-view";

/** Nothing has come down the line for so long: it is called off (ms). */
export const QUIET_MS = 30_000;

/** Round the words, two to a side. */
const BANKS = [flight0, flight1, flight2, flight0];

export interface MapCover {
  /** Resolves if they leave; rejects once the line has gone quiet. */
  left: Promise<undefined>;
  lift(): void;
}

export function coverTheMap(leave: WorldLeave): MapCover {
  const label = t(leave === "play" ? "raid.screen.toPlay" : "lobby.ui.back");
  const layer = document.createElement("section");
  layer.className = "raid-screen wm-screen wm-cover";
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.setAttribute("aria-label", t("storymap.title"));
  layer.innerHTML = `<div class="wm-clouds"><i class="wm-haze"></i><div class="wm-banks">${BANKS.map((src) => `<img src="${src}" alt="" fetchpriority="high">`).join("")}</div><p class="wm-coming is-shown" role="status"><span class="gate-spinner" aria-hidden="true"></span>${esc(t("storymap.coming"))}</p></div><div class="wm-page"><header class="rs-head wm-head"><div class="rs-lead"><button type="button" class="rs-back is-leave" aria-label="${esc(label)}" title="${esc(label)}">${menuIcon("back")}</button></div></header></div>`;
  const back = document.activeElement as HTMLElement | null;
  document.body.append(layer);
  const banks = layer.querySelector(".wm-banks")!;
  // (They fade in once they are here; without them the sky is enough.)
  void Promise.all(Array.from(banks.querySelectorAll("img"), pictureReady))
    .then(() => banks.classList.add("is-in"))
    .catch(() => undefined);
  const button = layer.querySelector("button")!;
  button.focus({ preventScroll: true });
  const line = watchLine(QUIET_MS);
  let onKey: (event: KeyboardEvent) => void = () => {};
  const left = new Promise<undefined>((leaves, fails) => {
    button.addEventListener("click", () => leaves(undefined));
    onKey = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      leaves(undefined);
    };
    document.addEventListener("keydown", onKey, true);
    void line.quiet.then(() =>
      fails(new Error(`map-cover: nothing came for ${QUIET_MS} ms`)),
    );
  });
  return {
    left,
    lift() {
      line.stop();
      document.removeEventListener("keydown", onKey, true);
      layer.remove();
      if (document.activeElement === document.body)
        back?.focus?.({ preventScroll: true });
    },
  };
}
