/**
 * The cover between the Lobby and the Plaza (owner, 7 Dec: "chêm vô màn
 * loading đơn giản vào đó đi, đợi xíu cũng được miễn plaza được tải hoàn
 * chỉnh"). Switching scenes used to show a dark gap: the Plaza paints its
 * whole ground in one go the first time it opens (seconds on a slow phone,
 * the screen frozen meanwhile), then faded in over the dark page, your own
 * fighter popping in a moment later; and the Lobby, built anew on the way
 * back, faded in over the dark page too.
 *
 * Now a Poster cover goes up at once, is painted before the heavy work
 * starts (the caller waits for `afterPaint`), and comes down only when the
 * scene is whole on screen: for the Plaza a frame drawn with its ground and
 * your fighter (PlazaScreen.whenWhole), for the Lobby once it is built and
 * its fade has played. Cream paper and ink words, the scene's own mark
 * bouncing (still under Reduce motion: themes/poster/hub-cover.css).
 */
import { t } from "./i18n";
import { menuIcon } from "./menu-icons";
import { uiMotion } from "./ui/motion";

export type CoverTo = "plaza" | "lobby";

/** However long a scene takes, the cover never stays longer than this (its
 *  mark hops 14 times, 12.6 s: hub-cover.css, never endless). */
export const HUB_COVER_MAX_MS = 12_000;
/** The cover's own fade out (hub-cover.css). */
const LEAVE_MS = 220;

let cover: HTMLElement | null = null;
/** Bumped on every show, so an old wait never takes down a newer cover. */
let shown = 0;
let safety: ReturnType<typeof setTimeout> | undefined;

/** Two frames: the cover (or the scene under it) has been painted. */
export const afterPaint = () =>
  new Promise<void>((done) =>
    requestAnimationFrame(() => requestAnimationFrame(() => done())),
  );

/** Put the cover up (at once, no fade in) for the scene you are going to. */
export function showHubCover(to: CoverTo) {
  shown++;
  if (!cover) {
    cover = document.createElement("div");
    cover.id = "hub-cover";
    cover.className = "hub-cover";
    cover.setAttribute("role", "status");
    document.body.append(cover);
  }
  cover.dataset.to = to;
  cover.setAttribute("aria-label", t("hub.cover.aria"));
  cover.innerHTML = `<span class="hub-cover-mark" aria-hidden="true">${menuIcon(to === "plaza" ? "sparkle" : "sofa")}</span><p class="hub-cover-words">${t(to === "plaza" ? "hub.cover.plaza" : "hub.cover.lobby")}</p>`;
  cover.classList.remove("is-leaving");
  cover.hidden = false;
  clearTimeout(safety);
  safety = setTimeout(() => takeDown(shown), HUB_COVER_MAX_MS);
}

/** Whether the cover is up (and not already on its way out). */
export function hubCoverUp() {
  return !!cover && !cover.hidden && !cover.classList.contains("is-leaving");
}

/** Whether any of the cover still shows (up, or fading out). */
export function hubCoverShowing() {
  return !!cover && !cover.hidden;
}

/**
 * Take the cover down once the scene under it has been painted, and after
 * `scene`'s own fade (if it has one running) has played.
 */
export function hubCoverDone(scene?: Element | null) {
  const mine = shown;
  void (async () => {
    await afterPaint();
    if (scene)
      await Promise.all(
        scene.getAnimations().map((a) =>
          a.finished.then(
            () => undefined,
            () => undefined,
          ),
        ),
      );
    takeDown(mine);
  })();
}

/** Down now (the scene failed to load, or you left the hub). */
export function hubCoverAbort() {
  takeDown(shown, false);
}

function takeDown(which: number, fade = true) {
  if (which !== shown || !cover || cover.hidden) return;
  clearTimeout(safety);
  if (!fade || !uiMotion()) {
    cover.hidden = true;
    return;
  }
  const el = cover;
  el.classList.add("is-leaving");
  setTimeout(() => {
    if (which === shown) el.hidden = true;
  }, LEAVE_MS);
}
