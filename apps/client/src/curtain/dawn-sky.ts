/**
 * The dawn sky behind the first loading screen (owner, 1 Jan 2027; before it
 * the yellow cover): the one the front door's airship flies through
 * (welcome-deck/). index.html draws it from the page's first frame, and its
 * markup and styles are there alone: the curtain wears a copy. Every copy, and
 * the airship's own sky, goes by one clock, so wherever one takes over from
 * another the clouds are where they were (docs/loading-screens.md).
 */
// (Puts the player's Reduce motion on the page, which stills this sky.)
import "../reduced-motion";
import { pictureReady } from "../art/picture-ready";
import { syncUiEffects } from "../ui/ui-effects";

/** index.html's own (none on a page without the boot screen). */
let bootSky: HTMLElement | undefined;
/** When its pictures began to fade in, on the page's clock. */
let shownAt: number | undefined;

/**
 * As the page starts (boot.ts): fade index.html's pictures in over its colors
 * once all three are there. A missing one leaves the colors alone. (They are
 * lazy there: fetched once the page has its first layout, they never hold up
 * the styles its first paint waits for, nor load under a painting.)
 */
export function openDawnSky() {
  const sky = document.querySelector<HTMLElement>("#app-boot .dawn-sky");
  if (!sky || bootSky) return;
  // (At Low graphics the airship's sky is still, and so is this one.)
  syncUiEffects();
  bootSky = sky.cloneNode(true) as HTMLElement;
  void show(sky);
}

/** Put a copy of the sky behind `panel`, which is on the page already. */
export function raiseDawnSky(panel: HTMLElement) {
  if (!bootSky) return;
  const sky = bootSky.cloneNode(true) as HTMLElement;
  // Drawn with the panel's first frame, not a moment after it.
  sky.querySelectorAll("img").forEach((image) => {
    image.decoding = "sync";
    image.loading = "eager";
  });
  panel.prepend(sky);
  void show(sky);
  coverShipSky(panel.classList.contains("is-entering") ? ENTERING_MS : 0);
}

/** The curtain's own fade-in, a little over (server-connection.css). */
const ENTERING_MS = 250;
let covering: ReturnType<typeof setTimeout> | undefined;

/** The airship's sky is not drawn while a curtain wears the same one over it
 *  (server-connection.css): a small phone would hold every picture twice. */
function coverShipSky(afterMs: number) {
  const cover = () =>
    document.documentElement.toggleAttribute("data-sky-covered", true);
  clearTimeout(covering);
  if (afterMs) covering = setTimeout(cover, afterMs);
  else cover();
}

/** The curtain starts to fade: the airship's sky shows through it. */
export function uncoverShipSky() {
  clearTimeout(covering);
  document.documentElement.removeAttribute("data-sky-covered");
}

async function show(sky: HTMLElement) {
  // Already in: no wait, so that the copy is never seen without them.
  if (shownAt === undefined) {
    try {
      await Promise.all(Array.from(sky.querySelectorAll("img"), pictureReady));
    } catch {
      console.warn("dawn-sky: a picture did not load; its colors stay alone");
      return;
    }
    shownAt ??= now();
  }
  sky.classList.add("is-in");
  keepSkyTime(sky);
}

const now = () => Number(document.timeline.currentTime ?? 0);

/** What drifts: this sky's layers and the airship's (welcome-deck.css). */
const DRIFTING = ".dawn-air > *, .deck-sky, .deck-sea, .deck-clouds";

/** Every sky in `root` shows the moment the page's clock says: a sky just put
 *  on the page would begin its drift again. */
export function keepSkyTime(root: HTMLElement) {
  root.querySelectorAll(DRIFTING).forEach((layer) => startAt(layer, 0));
  const air = root.querySelector(".dawn-air");
  if (air && shownAt !== undefined) startAt(air, shownAt);
}

function startAt(layer: Element, time: number) {
  for (const animation of layer.getAnimations())
    // (Not a transition: the airship's fade-in has a start of its own.)
    if (animation instanceof CSSAnimation) animation.startTime = time;
}
