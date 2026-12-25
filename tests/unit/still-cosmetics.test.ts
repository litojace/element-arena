import { afterEach, expect, it, vi } from "vitest";
import { hasStillCosmetics } from "../../apps/client/src/art/still-cosmetics-paint";

/**
 * art/still-cosmetics.ts: at Low a still fighter wears its Aura and its
 * skin's effects as two pictures in its own box. That they are painted,
 * whole and on every stage: tests/visual/still-cosmetics.spec.ts.
 */
const SVG =
  '<svg viewBox="-20 -36 240 250" overflow="visible"><g><svg><path d="M0 0"/></svg></g></svg>';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});
async function inBrowser() {
  vi.useFakeTimers();
  vi.stubGlobal("document", { createElement: () => ({}) });
  return import("../../apps/client/src/art/still-cosmetics");
}

it("puts one picture behind the fighter and one in front, in its box", async () => {
  const { withStillCosmetics } = await inBrowser();
  const out = withStillCosmetics(SVG, {
    champion: "voltkit",
    aura: "borealis-aura",
  });
  const inside = '<g><svg><path d="M0 0"/></svg></g>';
  expect(out).toMatch(
    /^<svg viewBox="-20 -36 240 250" overflow="visible"><image class="still-fx" data-still-fx="s\d+-behind"/,
  );
  expect(out.indexOf("-behind")).toBeLessThan(out.indexOf(inside));
  expect(out.indexOf(inside)).toBeLessThan(out.indexOf("-front"));
  expect(out.endsWith("/></svg>")).toBe(true);
  // The same part of the art on every stage, whichever floor it has.
  expect(out).toContain('x="-28" y="-48" width="256" height="266"');
  // Not painted yet: no picture, so it is see-through until it fades in.
  expect(out).not.toContain("href");
  vi.useRealTimers();
});

it("makes one pair of pictures for one look, however many stages show it", async () => {
  const { withStillCosmetics } = await inBrowser();
  const tag = (aura: string) =>
    withStillCosmetics(SVG, { champion: "voltkit", aura }).match(
      /data-still-fx="(s\d+)-/,
    )?.[1];
  expect(tag("borealis-aura")).toBe(tag("borealis-aura"));
  expect(tag("solar-aura")).not.toBe(tag("borealis-aura"));
  vi.useRealTimers();
});

it("leaves a fighter who wears none, or a page that can't paint, as it is", async () => {
  const { withStillCosmetics } = await inBrowser();
  expect(withStillCosmetics(SVG, { champion: "voltkit" })).toBe(SVG);
  vi.stubGlobal("document", undefined);
  expect(
    withStillCosmetics(SVG, { champion: "voltkit", aura: "borealis-aura" }),
  ).toBe(SVG);
  vi.useRealTimers();
});

it("holds the loading curtain for what a stage shows, not for what it may play", async () => {
  const { stillScene, stillCosmeticsReady, withStillCosmetics } =
    await inBrowser();
  vi.useRealTimers();
  const createElement = vi.fn(() => ({ getContext: () => null }));
  vi.stubGlobal("document", { createElement, querySelector: () => ({}) });
  vi.spyOn(console, "error").mockImplementation(() => {});
  const box = "-20 -40 240 250";
  const scene = stillScene(
    { slot: "entrance", id: "borealis-entrance" },
    "voltkit",
    box,
  )!;
  expect(scene.behind).toContain(`<svg viewBox="${box}" overflow="visible"`);
  expect(scene.front).toContain("-front");
  await stillCosmeticsReady();
  expect(createElement).not.toHaveBeenCalled();
  withStillCosmetics(SVG, { champion: "voltkit", aura: "borealis-aura" });
  await stillCosmeticsReady();
  expect(createElement).toHaveBeenCalled();
});

it("draws a skin's effects only on the champion it belongs to", () => {
  const skin = { skin: "voltkit-goldmend", stage: 3 };
  expect(hasStillCosmetics({ champion: "voltkit", skin })).toBe(true);
  expect(hasStillCosmetics({ champion: "tidefin", skin })).toBe(false);
});
