import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { afterLayout as AfterLayout } from "../../apps/client/src/after-layout";

/** The browser's observers, each called when a page is laid out. */
let watching: Set<() => void>;
const layout = () => {
  for (const run of [...watching]) run();
};
let afterLayout: typeof AfterLayout;

beforeEach(async () => {
  watching = new Set();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private readonly run: () => void) {}
      observe() {
        watching.add(this.run);
      }
      disconnect() {
        watching.delete(this.run);
      }
    },
  );
  vi.stubGlobal("document", { documentElement: {} });
  vi.resetModules();
  ({ afterLayout } = await import("../../apps/client/src/after-layout"));
});
afterEach(() => vi.unstubAllGlobals());

it("runs each read once, after the next layout", () => {
  const read = vi.fn(),
    other = vi.fn();
  afterLayout(read);
  afterLayout(other);
  expect(read).not.toHaveBeenCalled();
  layout();
  layout();
  expect(read).toHaveBeenCalledTimes(1);
  expect(other).toHaveBeenCalledTimes(1);
});
it("keeps a read asked for by a read for the layout after", () => {
  const again = vi.fn();
  afterLayout(() => afterLayout(again));
  layout();
  expect(again).not.toHaveBeenCalled();
  layout();
  expect(again).toHaveBeenCalledTimes(1);
});
it("runs at once where there is no ResizeObserver", () => {
  vi.stubGlobal("ResizeObserver", undefined);
  const read = vi.fn();
  afterLayout(read);
  expect(read).toHaveBeenCalledTimes(1);
});
