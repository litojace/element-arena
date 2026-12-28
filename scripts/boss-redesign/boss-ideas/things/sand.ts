// Wet sand: warm, with grains that catch the light.
import { noise, plain, over, smooth, type Rgb } from "../materials";
import { vec } from "../../../../apps/client/src/boss-redesign/kit/view";
import type { Lit } from "../scene";

export const SAND_INK: Rgb = [104, 58, 28];
const dry = plain({
  ramp: ["#8a5426", "#c98c44", "#f0c272", "#ffe3a4", "#fff6d8"],
  grain: 0.07,
  fine: 0.5,
  rim: 0.15,
});
export const sand = (h: Lit, lift = 0): Rgb => {
  const speck = noise(vec(h.p.x * 0.9, h.p.y * 0.9, h.p.z * 0.9), 6);
  return over(
    dry(h, lift - 0.14 * smooth(0.74, 0.8, 1 - speck)),
    [255, 255, 240],
    0.5 * smooth(0.78, 0.84, speck),
  );
};
