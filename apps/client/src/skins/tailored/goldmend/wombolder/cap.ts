import { flat, group, line } from "../../../../champion-redesign/kit";
import { leaf } from "../../../../champion-redesign/plants";
import { crystal } from "../../crystal";
import { livingLight } from "../../glow";
import { fromBehindToo } from "../../pair";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import {
  beads,
  gloss,
  goldLine,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { INK, TOPAZ, WARE } from "./ware";

/**
 * A miner's cap in glazed ware: three ribs over the crown, a brim all round, a
 * gold lamp on the front. The leaf that grew by its pebble grows by the lamp.
 */
const DOME = {
  down: "M61 74Q58 36 100 33Q142 36 139 74Q120 65 100 65Q80 65 61 74Z",
  left: "M64 73Q66 39 101 34.6Q135 37 142 72Q146 90 143 103Q130 84 110 76Q90 68 64 73Z",
  up: "M55 92Q52 36 100 33Q148 36 145 92Q122 102 100 102Q78 102 55 92Z",
};
const RIBS = {
  down: "M100 33V64M83 36.6Q76 50 76 66M117 36.6Q124 50 124 66",
  left: "M101 35Q90 48 86 70M116 38Q116 56 124 82M84 40Q75 52 72 71",
  up: "M100 33V100M80 37Q70 64 74 98M120 37Q130 64 126 98",
};
const BRIM = {
  down: "M52 80Q53 69 70 66.4Q86 61.6 100 61.6Q114 61.6 130 66.4Q147 69 148 80Q147 87 139 84Q121 73.6 100 73.6Q79 73.6 61 84Q53 87 52 80Z",
  left: "M50 80Q48 71 62 68.6Q90 65 113 74Q136 84 149 109Q149 119 140 116Q126 95 107 86Q86 78 60 84.6Q51 86.6 50 80Z",
  up: "M51 93Q51 86 56 86Q78 95 100 95Q122 95 144 86Q149 86 149 93Q149 102 141 105Q121 111 100 111Q79 111 59 105Q51 102 51 93Z",
};
const DISC = (r: number) =>
  `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}Z`;
const glass = (k: Kit, r: number) =>
  livingLight(
    flat(
      DISC(r),
      k.radial(
        "lit",
        [-r * 0.2, -r * 0.2, r * 1.2],
        [
          [0, "#ffffff"],
          [0.5, "#fff3c4"],
          [1, "#ffb84d"],
        ],
      ),
    ),
    "#ffd98a",
  );
/** The lamp: a gold drum with a reflector, full on or from the side. */
const lamp = (k: Kit, side: boolean) =>
  side
    ? tile(k, "drum", "M-3 -11H13V11H-3Z", WARE, {
        span: [0, -10, 0, 12],
        colored: true,
        rim: 1.2,
      }) +
      goldwork(
        k,
        "bell",
        "M-3 -13.6Q-8 -14 -9 -14.6V14.6Q-8 14 -3 13.6Z",
        [-6, -14, -5, 14],
      ) +
      group(glass(k, 11), "translate(-9 0) scale(.4 1)")
    : goldwork(k, "drum", DISC(15), [-12, -13, 12, 13]) +
      flat(DISC(11.8), INK) +
      glass(k, 10.6) +
      beads(
        [0, 60, 120, 180, 240, 300].map((turn) => {
          const a = (turn * Math.PI) / 180;
          return [
            +(Math.sin(a) * 13.4).toFixed(1),
            +(-Math.cos(a) * 13.4).toFixed(1),
          ] as const;
        }),
        1.1,
      );
const sprig = (x: number, y: number) =>
  leaf([x, y], [x + 15, y - 13], 5, { blade: "#8fc862", vein: "#46701f" }) +
  leaf([x, y], [x + 2, y - 16], 4, { blade: "#a9d97c", vein: "#46701f" });
/** From Stage II, topaz that grew through the crown while it slept. */
const grown = (k: Kit, side: boolean) => {
  const one = (name: string, x: number, turn: number, tall: number) =>
    crystal(k, name, { x, y: 44, tall, half: 5, turn }, TOPAZ);
  return side
    ? one("ca", 121, 26, 19) + one("cb", 128, 48, 14)
    : one("ca", 125, 30, 17) + one("cb", 132, 50, 13);
};
/** On the back of the cap: topaz grown over a gold plate, as in its geode. */
const BADGE = [
  { x: -4, y: 7, tall: 13, half: 3.8, turn: -38 },
  { x: 4, y: 7, tall: 13, half: 3.8, turn: 38 },
  { x: 0, y: 8, tall: 20, half: 5.2, turn: 0 },
] as const;
const badge = (k: Kit) =>
  group(
    goldwork(k, "plate", "M-15 -9H15V9Q0 14 -15 9Z", [-14, -9, 14, 12]) +
      BADGE.map((one, i) => crystal(k, `badge${i}`, one, TOPAZ)).join(""),
    "translate(100 74)",
  );
const brim = (k: Kit, dir: TailorView["dir"]) =>
  tile(k, "brim", BRIM[dir], WARE, {
    span: {
      down: [54, 64, 146, 86],
      left: [54, 64, 146, 112],
      up: [54, 64, 146, 108],
    }[dir] as [number, number, number, number],
    colored: true,
    rim: 1.4,
    inner: gloss(
      {
        down: "M58 77Q64 72 76 70",
        left: "M55 77Q66 72 82 72.6",
        up: "M58 93Q70 99 86 101",
      }[dir],
    ),
  });
const cap = (k: Kit, { dir, stage }: TailorView) => {
  const side = dir === "left",
    back = dir === "up";
  return (
    (stage < 2 ? "" : fromBehindToo(dir, grown(k, side))) +
    tile(k, "dome", DOME[dir], WARE, {
      span: [66, 40, 138, 88],
      rim: 1.4,
      inner:
        line(RIBS[dir], WARE.glaze, 8, 0.85) +
        goldLine(RIBS[dir], 1.6) +
        gloss(
          back
            ? "M62 72Q62 52 78 43"
            : side
              ? "M71 60Q74 48 86 41"
              : "M66 64Q66 50 78 41.6",
          3,
        ),
    }) +
    (back ? badge(k) : "") +
    // Its own brows show under the brim.
    group(
      brim(k, dir) +
        (back
          ? ""
          : group(
              sprig(0, 0),
              side
                ? "translate(79 50) scale(.9)"
                : "translate(110 48) scale(.84)",
            ) +
            group(
              lamp(k, side),
              side ? "translate(70 57)" : "translate(100 56)",
            )),
      back ? "" : side ? "translate(0 -8)" : "translate(0 -6.4)",
    )
  );
};
const HALO: Halo = {
  x: 100,
  y: 16,
  rx: 19,
  ry: 4,
  light: WARE.light,
  ink: INK,
};
const glory = (k: Kit, stage: number) =>
  halo(HALO, 2.8) +
  (stage < 3 ? [0] : [-0.8, 0, 0.8])
    .map((t, i) => stone(k, `hs${i}`, WARE, onHalo(HALO, t), 2))
    .join("");
const SHADE = {
  down: "M62 86Q79 76 100 76Q121 76 138 86L137 91Q120 82 100 82Q80 82 63 91Z",
  left: "M58 87Q84 80 104 88Q118 94 128 106L124 108Q112 97 100 93Q80 87 59 92Z",
};
export const headgear = (view: TailorView): TailoredLayers => ({
  head: {
    ...(view.dir === "up" && { keep: "" }),
    over: (k) =>
      (view.dir === "up"
        ? ""
        : group(flat(SHADE[view.dir], INK, 0.16), "translate(0 -6.4)")) +
      cap(k, view),
  },
  flame: {
    keep: "",
    ...(view.stage > 1 && { over: (k) => glory(k, view.stage) }),
  },
});
