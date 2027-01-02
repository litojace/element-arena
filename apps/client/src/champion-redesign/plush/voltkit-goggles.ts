import { mixHex } from "../../champion-markings";
import { group, line, mirrored, oval, path } from "../kit";
import type { Redesign, RedesignView } from "../registry";
import { BRASS, matte, metal, WARM_LIGHT } from "./materials";
import type { Kit } from "./soft";

/**
 * Voltkit's goggles, up on its brow: two short brass cups joined by a bridge,
 * and a strap round the head that ends at a brass loop on each cup's outer
 * side, as on real goggles. The strap and the glasses come apart, for whoever
 * slides the one without the other (the films).
 */
type Colors = Pick<Redesign["palette"], "dark" | "glow" | "accent">;
type Place = readonly [number, number];

/**
 * A cup's base lies on the brow at `at`; its rim is carried `out` along the
 * way it looks. A rim turned away from us is a narrower oval, leaned by `lean`
 * degrees.
 */
export interface Cup {
  at: Place;
  size: Place;
  out: Place;
  lean: number;
}
/** The brow slopes back, so they look ahead and a little up. */
export const VOLTKIT_CUPS = {
  /** From the front, the one on our left; the other is its mirror. */
  front: { at: [84.6, 69], size: [11.2, 8.9], out: [-1.4, -3.4], lean: 0 },
  /** In profile: over the near eye, and past the brow. */
  near: { at: [82.6, 69.4], size: [6.6, 8.9], out: [-5.6, -2.4], lean: 21 },
  far: { at: [67, 69.6], size: [5, 8.1], out: [-5, -2.3], lean: 23 },
} as const satisfies Record<string, Cup>;

/** How much of a rim is glass, and the least brass round it. */
const GLASS = 0.68,
  LEAST_BRASS = 2;
const number = (v: number) => +v.toFixed(2);

/** The cup's wall, from its base to the rim's two outermost points across `out`. */
function wallOf({ at: [x, y], size: [rx, ry], out: [ox, oy], lean }: Cup) {
  const turn = (lean * Math.PI) / 180,
    cos = Math.cos(turn),
    sin = Math.sin(turn),
    // The way across `out`, in the oval's own axes, scaled by its radii.
    u = (ox * sin - oy * cos) * rx,
    v = (ox * cos + oy * sin) * ry,
    long = Math.hypot(u, v),
    a = (u / long) * rx,
    b = (v / long) * ry,
    edge: Place = [a * cos - b * sin, a * sin + b * cos];
  const point = (px: number, py: number) => `${number(px)} ${number(py)}`;
  return (
    `M${point(x + ox + edge[0], y + oy + edge[1])}` +
    `L${point(x + edge[0], y + edge[1])}` +
    `A${rx} ${ry} ${lean} 0 1 ${point(x - edge[0], y - edge[1])}` +
    `L${point(x + ox - edge[0], y + oy - edge[1])}Z`
  );
}

/** One goggle: the cup's wall, its metal rim, and the glass with its glint. */
export function goggle(
  k: Kit,
  colors: Colors,
  name: string,
  cup: Cup,
  rimMetal: string = BRASS,
) {
  const {
      at: [x, y],
      size: [rx, ry],
      out: [ox, oy],
      lean,
    } = cup,
    { dark, glow, accent } = colors,
    glass: Place = [
      Math.min(rx * GLASS, rx - LEAST_BRASS),
      Math.min(ry * GLASS, ry - LEAST_BRASS),
    ];
  const wall = path(
    wallOf(cup),
    metal(
      k,
      `cup-${name}`,
      [x + ox - rx, y + oy - ry, x + rx, y + ry],
      mixHex(rimMetal, dark, 0.42),
      dark,
    ),
  );
  const rim = oval(
    0,
    0,
    rx,
    ry,
    metal(k, `rim-${name}`, [-rx, -ry, rx, ry], rimMetal, dark),
  );
  const pane = oval(
    0,
    0,
    ...glass,
    k.linear(
      `glass-${name}`,
      [-4, -7, 4, 7],
      [
        [0, "#e9fdff"],
        [0.45, glow],
        [1, accent],
      ],
    ),
    ' stroke-width="1.5"',
  );
  const glint = line(
    `M${number(glass[0] * -0.5)} ${number(glass[1] * 0.14)}L${number(glass[0] * 0.06)} ${number(glass[1] * -0.56)}`,
    "#fff",
    number(Math.min(2.2, glass[0] * 0.38)),
    0.9,
  );
  return (
    wall +
    group(
      rim + pane + glint,
      `translate(${number(x + ox)} ${number(y + oy)})${lean ? ` rotate(${lean})` : ""}`,
    )
  );
}

