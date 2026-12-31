import {
  dot,
  flat,
  group,
  line,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { onTheWing } from "../../../carry-strap";
import { slungProp } from "../../../modern-designs";
import { garment, GOWN } from "../../alma-mexicana/garment";
import { strawHat } from "../../alma-mexicana/props/straw-hat";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { strip } from "../../grand-prix/props/panel";
import { BRASS, gear } from "../../props/clockwork";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { chain, feathers, pocketWatch } from "./watch";

const INK = "#3a2412";
const WINE = fabric("silk", "#8c2340", { light: "#e2899a", deep: "#4a0f28" }),
  SHIRT = fabric("cotton", "#fff6e2", { light: "#ffffff", deep: "#c0a27e" }),
  FELT = fabric("cotton", "#4a2338", { light: "#a06c8c", deep: "#28101e" });
const FUR = { mid: "#c8963a", lit: "#fff0c8", ink: INK };

const button =
  dot(0, 0, 3.2, 3.2, INK) +
  dot(0, 0, 2.3, 2.3, BRASS.base) +
  dot(-0.7, -0.8, 0.9, 0.9, BRASS.lit);
/** The waistcoat's stripe, woven in: wine on wine. */
const stripes = (on: Drape) =>
  line(
    Array.from({ length: 13 }, (_, i) =>
      smooth(on.down(-0.96 + i * 0.16, 106, 172), false),
    ).join(""),
    WINE.light,
    1,
    0.42,
  );
/** The shirt in the waistcoat's opening, a folded wing of a collar each side. */
const opening = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const x = dir === "left" ? 82 : 100,
    w = dir === "left" ? 0.72 : 1;
  const at = (dx: number, y: number) => `${(x + dx * w).toFixed(1)} ${y}`;
  const lapel = (way: 1 | -1) =>
    k.form(
      `M${at(way * 4, 112)}L${at(way * 17, 108)}L${at(way * 17.6, 121)}L${at(way * 11, 124)}L${at(0, 141)}Z`,
      FELT.base,
      line(
        `M${at(way * 15, 111)}L${at(way * 9, 124)}L${at(way * 2, 137)}`,
        FELT.light,
        1.2,
        0.8,
      ),
    );
  return (
    flat(`M${at(-14, 104)}H${x + 14 * w}L${at(0, 141)}Z`, SHIRT.base) +
    flat(
      `M${at(-14, 104)}H${x + 14 * w}L${at(9, 121)}Q${at(0, 125)} ${at(-9, 121)}Z`,
      SHIRT.deep,
      0.6,
    ) +
    lapel(-1) +
    lapel(1)
  );
};
const waistcoat = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: WINE,
    ink: INK,
    woven: (_, on) => stripes(on),
    sewnOn: (_, on) => {
      const c = frontOf(dir);
      return (
        line(on.level(162.6), WINE.deep, 4.4, 0.6) +
        line(on.level(162.6), BRASS.base, 2) +
        (dir === "up"
          ? // The strap that takes it in, with its buckle.
            flat(on.band(140, 146, -0.62, 0.62), FELT.base) +
            line(
              on.level(140, -0.62, 0.62) + on.level(146, -0.62, 0.62),
              INK,
              1.3,
            ) +
            sewn(
              flat("M-5.4 -5H5.4V5H-5.4Z", INK) +
                flat("M-4 -3.6H4V3.6H-4Z", BRASS.base) +
                flat("M-2 -1.8H2V1.8H-2Z", INK),
              on.spot(0, 143),
            )
          : line(smooth(on.down(c, 140, 170), false), WINE.deep, 1.6) +
            [146, 155].map((v) => sewn(button, on.spot(c + 0.07, v))).join("") +
            flat(strip(on, [c + 0.34, c + 0.66], [146, 149]), FELT.base))
      );
    },
  }) + opening(k, dir);

/** Where the watch hangs in the feathers, and its chain back to the pocket. */
const HELD: Record<RedesignView, { at: string; chain: string }> = {
  down: {
    at: "translate(49 141) rotate(-6) scale(.92)",
    chain: "M47 122Q58 118 65 134T84 148",
  },
  left: {
    at: "translate(58 141) rotate(-6) scale(.86)",
    chain: "M56 123Q66 121 71 134T86 147",
  },
  up: { at: "translate(151 141) scale(-.92 .92) rotate(-6)", chain: "" },
};
const held = (k: Kit, dir: RedesignView) =>
  onTheWing(
    slungProp(
      "watch",
      (HELD[dir].chain && chain(HELD[dir].chain)) +
        group(
          pocketWatch(k, dir === "up") +
            (dir === "up" ? "" : group(feathers(FUR), "translate(9 8)")),
          HELD[dir].at,
        ),
    ),
  );
const CAPS = {
  cloth: SHIRT,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) => line(hem, WINE.deep, 5.4) + line(hem, WINE.base, 3),
} as const;

/** A small top hat, one brass gear on its band. */
const hat = (k: Kit, dir: RedesignView) =>
  strawHat(k, dir, {
    head: "mystowl",
    straw: FELT,
    y: 58,
    brim: 5,
    crown: 21,
    cut: [0.98, 0.92],
    dome: 2.4,
    band: { cloth: WINE, wide: 5.4 },
    plaited: false,
    worn: (kit, on) => {
      if (dir === "up") return "";
      const { x, y } = on.spot(dir === "left" ? -0.4 : 0.34, 50);
      return group(
        dot(0, 0, 8.6, 8.6, INK) + gear(kit, "hatgear", 7.6, 9),
        `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${dir === "left" ? ".86 1" : "1"})`,
      );
    },
  });

/** Mystowl "Clockwork": the town clock is set by the watch in its wing. */
export const CLOCKWORK: TailoredCostume = {
  whole: true,
  heldOff: true,
  dress: ({ dir }) => {
    const caps = wingCaps(dir, CAPS);
    return {
      wings:
        dir === "down"
          ? { over: (k) => caps(k) + held(k, dir) }
          : dir === "up"
            ? { under: (k) => held(k, dir), over: caps }
            : { over: caps },
      body: {
        ...(dir === "left" && { under: (k: Kit) => held(k, dir) }),
        over: (k) => waistcoat(k, dir),
      },
      flame: { keep: "", over: (k) => hat(k, dir) },
    };
  },
};
