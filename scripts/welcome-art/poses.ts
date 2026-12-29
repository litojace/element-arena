/**
 * What the pictures' poses share: where a champion stands, a laugh, and the
 * limbs no view of the game's shows bent this far.
 */
import { mixHex } from "../../apps/client/src/champion-markings";
import {
  alongSpine,
  dot,
  line,
  path,
  ribbon,
} from "../../apps/client/src/champion-redesign/kit";
import {
  rounded,
  type Spine,
} from "../../apps/client/src/champion-redesign/plush/materials";
import { champion, group, type Point } from "./rig";

/** Where a head turns on its body, in the art. */
export const NECK: Point = [100, 122];

/** The art's feet (100, 176) put at a place, scaled and turned about them. */
export const standing = (
  x: number,
  y: number,
  scale: number,
  tilt: number,
  ...art: string[]
) =>
  group(
    `translate(${x} ${y}) rotate(${tilt}) scale(${scale}) translate(-100 -176)`,
    ...art,
  );

/** An open, laughing mouth in a head's own space, its top edge at y. */
export const laugh = (x: number, y: number, size = 1) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-6.8 0Q0 1.8 6.8 0Q6.4 10.4 0 10.6Q-6.4 10.4 -6.8 0Z" fill="#4a1b1f" stroke-width="1.6"/><ellipse cy="7.6" rx="4" ry="2.5" fill="#ff7d9c" stroke="none"/></g>`;

/** An arm of the octopus, in its own colors (plush/shadopus.ts, tentacle). */
export function tentacle(spine: Spine, side: 1 | -1, suckers = 5) {
  const c = champion("shadopus", "down");
  const { light, mid, dark, glow } = c.palette;
  const ys = spine.map(([, y]) => y);
  return c.drawn((k) =>
    k.form(
      ribbon(spine),
      k.linear(
        "arm",
        [0, Math.min(...ys) - 6, 0, Math.max(...ys) + 8],
        [
          [0, mixHex(mid, light, 0.24)],
          [0.45, mid],
          [1, mixHex(mid, dark, 0.26)],
        ],
      ),
      rounded(spine, spine[0][2], dark, side) +
        alongSpine(spine, suckers, [0.34, 0.92])
          .map(({ x, y, half, dx, dy }) =>
            dot(
              x - dy * half * 0.46 * side,
              y + dx * half * 0.46 * side,
              half * 0.34,
              half * 0.34,
              mixHex(glow, "#ffffff", 0.62),
            ),
          )
          .join(""),
    ),
  );
}
/** The same arm on the other side of the body. */
export const mirror = (spine: Spine): Spine =>
  spine.map(([x, y, r]) => [200 - x, y, r]);

/** Terradon's front paw flat on the ground: its forearm comes from beside the chin. */
export function flatPaw(side: 1 | -1) {
  const c = champion("terradon", "down");
  const { light, mid, dark } = c.palette;
  return group(
    side > 0 ? "" : "translate(200 0) scale(-1 1)",
    c.drawn(
      (k) =>
        k.form(
          "M121 121Q136 111 151 117Q168 124 170 138Q171 150 158 151.5L128 152Q113 151 113 139Q113 128 121 121Z",
          k.linear(
            "paw",
            [0, 112, 0, 152],
            [
              [0, mixHex(light, mid, 0.15)],
              [0.4, mixHex(mid, light, 0.34)],
              [1, mixHex(mid, dark, 0.14)],
            ],
          ),
          line("M126 142.5v8M137 143v8.4M148 142.5v8", dark, 2, 0.6) +
            path(
              "M124 125Q136 116 149 121",
              "none",
              ' stroke="#fff" stroke-width="4" opacity=".35"',
            ),
        ) +
        // Three claws, short and round.
        [123, 135, 147.5]
          .map((x) =>
            path(
              `M${x - 4.6} 150Q${x} 145 ${x + 4.6} 150Q${x + 3.4} 157 ${x} 157Q${x - 3.4} 157 ${x - 4.6} 150Z`,
              "#fff4dc",
              ' stroke-width="1.8"',
            ),
          )
          .join(""),
    ),
  );
}
