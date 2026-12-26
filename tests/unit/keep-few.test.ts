import { expect, it, vi } from "vitest";
import { keepFew } from "../../apps/client/src/ultimate-fx/keep-few";

it("makes each thing once, and lets the oldest go", () => {
  const make = vi.fn(() => ({})),
    few = keepFew<object>(2),
    first = few("a", make);
  expect(few("a", make)).toBe(first);
  few("b", make);
  expect(few("a", make)).toBe(first);
  expect(make).toHaveBeenCalledTimes(2);
  few("c", make);
  expect(few("a", make)).not.toBe(first);
});
