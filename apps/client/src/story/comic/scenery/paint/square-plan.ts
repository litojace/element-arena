/**
 * Where things stand in Pillarfoot's square: its houses and the Coliseum
 * behind it, for every painter that draws it (square.ts, shutters.ts).
 */
import { FRAME, HORIZON } from "../vale-frame";
import type { House } from "./houses";
import { VALE } from "./palette";
import type { ColiseumView } from "./vale-land";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/**
 * How the square sees the Coliseum: far off past the last houses (a tunnel, a
 * climb and a canyon away), its gate open.
 */
export const SQUARE_COLISEUM: { x: number; view: ColiseumView } = {
  x: W * 0.575,
  view: { k: 1.05, far: 0.3, gate: "open", dust: 0.2 },
};

/** Six houses: three a side, the nearest at the frame's sides. */
export const HOUSES: readonly House[] = [
  {
    x: 0.33,
    y: HY + 92,
    w: 250,
    h: 122,
    seed: 3,
    roof: VALE.rockMid,
    paint: [92, 128, 118],
    open: true,
    far: 0.16,
  },
  {
    x: 0.7,
    y: HY + 90,
    w: 240,
    h: 118,
    seed: 4,
    roof: VALE.rockShade,
    paint: [150, 92, 78],
    open: true,
    far: 0.16,
  },
  {
    x: 0.255,
    y: HY + 142,
    w: 330,
    h: 172,
    seed: 5,
    roof: VALE.rockShade,
    paint: [96, 116, 152],
    open: true,
    far: 0.07,
  },
  {
    x: 0.775,
    y: HY + 140,
    w: 330,
    h: 168,
    seed: 6,
    roof: VALE.rockMid,
    paint: [106, 128, 84],
    open: true,
    far: 0.07,
  },
  {
    x: 0.155,
    y: HY + 236,
    w: 470,
    h: 262,
    seed: 7,
    roof: VALE.rockMid,
    paint: [150, 92, 78],
    open: true,
  },
  {
    x: 0.88,
    y: HY + 232,
    w: 460,
    h: 256,
    seed: 8,
    roof: VALE.rockShade,
    paint: [92, 128, 118],
  },
].map((o) => ({ ...o, x: o.x * W })) as House[];
