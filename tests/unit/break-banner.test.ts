import { afterEach, describe, expect, it, vi } from "vitest";
import { breakWords } from "../../apps/client/src/battle/break-banner";

/** A page whose break banner is laid out once `layOut` is called. */
function page() {
  let laidOut = false;
  const rect = (left: number, right: number, top: number, bottom: number) => ({
    left,
    right,
    top,
    bottom,
    width: right - left,
    height: bottom - top,
  });
  const card = {
    children: [{ getBoundingClientRect: () => rect(100, 500, 150, 170) }],
  };
  vi.stubGlobal("document", {
    querySelector: () => (laidOut ? card : null),
    getElementById: () => ({
      parentElement: { getBoundingClientRect: () => rect(0, 844, 0, 390) },
    }),
  });
  return { layOut: () => (laidOut = true) };
}

afterEach(() => {
  vi.unstubAllGlobals();
  breakWords(0, false);
});

describe("the round break's words", () => {
  it("are found the frame they are laid out, not a quarter second later", () => {
    const doc = page();
    // The break starts a frame before its banner is in the page.
    expect(breakWords(1000, true)).toBeUndefined();
    doc.layOut();
    // The next frame: found (it used to wait 250 ms, the plate and the
    // camera unaware of the words meanwhile).
    expect(breakWords(1016, true)).toEqual({
      left: 100,
      top: 150,
      right: 500,
      bottom: 170,
    });
  });

  it("once found, are read again at most every quarter second", () => {
    const doc = page();
    doc.layOut();
    const first = breakWords(0, true);
    expect(first).toBeDefined();
    // Same box object between reads: nothing measured.
    expect(breakWords(100, true)).toBe(first);
    expect(breakWords(249, true)).toBe(first);
    expect(breakWords(250, true)).not.toBe(first);
  });

  it("are forgotten when the break ends", () => {
    const doc = page();
    doc.layOut();
    expect(breakWords(0, true)).toBeDefined();
    expect(breakWords(10, false)).toBeUndefined();
  });
});
