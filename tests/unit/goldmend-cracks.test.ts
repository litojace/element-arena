import { expect, it } from "vitest";
import {
  CRACK,
  kintsugiCracks,
} from "../../apps/client/src/skins/goldmend-cracks";
import { GLAZE } from "../../apps/client/src/skins/goldmend-look";

/**
 * The Goldmend's gold cracks (owner, 14 Dec: "làm đường nứt vàng đậm hơn"):
 * bold amber-gold lines with a dark edge, more mended at each stage, the
 * earlier ones kept where they were, glowing at Stage III.
 */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const at = (stage: number) =>
  kintsugiCracks(seeded(7), GLAZE.amber, "#fff2c4", stage);
const gold = (svg: string) =>
  [
    ...svg.matchAll(
      new RegExp(`stroke="${GLAZE.amber}" stroke-width="${CRACK.gold}"`, "g"),
    ),
  ].length;

it("mends more cracks at each stage and keeps the earlier ones", () => {
  expect([1, 2, 3].map((s) => gold(at(s)))).toEqual([5, 8, 11]);
  const firstD = (svg: string) => /d="([^"]+)"/.exec(svg)![1];
  expect(firstD(at(3))).toBe(firstD(at(1)));
});

it("draws each crack as a dark edge round a wide gold line round a light core", () => {
  const svg = at(2);
  const ink = svg.indexOf(
      `stroke="${GLAZE.crackEdge}" stroke-width="${CRACK.edge}"`,
    ),
    g = svg.indexOf(`stroke="${GLAZE.amber}" stroke-width="${CRACK.gold}"`),
    core = svg.indexOf(`stroke="#fff2c4" stroke-width="${CRACK.core}"`);
  // The edge shows past the gold on both sides.
  expect(CRACK.edge - CRACK.gold).toBeGreaterThanOrEqual(2);
  expect(ink).toBeGreaterThanOrEqual(0);
  expect(g).toBeGreaterThan(ink);
  expect(core).toBeGreaterThan(g);
});

it("lights the gold only at Stage III", () => {
  expect(at(2)).not.toContain('class="lume"');
  expect(at(3)).toContain('class="lume" data-lume="pulse"');
});
