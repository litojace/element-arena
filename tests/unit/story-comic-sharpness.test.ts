// How many pixels a comic's cast and a film's are drawn from
// (story/comic/sharpness.ts). The premiere's turtle, 43 % of the picture tall,
// was painted from 3.2 px a unit and shown at 9.5: blurred (owner, 1 Jan 2027).
import { describe, expect, it } from "vitest";
import {
  partShare,
  type PoseOrder,
} from "../../apps/client/src/story/comic/comic-actors";
import { paintedSizes } from "../../apps/client/src/story/comic/painted-size";
import {
  COMIC_SHARPNESS,
  FILM_SHARPNESS,
  comicZoom,
  liveDensity,
} from "../../apps/client/src/story/comic/sharpness";

const PHONE = { dpr: 3, width: 852, height: 393 };
const zoomOn = (sharpness: typeof FILM_SHARPNESS) =>
  comicZoom(sharpness, PHONE.dpr, PHONE.width, PHONE.height);

describe("a film on a 3x phone", () => {
  it("paints a near villager from every pixel it fills", () => {
    const tall = 0.43 * 1.03,
      // (A turtle is 55 units tall.)
      fills = (PHONE.dpr * PHONE.height * tall) / 55;
    const order = { who: "ladle", tall } as PoseOrder;
    expect(
      paintedSizes([order], zoomOn(FILM_SHARPNESS)).get("ladle"),
    ).toBeGreaterThanOrEqual(fills);
    expect(FILM_SHARPNESS.guests).toBe(true);
  });

  it("plays at the screen's own pixels, the camera as near as it comes", () => {
    for (const near of [1, 1.03, 1.08])
      expect(
        liveDensity(FILM_SHARPNESS, PHONE.width, PHONE.height, near, PHONE.dpr),
      ).toBeGreaterThanOrEqual(PHONE.dpr * near * 0.99);
  });

  // (From 1.7 times what they fill, two figures seen close were 12 million
  // pixels to read a frame: 74 ms of script with the CPU slowed 4 times.)
  it("reads its parts from little more than they fill", () => {
    const fills = 9,
      read = partShare(fills, 12, FILM_SHARPNESS.room) * 12;
    expect(read / fills).toBeGreaterThanOrEqual(1.1);
    expect(read / fills).toBeLessThanOrEqual(1.25);
  });

  it("never fills more than its most pixels, on a desktop either", () => {
    const d = liveDensity(FILM_SHARPNESS, 2560, 1440, 1.2, 2);
    expect(d * d * 2560 * 1440).toBeLessThanOrEqual(FILM_SHARPNESS.pixels + 1);
  });
});

it("leaves a reader's comic as it was", () => {
  expect(zoomOn(COMIC_SHARPNESS)).toBe(6);
  expect(liveDensity(COMIC_SHARPNESS, 800, 375, 1, 3)).toBe(2);
});
