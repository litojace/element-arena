import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  onHidden,
  onOffline,
  onOnline,
  onPageHide,
  onPageShow,
  onShown,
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

it("onHidden and onShown run on the visibilitychange that matches document.hidden", () => {
  const page = Object.assign(doc, { hidden: false });
  const seen: string[] = [];
  const offHidden = onHidden(() => seen.push("hidden"));
  onShown(() => seen.push("shown"));
  page.hidden = true;
  doc.dispatchEvent(new Event("visibilitychange"));
  page.hidden = false;
  doc.dispatchEvent(new Event("visibilitychange"));
  expect(seen).toEqual(["hidden", "shown"]);
  offHidden();
  page.hidden = true;
  doc.dispatchEvent(new Event("visibilitychange"));
  expect(seen).toEqual(["hidden", "shown"]);
});

it("onHidden and onShown keep their place among the other visibilitychange listeners", () => {
  const page = Object.assign(doc, { hidden: true });
  const order: string[] = [];
  onVisibilityChange(() => order.push("hook 1"));
  onHidden(() => order.push("hidden"));
  doc.addEventListener("visibilitychange", () => order.push("plain"));
  onShown(() => order.push("shown"));
  onVisibilityChange(() => order.push("hook 2"));
  doc.dispatchEvent(new Event("visibilitychange"));
  page.hidden = false;
  doc.dispatchEvent(new Event("visibilitychange"));
  expect(order).toEqual([
    ...["hook 1", "hidden", "plain", "hook 2"],
    ...["hook 1", "plain", "shown", "hook 2"],
  ]);
});

/** The client's TypeScript files, but this module itself. */
function clientFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return clientFiles(path);
    return /\.ts$/.test(entry.name) &&
      !path.endsWith(join("app", "lifecycle.ts"))
      ? [path]
      : [];
  });
}

it("every lifecycle listener on the page goes through app/lifecycle.ts", () => {
  const root = join(__dirname, "../../apps/client/src");
  // On window or document (or bare, which is window): the page's own events.
  // An element's blur or focus (a button, the Plaza's canvas) is not one.
  const page =
    /(?:\b(?:window|document|globalThis)\s*\.\s*|(?<![\w.]))addEventListener\(\s*["'](visibilitychange|pagehide|pageshow|freeze|resume|blur|focus|online|offline)["']/;
  const anyTarget =
    /addEventListener\(\s*["'](visibilitychange|pagehide|pageshow|freeze|resume|online|offline)["']/;
  const found = clientFiles(root).flatMap((file) =>
    readFileSync(file, "utf8")
      .split("\n")
      .flatMap((line, i) =>
        page.test(line) || anyTarget.test(line)
          ? [`${relative(root, file)}:${i + 1}: ${line.trim()}`]
          : [],
      ),
  );
  expect(found).toEqual([]);
});
