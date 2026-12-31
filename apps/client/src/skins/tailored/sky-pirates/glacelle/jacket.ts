import {
  group,
  line,
  mirrored,
  mirroredPath,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, seam, stitches } from "../../folds";
import { cutTo, FRONT } from "../../nova-vanguard/kit/cuts";
import { standCollar } from "../../nova-vanguard/kit/collar";
import { fur } from "../../stars-stripes/props/fur";
import type { Kit, TailoredLayers } from "../../types";
import { FUR, ICE, INK, SAIL, SILVER } from "./cloth";
import { snowflake } from "./snowflake";
import { heldNeedle } from "./needle";

/** A skirt cut from the sail it is mending, under a short jacket. */
const SKIRT = cutTo({ hem: 158, wide: [38, 37], sag: 7 }),
  JACKET = cutTo({ hem: 143, wide: [31, 31], sag: 5 });
const at = (on: Drape, u: number, v: number): Pt => {
  const { x, y } = on.spot(Math.max(-0.99, Math.min(0.99, u)), v);
  return [x, y];
};
const skirt = (k: Kit, dir: RedesignView) => {
  const on = SKIRT.on[dir === "left" ? "side" : "front"];
  return k.form(
    on.band(136, 158),
    clothFill(k, "skirt", SAIL, [66, 138, 134, 158]),
    [-0.8, -0.4, 0.4, 0.8]
      .map((u, i) => fold(k, `skirt${i}`, on.down(u, 144, 166), 5, SAIL))
      .join("") +
      [-0.6, -0.2, 0.2, 0.6]
        .map((u) => seam(on.down(u, 142, 166), SAIL, 1.3))
        .join("") +
      line(on.level(155.6), ICE.deep, 5) +
      line(on.level(155.6), ICE.base, 3.4) +
      stitches(on.level(150.6), ICE.base, 1.4, 3),
  );
};
const piping = (d: string) => line(d, INK, 4) + line(d, SILVER.mid, 2.2);
/** Silver cord from a snowflake on one side to a snowflake on the other. */
const frogging = (on: Drape, c: number) =>
  [120.6, 130, 139.4]
    .map((v) => {
      const cord = smooth(
        [at(on, c - 0.46, v), at(on, c, v + 1), at(on, c + 0.46, v)],
        false,
      );
      return (
        piping(cord) +
        [-0.5, 0.5]
          .filter((u) => Math.abs(c + u) < 0.95)
          .map((u) =>
            sewn(snowflake(4.6, "#ffffff", ICE.deep, 1.5), on.spot(c + u, v)),
          )
          .join("")
      );
    })
    .join("");
export const sailmakersJacket = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir],
    on = JACKET.on[dir === "left" ? "side" : "front"];
  return (
    skirt(k, dir) +
    garment(k, dir, {
      cut: JACKET,
      cloth: ICE,
      ink: INK,
      sewnOn: () =>
        dir === "up"
          ? sewn(snowflake(10, "#ffffff", ICE.deep, 2.2), on.spot(0, 128)) +
            piping(smooth(on.down(-0.62, 112, 146), false)) +
            piping(smooth(on.down(0.62, 112, 146), false))
          : seam(on.down(c, 112, 150), ICE, 2) + frogging(on, c),
    }) +
    fur(on.level(143.4), 6.4, FUR) +
    standCollar(k, dir, {
      cloth: ICE,
      lining: ICE.deep,
      tall: 9,
      gap: 5,
    }) +
    // A fur collar laid over it.
    fur(
      {
        down: "M72 113Q84 121.6 100 123.4Q116 121.6 128 113",
        left: "M75 113Q82 120.6 95 122.6Q113 121 125 113",
        up: "M72 113Q84 119.6 100 120.8Q116 119.6 128 113",
      }[dir],
      7,
      FUR,
    )
  );
};
/** A short sleeve over the root of a fin, on the viewer's right. */
const CAP = {
  shape:
    "M112 110Q124 105.6 131 109Q137 114 138.4 126Q138.6 138 130 149.6Q124 147.6 121 138.6Q115 124 112 110Z",
  outline:
    "M112 110Q124 105.6 131 109Q137 114 138.4 126Q138.6 138 130 149.6Q124 147.6 121 138.6",
  hem: "M131.4 109.6Q137 114 138 126Q138 138 130.4 148.4",
};
const PAST_CAP = "M127 60L260 60L260 210L127 210Z";
const finCap = (k: Kit) =>
  k.form(CAP.shape, clothFill(k, "fincap", ICE, [118, 108, 140, 148]), "", {
    outline: CAP.outline,
  }) + fur(CAP.hem, 6, FUR);
/** How each fin is set in profile (champion-redesign/plush/glacelle.ts). */
const FIN = {
  near: "translate(-15 2)",
  far: "translate(-12 -9) rotate(-12 121 134)",
};
export const finSleeves = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? {
        armR: { over: (k) => group(finCap(k), FIN.near) },
        armL: { over: (k) => group(finCap(k), FIN.far) },
      }
    : {
        armR: {
          keep: PAST_CAP,
          ...(dir === "up" && { under: heldNeedle(dir) }),
          over: finCap,
        },
        armL: {
          keep: mirroredPath(PAST_CAP),
          over: (k) =>
            mirrored(finCap(k)) + (dir === "down" ? heldNeedle(dir)(k) : ""),
        },
      };
