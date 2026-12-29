// The results' title on its one line (results/screen/fit-words.ts).
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { fitLine } from "../../apps/client/src/results/screen/fit-words";

const LETTERS = 14,
  WRITTEN = 140;
/** A line of `LETTERS` letters, each `letter(size)` px wide, in a room. */
function line(room: number, letter: (size: number) => number) {
  const style = { fontSize: "" };
  const size = () => parseFloat(style.fontSize) || WRITTEN;
  return {
    style,
    clientWidth: room,
    get scrollWidth() {
      return Math.max(room, LETTERS * letter(size()));
    },
    size,
  };
}
const fit = (it: ReturnType<typeof line>) =>
  fitLine(it as unknown as HTMLElement);

beforeEach(() => {
  vi.stubGlobal("getComputedStyle", (it: ReturnType<typeof line>) => ({
    fontSize: `${it.size()}px`,
  }));
});
afterEach(() => vi.unstubAllGlobals());

it("keeps the stylesheet's size where the line fits", () => {
  const title = line(700, (size) => size * 0.3);
  fit(title);
  expect(title.style.fontSize).toBe("");
});

it("shrinks a line to its room", () => {
  const title = line(560, (size) => size * 0.3);
  fit(title);
  expect(title.style.fontSize).toBe("133px");
});

it("fits in a browser that rounds every letter's width up", () => {
  const letter = (size: number) => Math.ceil(size * 0.3);
  const title = line(540, letter);
  fit(title);
  expect(LETTERS * letter(title.size())).toBeLessThanOrEqual(540);
  // No smaller than it has to be.
  expect(LETTERS * letter(title.size() + 1)).toBeGreaterThan(540);
});

it("leaves a line alone that is not laid out yet", () => {
  const title = line(0, (size) => size * 0.3);
  fit(title);
  expect(title.style.fontSize).toBe("");
});
