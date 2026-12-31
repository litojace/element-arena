import { expect, it } from "vitest";
import {
  DRIFT_SIZES,
  FLOWERS,
  type FlowerPlace,
  type Richness,
} from "../../apps/client/src/ultimate-fx/storm-pictures";

/** Far enough apart to be seen: a twentieth of the bigger. */
const differ = (a: number, b: number) => Math.abs(a - b) > Math.max(a, b) / 20;

it.each(Object.keys(DRIFT_SIZES) as Richness[])(
  "no drift of a %s blizzard has a twin next to it",
  (rich) => {
    const drifts = DRIFT_SIZES[rich];
    drifts.forEach((one, i) => {
      const next = drifts[(i + 1) % drifts.length];
      expect(
        differ(one.w, next.w) || differ(one.h, next.h),
        `drifts ${i} and ${i + 1}: ${JSON.stringify([one, next])}`,
      ).toBe(true);
    });
    expect(new Set(drifts.map(({ w, h }) => `${w} ${h}`)).size).toBe(
      drifts.length,
    );
  },
);

it.each(Object.keys(FLOWERS) as FlowerPlace[])(
  "every ice flower at the %s of a blizzard is another",
  (place) => {
    const flowers = FLOWERS[place];
    expect(new Set(flowers.map(({ seed }) => seed)).size).toBe(flowers.length);
    expect(new Set(flowers.map(({ size }) => size)).size).toBe(flowers.length);
  },
);
