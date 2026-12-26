import {
  dot,
  line,
  mirrored,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { arrowQuiver } from "../../props/arrow-quiver";
import { ringEdges, MIDDLE } from "../../props/tilted-ring";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { browBand } from "../props/brow-band";
import { inked } from "../props/inked";
import { shirtCollar } from "../props/shirt-collar";
import { BLUE, BRASS, INK, LEATHER, TARGET, WHITE } from "./cloth";
import { softLight } from "../props/soft-light";

// --------------------------------------------------------------- The shirt
/** The quiver's strap, from the shoulder it hangs on to the other hip. */
const strap = (on: Drape, dir: RedesignView) => {
  const [a, b] = {
    down: [-0.62, 0.8],
    left: [0.1, 0.62],
    up: [0.62, -0.8],
  }[dir];
  const d = smooth(
    [0, 0.33, 0.66, 1].map((t) => {
      const { x, y } = on.spot(a + (b - a) * t, 106 + 44 * t);
      return [x, y];
    }),
    false,
  );
  return (
    line(d, INK, 7) +
    line(d, LEATHER.base, 4.6) +
    line(d, LEATHER.light, 1, 0.7)
  );
};
/** A guard of leather over the side of the chest the string passes. */
const guard = (k: Kit, on: Drape, dir: RedesignView) => {
  if (dir === "up") return "";
  const c = frontOf(dir);
  const at = (u: number, v: number) => {
    const { x, y } = on.spot(c + u, v);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  const shape = `M${at(0.34, 106)}L${at(0.62, 106)}Q${at(0.6, 118)} ${at(0.82, 126)}Q${at(0.86, 142)} ${at(0.5, 146)}Q${at(0.02, 146)} ${at(-0.06, 131)}Q${at(-0.02, 121)} ${at(0.24, 118)}Z`;
  const stitches = `M${at(0.29, 121)}Q${at(0.06, 123)} ${at(0.03, 131)}Q${at(0.08, 142)} ${at(0.5, 142.4)}Q${at(0.76, 139)} ${at(0.73, 128)}`;
  return (
    line(on.level(139, -1, c), INK, 5) +
    line(on.level(139, -1, c), LEATHER.base, 3) +
    inked(
      path(shape, clothFill(k, "guard", LEATHER, [96, 112, 126, 146])),
      INK,
      1.9,
    ) +
    `<path d="${stitches}" fill="none" stroke="${LEATHER.light}" stroke-width="1.2" stroke-dasharray="2.2 1.5"/>` +
    sewn(
      dot(0, 0, 2.6, 2.6, INK) + dot(0, 0, 1.6, 1.6, BRASS),
      on.spot(c + 0.44, 114),
    )
  );
};
const shirt = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: WHITE,
    ink: INK,
    woven: (_, on) =>
      (dir === "left" ? [0.86] : [-0.92, 0.92])
        .map((u) => line(smooth(on.down(u, 112, 164), false), BLUE.base, 13))
        .join(""),
    sewnOn: (kit, on) =>
      line(on.level(155), BLUE.base, 3) + guard(kit, on, dir) + strap(on, dir),
  }) + shirtCollar(k, dir, BLUE);

// --------------------------------------------------------------- The wings
/** A short sleeve over the shoulder of each wing. */
const SLEEVE = {
  open: {
    shape:
      "M112 110Q131 108.6 142 121Q146 126 148 131.6Q139 138.6 130.6 135.4Q124.6 137.6 118.4 134Q117 120 112 110Z",
    outline: "M124 110.6Q135 113 142 121Q146 126 148 131.6",
    hem: "M148 131.6Q139 138.6 130.6 135.4Q124.6 137.6 118.4 134",
  },
  behind: {
    shape:
      "M99 118Q116 112.4 130 114Q137 116 142 121Q146 126 148 131.6Q139 138.6 130.6 135.4Q120 138.4 99 137Z",
    outline: "M130 114Q137 116 142 121Q146 126 148 131.6",
    hem: "M148 131.6Q139 138.6 130.6 135.4Q120 138.4 99 137",
  },
  side: {
    shape:
      "M95 122Q98 113 109 113.4Q121 115 129 125.6Q133 130.6 135.4 135Q126.6 142 115.6 139.6Q103 139 96.4 133Q93.4 127 95 122Z",
    outline: "M129 125.6Q133 130.6 135.4 135",
    hem: "M135.4 135Q126.6 142 115.6 139.6Q103 139 96.4 133",
  },
} as const;
const sleeve = (k: Kit, name: string, view: keyof typeof SLEEVE) => {
  const { shape, outline, hem } = SLEEVE[view];
  return k.form(
    shape,
    clothFill(k, name, WHITE, [100, 112, 148, 138]),
    line(hem, BLUE.base, 8) + line(hem, BLUE.light, 1.4, 0.8),
    { outline: `${outline}${hem}` },
  );
};
const quiver = (at: readonly [number, number], turn: number) => (k: Kit) =>
  slungProp(
    "quiver",
    arrowQuiver(k, {
      at,
      turn,
      long: 32,
      ink: INK,
      tube: LEATHER,
      cord: BLUE.base,
    }),
  );
const wings = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: { over: (k) => sleeve(k, "near", "side") },
        wings: { over: quiver([138, 116], 34) },
      }
    : dir === "down"
      ? {
          armR: { over: (k) => sleeve(k, "r", "open") },
          armL: { over: (k) => mirrored(sleeve(k, "l", "open")) },
        }
      : {
          wings: {
            over: (k) =>
              sleeve(k, "r", "behind") +
              mirrored(sleeve(k, "l", "behind")) +
              shirtCollar(k, dir, BLUE),
          },
          scarf: { over: quiver([125, 113], 52) },
        };

// ----------------------------------------------------------------- The band
const BAND = {
  head: "halcyra",
  brow: 69,
  nape: 76,
  tall: 8,
  thick: 0.6,
} as const;
/** A little target on the brow: the club's mark. */
const target =
  dot(0, 0, 8.4, 8.4, INK) +
  TARGET.map((color, i) => dot(0, 0, 7 - i * 1.8, 7 - i * 1.8, color)).join("");
const sweatband = (k: Kit, dir: RedesignView) => {
  const run = ringEdges(BAND, dir)(0.5),
    // In profile it is seen turned away, at the band's front end.
    [x, y] = dir === "left" ? [run[0][0] + 6, run[0][1] + 1] : run[MIDDLE];
  return (
    browBand(k, dir, {
      ...BAND,
      cloth: BLUE,
      stripes: [[0.5, "#ffffff", 1.6]],
    }) +
    (dir === "up"
      ? ""
      : `<g transform="translate(${x} ${y}) scale(${dir === "left" ? 0.72 : 1} 1)">${softLight(k, [0, 0, 18], "#fff3a8")}${target}</g>`)
  );
};

/**
 * Halcyra "Archery Ace": the team's shirt under a leather chest guard, a
 * target on its sweatband and the quiver full on its back.
 */
export const HALCYRA: TailoredCostume = {
  heldOff: true,
  dress: ({ dir }) => ({
    ...wings(dir),
    body: { over: (k) => shirt(k, dir) },
    head: { over: (k) => sweatband(k, dir) },
  }),
};
