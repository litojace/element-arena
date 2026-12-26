import { flat, line, path, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { collarBand } from "../../collar-band";
import type { Drape } from "../../drape";
import { twistedCord } from "../../edging";
import { clothFill, type Fabric } from "../../fabric";
import { fold, stitches } from "../../folds";
import type { Kit, TailorView } from "../../types";
import { jeogori } from "../jeogori";
import { HEMP, INDIGO, INK, RUST, SHADE, WHITE } from "./cloth";

/**
 * A scholar's coat gone at the elbows and the hem: patched with what there was,
 * by someone who sewed for warmth, not for show, and tied with a straw rope.
 */
export const FOOT = 157;
type Patch = readonly [
  cloth: Fabric,
  at: Pt,
  wide: number,
  tall: number,
  turn: number,
];
const PATCHES: Record<RedesignView, readonly Patch[]> = {
  down: [
    [INDIGO, [0.52, 150], 13, 11, 6],
    [RUST, [-0.7, 128], 9, 10, -9],
  ],
  left: [
    [RUST, [0.42, 151], 13, 11, -5],
    [INDIGO, [-0.55, 152], 10, 9, 8],
  ],
  up: [
    [RUST, [-0.62, 151], 12, 10, 7],
    [INDIGO, [0.62, 126], 11, 11, -8],
  ],
};
const patches = (k: Kit, on: Drape, dir: RedesignView) =>
  PATCHES[dir]
    .map(([cloth, [u, v], wide, tall, turn], i) => {
      const { x, y } = on.spot(u, v),
        [w, h] = [wide / 2, tall / 2];
      const d = `M${-w} ${-h + 0.6}L${w - 0.6} ${-h}L${w} ${h - 0.8}L${-w + 0.8} ${h}Z`,
        sewn = `M${-w + 1.2} ${-h + 1.8}L${w - 1.7} ${-h + 1.3}L${w - 1.2} ${h - 2}L${-w + 1.9} ${h - 1.3}Z`;
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn})">${path(
        d,
        clothFill(k, `patch${i}`, cloth, [-w, -h, w, h]),
        ` stroke="${cloth.deep}" stroke-width="1.1"`,
      )}${stitches(sewn, WHITE.light, 1, 1.9)}</g>`;
    })
    .join("");
/** Threads out of the hem, where it has worn through. */
const frayed = (on: Drape) =>
  line(
    [-0.8, -0.62, -0.3, -0.05, 0.2, 0.48, 0.7, 0.88]
      .map((u, i) => {
        const { x, y } = on.spot(u, FOOT - 0.4);
        return `M${x.toFixed(1)} ${(y - 3).toFixed(1)}L${(x + (i % 2 ? 0.9 : -0.7)).toFixed(1)} ${(y + 0.6).toFixed(1)}`;
      })
      .join(""),
    HEMP.deep,
    0.9,
    0.7,
  );
const ROPE = ["#d2a755", "#fbe3a0", "#7d5520"] as const;
const rope = (on: Drape) =>
  line(on.level(142.6), HEMP.deep, 3, 0.5) +
  twistedCord(on.along(140.4, -0.98, 0.98), 3.4, [...ROPE], 22);
const FALLS: Record<RedesignView, readonly (readonly [number, number])[]> = {
  down: [
    [0.18, 5],
    [0.8, 5],
  ],
  left: [
    [0.14, 5],
    [0.76, 6],
  ],
  up: [
    [-0.34, -5],
    [0.3, 5],
  ],
};
/** The bundle's cloth, tied over one shoulder. */
const SLING: Record<RedesignView, readonly Pt[]> = {
  down: [
    [118, 108],
    [100, 124],
    [73, 137],
  ],
  left: [
    [98, 108],
    [110, 120],
    [128, 128],
  ],
  up: [
    [83, 108],
    [93, 116],
    [104, 126],
  ],
};
const coat = jeogori({
  cloth: HEMP,
  collar: HEMP,
  ties: HEMP,
  ink: INK,
  shade: SHADE,
  foot: FOOT,
  woven: patches,
  over: (k, on, { dir }) =>
    FALLS[dir]
      .map(([u, wide], i) =>
        fold(k, `fall${i}`, on.down(u, 144, FOOT + 6), wide, HEMP, {
          depth: 0.6,
        }),
      )
      .join("") +
    frayed(on) +
    collarBand(k, "sling", SLING[dir], { cloth: INDIGO, on: HEMP, wide: 6.4 }) +
    rope(on) +
    flat(on.band(FOOT - 2, FOOT + 1), HEMP.deep, 0.25),
});
export const dress = (view: TailorView) => coat(view);
