/** What the night has left: a puddle, a print in the frost, snow that slides off
 *  the door. */
import { fbm } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Picture } from "../../../engine/paint";
import { lying, painted } from "../../ep2/kitchen/surfaces";
import type { Spot } from "../../ep2/kitchen-map";
import { SPARED } from "../../ep3/cast/roof-actors";
import {
  bezier,
  evenly,
  tubePath,
  type Pt,
  type Tube,
} from "../../ep3/props/ink-tube";
import { nearOf } from "../../ep3/roof/pieces";
import { shadowUnder, upright, type Thing } from "../../ep3/roof/placed-art";
import { DOOR } from "../lake/map";
import { drawnAt } from "../lake/shore-things";
import { snowOn } from "../lake/snow";

/** Where the block of ice was, in units. */
const paintPuddle = (W: number, H: number) =>
  painted(W, H, 5, (c) => {
    c.translate(W / 2, H / 2);
    const pool = new Path2D();
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * Math.PI * 2,
        far =
          0.86 + (fbm(Math.cos(a) * 2 + 4, Math.sin(a) * 2, 6, 3) - 0.5) * 0.4;
      pool.lineTo((Math.cos(a) * far * W) / 2, (Math.sin(a) * far * H) / 2);
    }
    pool.closePath();
    const g = c.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, "#8fc4e2");
    g.addColorStop(1, "#3f86b4");
    c.fillStyle = g;
    c.fill(pool);
    c.strokeStyle = "rgba(255,255,255,.9)";
    c.lineWidth = 1.4;
    c.stroke(pool);
    c.clip(pool);
    c.fillStyle = "rgba(255,255,255,.55)";
    for (const [x, y, w] of [
      [-18, -5, 16],
      [6, 4, 20],
      [-8, 9, 9],
    ])
      c.fillRect(x, y, w, 1.3);
  });
export const puddle =
  ({ x, y }: Spot, [wide, deep] = [0.86, 0.5]): Thing =>
  (lens) => [
    {
      art: paintPuddle(wide * 100, deep * 100),
      corners: lying(
        [x - wide / 2, x + wide / 2],
        [y - deep / 2, y + deep / 2],
        0.005,
      ),
      near: nearOf(lens, x, y) - 0.4,
    },
  ];
/** In its block it hung a little over the foot: on the ice, it lies. */
const IN_ITS_BLOCK = 0.048;
export const sandwichAt =
  (sandwich: Picture, spot: Spot): Thing =>
  (lens) => [
    shadowUnder(lens, { ...spot, up: 0 }, [46, 14]),
    upright(lens, sandwich, {
      at: { ...spot, up: -IN_ITS_BLOCK },
      spared: SPARED,
    }),
  ];

/** One enormous arm, white in the frost, two rows of rings along it: from the
 *  picture's foot to beside the box. In cm on the ice. */
const PRINT = { w: 190, h: 430, dense: 4 } as const;
const paintPrint = () =>
  painted(PRINT.w, PRINT.h, PRINT.dense, (c) => {
    const bow = [
        [52, 440],
        [-20, 250],
        [170, 230],
        [150, 26],
      ] as const satisfies readonly Pt[],
      tube: Tube = {
        spine: evenly(
          Array.from({ length: 60 }, (_, i) => bezier(...bow)(i / 59)),
        ),
        half: (k) =>
          (30 - 17 * k) *
          Math.sqrt(1 - Math.max(0, (k - 0.95) / 0.05) ** 2 * 0.9),
      },
      path = tubePath(tube);
    c.fillStyle = "rgba(246,252,255,.62)";
    c.fill(path);
    const last = tube.spine.length - 1;
    let since = 0;
    for (let i = 4; i < last - 2; i++) {
      const [x, y] = tube.spine[i],
        [px, py] = tube.spine[i - 1],
        long = Math.hypot(x - px, y - py) || 1,
        r = tube.half(i / last);
      since += long;
      if (since < r * 0.86) continue;
      since = 0;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.arc(
          x - ((y - py) / long) * r * 0.45 * side,
          ...([
            y + ((x - px) / long) * r * 0.45 * side,
            ...([r * 0.3, 0, 7] as const),
          ] as const),
        );
        c.fillStyle = "rgba(70,130,176,.75)";
        c.fill();
        c.strokeStyle = "#ffffff";
        c.lineWidth = r * 0.13;
        c.stroke();
      }
    }
  });
/** Its tip at `tip`. */
export const armPrint =
  (tip: Spot): Thing =>
  (lens) => {
    const x = tip.x - 1.5,
      y = tip.y - 0.22;
    return [
      {
        art: paintPrint(),
        corners: lying([x, x + PRINT.w / 100], [y, y + PRINT.h / 100], 0.006),
        near: nearOf(lens, tip.x, y) - 3,
      },
    ];
  };

/** The cap of snow on the lintel, `slid` cm to the right and down, tipping. */
export const snowCap =
  (slid: number): Thing =>
  (lens) => {
    const half = (DOOR.wide * 100) / 2 + 4,
      art = drawnAt({ x: -half - 6, y: -26, w: half * 2 + 12, h: 40 }, 8, (c) =>
        snowOn(c, [-half, half], 0, 15, { hangs: 5 }),
      );
    return [
      upright(lens, art, {
        at: {
          ...{ x: DOOR.x + slid / 100, y: DOOR.y + 0.03 },
          up: DOOR.tall - (slid * slid) / 9000,
        },
        ...{ turn: slid * 0.42, layer: 4 },
      }),
    ];
  };
