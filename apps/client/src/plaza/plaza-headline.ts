/**
 * The Plaza's big headline ("ORB SHOWER!"), a moment high on the screen.
 * A catch's card stands in the same place, so the two take turns: a
 * headline that comes while a fish is landing waits for its card to go, and
 * one already up steps aside and comes back after.
 */
interface Headline {
  name: string;
  sub: string;
  color: string;
}
/** How long it stays (ms). */
export const HEADLINE_STAYS = 2800;

export function createHeadline(
  /** Where it stands (plaza-markup.ts, #pz-banner). */
  box: HTMLElement,
  /** Runs it at once, or once a catch's card has gone. */
  whenFree: (run: () => void) => void,
) {
  let timer: ReturnType<typeof setTimeout> | undefined,
    /** The one up now. */
    up: Headline | null = null;
  function put(h: Headline) {
    up = h;
    box.style.setProperty("--zc", h.color);
    const orb = `<span class="pz-banner-orb" aria-hidden="true"></span>`;
    box.innerHTML = `<span class="pz-banner-row">${orb}<b>${h.name}</b>${orb}</span><i></i><span class="pz-banner-sub">${h.sub}</span>`;
    box.classList.add("on");
    clearTimeout(timer);
    timer = setTimeout(down, HEADLINE_STAYS);
  }
  function down() {
    clearTimeout(timer);
    up = null;
    box.classList.remove("on");
  }
  return {
    show(h: Headline) {
      whenFree(() => put(h));
    },
    /** A fish is on its way in: its card needs the place. */
    stepAside() {
      const h = up;
      if (!h) return;
      down();
      whenFree(() => put(h));
    },
  };
}
