import { flat, group, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import { softBow } from "../../bow";
import type { Kit, TailorView } from "../../types";
import type { Side } from "../../wa-no-kokoro/haori";
import { ROUND } from "../../wa-no-kokoro/sunbara/yukata";
import { sideOf } from "../jeogori";
import { plumBlossom } from "../props/plum";
import {
  APRON,
  BLOOM,
  BOUND,
  INK,
  LILAC,
  PLUM,
  SHADE,
  WHITE_BLOOM,
  YELLOW,
} from "./cloth";

/**
 * What every grandmother wears to make the winter's kimchi: a flowered quilted
 * waistcoat, wide flowered trousers, and an apron with the seasoning on it.
 */
const HEM = 153,
  WAIST = 146;
/** Lines sewn through the quilt both ways, a blossom in every other diamond. */
const quilt = (on: Drape) => {
  const across = Array.from({ length: 13 }, (_, i) => -1.5 + i * 0.25);
  const sewnThrough = (way: 1 | -1) =>
    across
      .map((u) => {
        const run = [110, 121, 132, 143, 156].map((v) => {
          const { x, y } = on.spot(
            Math.max(-1, Math.min(1, u + (way * (v - 132)) / 44)),
            v,
          );
          return [x, y] as const;
        });
        return smooth(
          run.map(([x, y]) => [x, y]),
          false,
        );
      })
      .join("");
  const flowers = [
    [-0.75, 121, 0],
    [-0.25, 121, 1],
    [0.25, 121, 0],
    [0.75, 121, 1],
    [-0.5, 132, 1],
    [0, 132, 0],
    [0.5, 132, 1],
    [-0.75, 143, 0],
    [-0.25, 143, 1],
    [0.25, 143, 0],
    [0.75, 143, 1],
  ] as const;
  const d = sewnThrough(1) + sewnThrough(-1);
  return (
    line(d, LILAC.deep, 1.1, 0.55) +
    group(line(d, LILAC.light, 0.9, 0.7), "translate(.9 .9)") +
    flowers
      .map(([u, v, i]) =>
        sewn(
          plumBlossom([0, 0], 4.2, i ? WHITE_BLOOM : BLOOM, u * 60),
          on.spot(u, v),
        ),
      )
      .join("")
  );
};
const trousers = (k: Kit, on: Drape) =>
  k.form(
    on.band(WAIST, 163),
    clothFill(k, "wide", PLUM, [54, 154, 146, 168]),
    flat(on.band(140, 158), PLUM.deep, 0.5) +
      [-0.8, -0.48, -0.16, 0.16, 0.48, 0.8]
        .map((u, i) =>
          sewn(
            plumBlossom([0, 0], 2.7, i % 2 ? WHITE_BLOOM : BLOOM, i * 24),
            on.spot(u, i % 2 ? 158 : 160.6),
          ),
        )
        .join("") +
      line(on.level(163), PLUM.deep, 1.2, 0.8),
  );
/** From under the jaw down to the hem, as wide as the loaf it is cut for. */
const SHOULDERS: Record<Side, readonly [string, string]> = {
  front: ["M72 111L128 111Q140 122 146.4 138L", "L53.6 138Q60 122 72 111Z"],
  side: ["M84 111H121Q140 122 148.6 136L", "L64.6 142Q71 123 84 111Z"],
};
const toHem = (on: Drape, side: Side) => {
  const [top, back] = SHOULDERS[side],
    hem = [...on.along(HEM)].reverse();
  return `${top}${hem[0].join(" ")}${smooth(hem, false).replace("M", "L")}${back}`;
};
/** The armhole in profile, the shirt's shoulder in it: the sleeve melts into that. */
const ARMHOLE =
  "M100 104Q102 122 99 134L112 142Q126 138 127 126Q127 114 122 104Z";
const waistcoat = (k: Kit, on: Drape, dir: RedesignView) =>
  k.form(
    toHem(on, sideOf(dir)),
    clothFill(k, "quilt", LILAC, [58, 118, 142, 152]),
    quilt(on) +
      fold(k, "q0", on.down(0.8, 122, HEM + 6), 7, LILAC, { depth: 0.6 }) +
      fold(k, "q1", on.down(-0.8, 122, HEM + 6), -7, LILAC, { depth: 0.6 }) +
      line(on.level(HEM - 1), BOUND.base, 4.4) +
      line(on.level(HEM - 1.6), BOUND.light, 1, 0.85) +
      (dir === "up"
        ? ""
        : line(
            smooth(on.down(dir === "left" ? -0.62 : 0, 108, HEM), false),
            BOUND.base,
            3.2,
          )) +
      (dir === "left"
        ? flat(ARMHOLE, YELLOW.base) + line(ARMHOLE, BOUND.base, 3)
        : "") +
      headShade(k, LILAC, SHADE),
  );
/** Splashes of red where the paws have been. */
const SPLASHES = [
  [-0.3, 156, 2],
  [-0.23, 159, 1.1],
  [0.26, 160, 1.7],
  [0.34, 156.6, 1],
] as const;
const apron = (k: Kit, on: Drape, dir: RedesignView) => {
  const strings =
    line(on.level(WAIST), INK, 6) + line(on.level(WAIST), APRON.base, 3.6);
  if (dir === "up") {
    const { x, y } = on.spot(0, WAIST);
    return (
      strings +
      softBow(k, { at: [x, y], size: 0.9, cloth: APRON, edge: APRON.deep })
    );
  }
  const [from, to] = dir === "left" ? [-1, 0.06] : [-0.56, 0.56];
  return (
    k.form(
      on.band(WAIST, 163.4, from, to),
      clothFill(k, "apron", APRON, [66, 148, 134, 164]),
      flat(on.band(WAIST, WAIST + 7, from, to), APRON.deep, 0.4) +
        line(on.level(161, from, to), BOUND.base, 1.6) +
        SPLASHES.map(([u, v, r]) =>
          sewn(
            flat(
              `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`,
              "#e6442c",
            ),
            on.spot(dir === "left" ? u - 0.5 : u, v),
          ),
        ).join(""),
    ) + strings
  );
};
export const dress =
  ({ dir }: TailorView) =>
  (k: Kit) => {
    const side = sideOf(dir),
      on = ROUND[side];
    return trousers(k, on) + waistcoat(k, on, dir) + apron(k, on, dir);
  };
