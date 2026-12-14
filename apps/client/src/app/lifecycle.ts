/*
 * The app's lifecycle events in one place (docs/code-health-plan.md, step
 * C11): the page hidden or shown, left or come back to (pagehide and
 * pageshow, the back-forward cache), the window losing or getting focus,
 * and the network going or coming back. Code that reacts to them asks here
 * instead of adding its own listener on `document` or `window`, so what
 * the game does on each can be found in one search.
 *
 * Each hook adds its listener at the moment it is called, exactly as the
 * `addEventListener` it replaces did: handlers run in the order they were
 * added, mixed with any listener not moved here yet, as before. Each
 * returns a function that removes it again.
 */

type Options = AddEventListenerOptions | undefined;
type Off = () => void;

function on<E extends Event>(
  target: Document | Window,
  type: string,
  handler: (event: E) => void,
  options?: Options,
): Off {
  const listener = handler as EventListener;
  target.addEventListener(type, listener, options);
  return () => target.removeEventListener(type, listener, options);
}

/** The page was hidden or shown (`document.hidden` says which). */
export const onVisibilityChange = (
  handler: (event: Event) => void,
  options?: Options,
) => on(document, "visibilitychange", handler, options);
/** The page is being left: closed, navigated away, or put in the back-forward cache. */
export const onPageHide = (
  handler: (event: PageTransitionEvent) => void,
  options?: Options,
) => on(window, "pagehide", handler, options);
/** The page is shown: loaded, or back from the back-forward cache (`event.persisted`). */
export const onPageShow = (
  handler: (event: PageTransitionEvent) => void,
  options?: Options,
) => on(window, "pageshow", handler, options);
/** The window lost focus (another app, a system sheet, a tab switch). */
export const onWindowBlur = (
  handler: (event: FocusEvent) => void,
  options?: Options,
) => on(window, "blur", handler, options);
/** The window got focus back. */
export const onWindowFocus = (
  handler: (event: FocusEvent) => void,
  options?: Options,
) => on(window, "focus", handler, options);
/** The browser says the network is back. */
export const onOnline = (handler: (event: Event) => void, options?: Options) =>
  on(window, "online", handler, options);
/** The browser says the network is gone. */
export const onOffline = (handler: (event: Event) => void, options?: Options) =>
  on(window, "offline", handler, options);
