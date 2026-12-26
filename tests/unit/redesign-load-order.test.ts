import { beforeEach, expect, it, vi } from "vitest";
import { CHARACTERS } from "@arena/shared";

/**
 * The skins ask which design a champion is drawn in, and that loads the 2.0
 * drawings. A drawing that imports creature-design.ts in turn closes a loop
 * back to the skins, which then fail or not by which file is loaded first
 * (24 Dec 2026: costume-fit.spec.ts, which loads the racers first).
 */
beforeEach(() => vi.resetModules());

it.each([
  ["the racers", () => import("../../apps/client/src/skins/modern-racing")],
  [
    "the 2.0 cast",
    () => import("../../apps/client/src/champion-redesign/registry"),
  ],
  ["the champions", () => import("../../apps/client/src/creature-design")],
] as const)("%s can load first", async (_, load) => {
  await load();
  const { RACERS } = await import("../../apps/client/src/skins/modern-racing");
  expect(Object.keys(RACERS).sort()).toEqual(Object.keys(CHARACTERS).sort());
});
