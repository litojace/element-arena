import { expect, test } from "vitest";
import { girthOf, shadowAside } from "../../apps/client/src/story/comic/cast";

// Auntie Ladle is a tortoise, as Mayor Plod is: a champion's shadow under her
// reached one pair of feet and left the other on bare ground (23 Dec 2026).
test("Auntie Ladle's shadow reaches all four feet, as Mayor Plod's does", () => {
  expect(girthOf("ladle")).toBe(girthOf("plod"));
  expect(girthOf("ladle")).toBeGreaterThan(2);
  for (const facing of ["left", "right"] as const)
    expect(shadowAside("ladle", facing)).toBe(shadowAside("plod", facing));
});
