/**
 * The pond's water, from the far bank to your feet: the far side mirrored
 * in it and broken by the ripples, its own blue-green, and near you the
 * sandy bottom with its pebbles and weed, seen through it. The mirrored
 * picture is the far side's own (sky and land as painted), so what the
 * water shows is always what stands above it.
 */
import { HY, VIEW } from "../scene-frame";
import {
  clamp01,
  fbm,
  mix,
  texture,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { POND } from "./palette";

const W = VIEW.w;
/** The water's depth on the picture, from the bank to the frame's foot. */
export const WATER_H = VIEW.h - HY;

/** `far`: the sky and land together, as wide as the view, HY tall. */
export function water(c: Ctx, far: HTMLCanvasElement) {
  const px = far
    .getContext("2d", { willReadFrequently: true })!
    .getImageData(0, 0, far.width, HY).data;
  const seen = (x: number, y: number): RGB => {
    const xi = Math.max(0, Math.min(W - 1, Math.round(x))),
      yi = Math.max(0, Math.min(HY - 1, Math.round(y))),
      k = (yi * W + xi) * 4;
    return [px[k], px[k + 1], px[k + 2]];
  };
  texture(c, 0, 0, W, WATER_H, 1, (x, y) => {
    const d = y / WATER_H,
      // How far off the water is here: ripples pack together with distance.
      away = 1 / (0.045 + d),
      px0 = (x - W / 2) * (0.4 + away * 0.09) * 0.02,
      // Rows of ripples: even near you, crowding toward the far bank.
      pz = away * 7 - d * 26;
    // The swell and the small ripples on it, wider than they are deep.
    const swell = fbm(px0 / 5, pz / 1.6, 61, 3) - 0.5,
      ripple = fbm(px0 / 0.9, pz / 0.34, 63, 3) - 0.5;
    const tilt = swell * 0.8 + ripple;
    // The mirrored far side: each ripple shows it a little higher or lower.
    const reach = 6 + d * 260;
    const my = HY - 2 - y * 1.04 - tilt * reach,
      mx = x + ripple * (3 + d * 40);
    let mirror: RGB = [0, 0, 0];
    for (let i = 0; i < 4; i++) {
      const s = seen(mx + (i % 2) * 2, my + (i - 1.5) * (1.6 + d * 16));
      mirror = [
        mirror[0] + s[0] / 4,
        mirror[1] + s[1] / 4,
        mirror[2] + s[2] / 4,
      ];
    }
    // The water's own colour.
    let own =
      d < 0.35
        ? mix(POND.waterFar, POND.waterDeep, clamp01(d / 0.3))
        : d < 0.7
          ? mix(POND.waterDeep, POND.waterMid, (d - 0.35) / 0.35)
          : mix(POND.waterMid, POND.waterNear, (d - 0.7) / 0.3);
    const drift = fbm(px0 / 7 + 3, pz / 3, 67, 3) - 0.5;
    own = mix(
      own,
      drift > 0 ? POND.waterNear : [14, 84, 122],
      Math.abs(drift) * 0.7,
    );
    // The bottom, where it is shallow: near you, most at the sides.
    const side = Math.abs(x - W / 2) / (W / 2),
      shallow = clamp01(
        (d - 0.72) * 2.2 + (side - 0.34) * clamp01(d * 2 - 0.7) * 0.9,
      );
    if (shallow > 0) {
      const bx = x + tilt * 14,
        by = y * 2.1 + tilt * 10;
      const pebble = valueNoise(bx / 13, by / 13, 71),
        weed = fbm(bx / 60, by / 90, 73, 3);
      let bed: RGB = mix(
        POND.sand,
        [150, 160, 130],
        clamp01((pebble - 0.45) * 2.4),
      );
      if (weed > 0.55)
        bed = mix(bed, POND.weed, clamp01((weed - 0.55) * 7) * 0.75);
      // Sun rings on the sand.
      const ring = Math.abs(fbm(bx / 38, by / 30, 79, 2) - 0.5);
      if (ring < 0.03) bed = mix(bed, [255, 255, 232], (0.03 - ring) * 17);
      own = mix(own, bed, shallow * 0.42);
    }
    // Looking far along the water you see the mirror; down into it, the pond.
    const mirrorK = clamp01(0.86 - d * 1.75 + swell * 0.35);
    let col = mix(own, mirror, mirrorK);
    // Each ripple's face: a lighter lip toward the light, a darker back.
    const face =
      ripple - (fbm((px0 - 0.12) / 0.9, (pz + 0.09) / 0.34, 63, 3) - 0.5);
    col = mix(
      col,
      face > 0 ? [236, 250, 252] : [8, 62, 96],
      Math.min(0.34, Math.abs(face) * (0.75 + d * 0.5)),
    );
    // The open water, where the fish fights, is deep: dark enough that its
    // shape, the line and a leap stand clear of it (plaza-fight-contrast).
    const open = clamp01(d / 0.14) * clamp01((0.95 - d) / 0.3);
    col = mix(col, [8, 66, 112], 0.36 * open);
    // The bank's own shade on the water at its foot.
    if (y < 16) col = mix(col, [22, 58, 60], (1 - y / 16) * 0.5);
    return col;
  });
}
