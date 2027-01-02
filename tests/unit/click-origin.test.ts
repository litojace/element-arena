import { describe, expect, it } from "vitest";
import { byPointer } from "../../apps/client/src/input/click-origin";

const click = (detail: number, pointerType?: string) =>
  ({ detail, pointerType }) as unknown as MouseEvent;

describe("who made a click", () => {
  it("knows a finger's and a mouse's, counted or not", () => {
    expect(byPointer(click(1, "touch"))).toBe(true);
    expect(byPointer(click(0, "touch"))).toBe(true);
    expect(byPointer(click(2, "mouse"))).toBe(true);
  });
  it("knows one from a browser whose clicks don't name the pointer", () => {
    expect(byPointer(click(1))).toBe(true);
  });
  it("knows a key's, a controller's and a screen reader's", () => {
    expect(byPointer(click(0, ""))).toBe(false);
    expect(byPointer(click(0))).toBe(false);
  });
});
