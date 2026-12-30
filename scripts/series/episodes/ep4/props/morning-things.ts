/** What the night has left: a puddle, a print in the frost, snow that slides off
 *  the door. */
import { fbm, rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Picture } from "../../../engine/paint";
import { lying, painted } from "../../ep2/kitchen/surfaces";
import type { Spot } from "../../ep2/kitchen-map";
import { onItsHead } from "../../ep3/props/on-sheet";
import { SPARED } from "../../ep3/cast/roof-actors";
import {
  evenly,
  rounded,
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

/** Before Glacelle's mouth, on its breath: it has no arms. (Facing right.) */
export const holdsSandwich = (sandwich: Picture) =>
  onItsHead(sandwich, { x: 31, up: -9, size: 0.62, turn: 8 });

/** One enormous arm, white in the frost, two rows of rings along it: broad
 *  where it leaves the picture's foot, a thin curled tip beside the box. In cm
 *  on the ice. */
const PRINT = { w: 330, h: 600, dense: 3 } as const;
/** From the root to the tip, which the last points curl. */
const PRINT_WAY: readonly Pt[] = [
  [40, 640],
  [62, 500],
  [112, 372],
  [186, 262],
  [252, 172],
  [280, 92],
  [258, 44],
  [222, 36],
  [204, 62],
  [218, 88],
  [240, 82],
];
const TIP = { x: 250, y: 32 } as const;
const printTube = (): Tube => ({
  spine: evenly(rounded(evenly(PRINT_WAY, 60), 5)),
  half: (k) => 3 + 45 * (1 - k) ** 1.15,
});
/** Frost along both edges: grains, thinner the further out. */
function drawFrostEdge(c: CanvasRenderingContext2D, { spine, half }: Tube) {
  const r = rng(604),
    last = spine.length - 1;
  for (let n = 0; n < 7200; n++) {
    const i = 1 + Math.floor(r() * (last - 1)),
      [px, py] = spine[i - 1],
      along = r(),
      x = px + (spine[i][0] - px) * along,
      y = py + (spine[i][1] - py) * along,
      [dx, dy] = [spine[i][0] - px, spine[i][1] - py],
      long = Math.hypot(dx, dy) || 1,
      wide = half(i / last),
      out = (r() < 0.5 ? -1 : 1) * (wide * (0.72 + 0.36 * r()) + r());
    c.fillStyle = `rgba(250,253,255,${0.2 + 0.5 * r()})`;
    c.beginPath();
    c.arc(
      x - (dy / long) * out,
      y + (dx / long) * out,
      0.35 + r() * wide * 0.022,
      0,
      7,
    );
    c.fill();
  }
}
/** Clear ice where a sucker held on, a white rim round it. */
function drawCups(c: CanvasRenderingContext2D, { spine, half }: Tube) {
  const last = spine.length - 1;
  let since = 0;
  for (let i = 1; i < last; i++) {
    const [x, y] = spine[i],
      [px, py] = spine[i - 1],
      long = Math.hypot(x - px, y - py) || 1,
      r = half(i / last);
    since += long;
    if (since < r * 0.9) continue;
    since = 0;
    for (const side of [-1, 1]) {
      const at: Pt = [
        x - ((y - py) / long) * r * 0.42 * side,
        y + ((x - px) / long) * r * 0.42 * side,
      ];
      c.globalCompositeOperation = "destination-out";
      c.beginPath();
      c.arc(...at, r * 0.27, 0, 7);
      c.fill();
      c.globalCompositeOperation = "source-over";
      c.strokeStyle = "rgba(255,255,255,.85)";
      c.lineWidth = r * 0.1;
      c.stroke();
    }
  }
}
const paintPrint = () =>
  painted(PRINT.w, PRINT.h, PRINT.dense, (c) => {
    const tube = printTube();
    // Soft at its edges, a little clear ice showing through its middle.
    c.save();
    c.filter = "blur(7px)";
    c.fillStyle = "rgba(244,251,255,.66)";
    c.fill(tubePath(tube));
    c.filter = "blur(16px)";
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = "rgba(0,0,0,.34)";
    c.fill(tubePath(tube, { share: 0.5 }));
    c.restore();
    drawFrostEdge(c, tube);
    drawCups(c, tube);
  });
/** Its tip at `tip`. */
export const armPrint =
  (tip: Spot): Thing =>
  (lens) => {
    const x = tip.x - TIP.x / 100,
      y = tip.y - TIP.y / 100;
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
