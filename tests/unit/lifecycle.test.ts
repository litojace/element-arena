import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  onOffline,
  onOnline,
  onPageHide,
  onPageShow,
  onVisibilityChange,
  onWindowBlur,
  onWindowFocus,
} from "../../apps/client/src/app/lifecycle";

// app/lifecycle.ts (docs/code-health-plan.md, C11): each hook is the
// addEventListener it replaces, on the same target, added when it is
// called, so handlers keep the order they were added in.
let doc: EventTarget;
let win: EventTarget;
beforeEach(() => {
  doc = new EventTarget();
  win = new EventTarget();
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", win);
});
afterEach(() => vi.unstubAllGlobals());

const HOOKS = [
  [onVisibilityChange, "document", "visibilitychange"],
  [onPageHide, "window", "pagehide"],
  [onPageShow, "window", "pageshow"],
  [onWindowBlur, "window", "blur"],
  [onWindowFocus, "window", "focus"],
  [onOnline, "window", "online"],
  [onOffline, "window", "offline"],
] as const;

it.each(HOOKS)(
  "%o listens on %s for %s, and its remover stops it",
  (hook, target, type) => {
    const t = target === "document" ? doc : win;
    const other = target === "document" ? win : doc;
    const seen: string[] = [];
    const off = (hook as (h: (e: Event) => void) => () => void)((e) =>
      seen.push(e.type),
    );
    other.dispatchEvent(new Event(type));
    t.dispatchEvent(new Event(type));
    expect(seen).toEqual([type]);
    off();
    t.dispatchEvent(new Event(type));
    expect(seen).toEqual([type]);
  },
);

it("runs handlers in the order they were added, mixed with plain listeners", () => {
  const order: string[] = [];
  onVisibilityChange(() => order.push("hook 1"));
  doc.addEventListener("visibilitychange", () => order.push("plain"));
  onVisibilityChange(() => order.push("hook 2"));
  doc.dispatchEvent(new Event("visibilitychange"));
  expect(order).toEqual(["hook 1", "plain", "hook 2"]);
});

it("passes the options on (once, signal)", () => {
  const seen: string[] = [];
  onPageShow(() => seen.push("once"), { once: true });
  const stop = new AbortController();
  onPageShow(() => seen.push("signal"), { signal: stop.signal });
  win.dispatchEvent(new Event("pageshow"));
  stop.abort();
  win.dispatchEvent(new Event("pageshow"));
  expect(seen).toEqual(["once", "signal"]);
});