/** A run of the strap between its top and bottom edge, lit from `high` to `low`. */
const webbing = (
  k: Kit,
  { accent, dark }: Colors,
  edges: string,
  [high, low]: Place = [60, 84],
) => path(edges, matte(k, "strap", [0, high, 0, low], accent, dark));
/** The brass loop that holds the strap's end to a goggle. */
const loop = (
  k: Kit,
  { dark }: Colors,
  [x, y]: Place,
  [w, h]: Place,
  lean: number,
) =>
  group(
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="1.6" fill="${metal(k, "loop", [-w / 2, -h / 2, w / 2, h / 2], BRASS, dark)}" stroke-width="1.6"/>`,
    `translate(${x} ${y}) rotate(${lean})`,
  );
const buckle = (k: Kit, { accent, dark }: Colors, [x, y]: Place) =>
  path(
    `M${x - 9} ${y - 6.5}H${x + 9}V${y + 6.5}H${x - 9}Z`,
    metal(k, "buckle", [x - 9, y - 7, x + 9, y + 7], BRASS, dark),
  ) +
  path(
    `M${x - 4.5} ${y - 2.5}H${x + 4.5}V${y + 2.5}H${x - 4.5}Z`,
    accent,
    ' stroke-width="1.4"',
  );

/** The strap with its loops, or its buckle behind. */
export function voltkitStrap(k: Kit, colors: Colors, dir: RedesignView) {
  // Level with its two ends in front at the head's edge, low on the nape.
  if (dir === "up")
    return (
      webbing(
        k,
        colors,
        "M62 72Q100 85 138 72L141 81Q100 96 59 81Z",
        [70, 92],
      ) + buckle(k, colors, [100, 83.5])
    );
  if (dir === "left")
    return (
      webbing(k, colors, "M88 65.6Q112 66.6 138 79L139.5 89Q113 77 88 75Z") +
      loop(k, colors, [91, 70.4], [5.4, 12], 3)
    );
  const end = webbing(
    k,
    colors,
    "M62 72Q69 69 77 66.6L77 75.4Q67.5 77.7 59 81Z",
  );
  // The loops are not mirrored: both take the light from the upper left.
  return (
    end +
    mirrored(end) +
    loop(k, colors, [72.4, 72.2], [5, 11.6], -17) +
    loop(k, colors, [127.6, 72.2], [5, 11.6], 17)
  );
}

/** The bar between the two, over the brow: dark edge, brass on it. */
const BRIDGE = "M93 69.4Q100 64.6 107 69.4";
/** The two goggles and their bridge; from behind there is none to see. */
export function voltkitGlasses(k: Kit, colors: Colors, dir: RedesignView) {
  const { front, near, far } = VOLTKIT_CUPS;
  if (dir === "up") return "";
  // In profile the near one covers the bridge.
  if (dir === "left")
    return goggle(k, colors, "far", far) + goggle(k, colors, "near", near);
  const other: Cup = {
    ...front,
    at: [200 - front.at[0], front.at[1]],
    out: [-front.out[0], front.out[1]],
  };
  return (
    line(BRIDGE, colors.dark, 5.6) +
    line(BRIDGE, mixHex(BRASS, WARM_LIGHT, 0.15), 2.4) +
    goggle(k, colors, "left", front) +
    goggle(k, colors, "right", other)
  );
}

export const voltkitGoggles = (k: Kit, colors: Colors, dir: RedesignView) =>
  voltkitStrap(k, colors, dir) + voltkitGlasses(k, colors, dir);
