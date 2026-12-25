import {
  flat,
  group,
  mirrored,
  mirroredPath,
} from "../../../../champion-redesign/kit";
import { neckRing, soulLock } from "../../props/silver";
import type { Kit, Piece, TailoredCostume, TailorView } from "../../types";
import { turban } from "./headdress";
import { belt, jacket, PAST_CUFF, skirt, sleeveCap } from "./hemp";

/**
 * Glacelle "Sương Sa Pa": a mountain market in the mist. Indigo hemp, batik,
 * cross-stitch and silver on the sea angel, whose tail comes out under a
 * pleated skirt and whose fins come out of stitched sleeves.
 */
/** How each fin is set from the way it is drawn (champion-redesign/plush/glacelle.ts). */
const FIN = {
  near: "translate(-15 2)",
  far: "translate(-12 -9) rotate(-12 121 134)",
};
/**
 * Ice behind the near fin's root in profile: the fin melts away there, over a
 * body of the same ice. Over the jacket, the far sleeve and the body's outline
 * showed through it as smudges.
 */
const nearRoot: Piece = (k) =>
  flat(
    "M127.6 120.4Q141 106.6 160 111V148Q150 152 143 150Q134 149.6 127 145.6Z",
    k.linear(
      "root",
      [138, 0, 160, 0],
      [
        [0, "#a4bccb", 1],
        [0.4, "#c3b0b8", 0.9],
        [1, "#d8a9a4", 0],
      ],
    ),
  );
const sleevesOf = (dir: TailorView["dir"]) => {
  const set =
    (piece: Piece, transform: string): Piece =>
    (k) =>
      group(piece(k), transform);
  return dir === "left"
    ? {
        armR: {
          under: set(nearRoot, FIN.near),
          over: set(sleeveCap, FIN.near),
        },
        armL: { over: set(sleeveCap, FIN.far) },
      }
    : {
        armR: { keep: PAST_CUFF, over: sleeveCap },
        armL: {
          keep: mirroredPath(PAST_CUFF),
          over: (k: Kit) => mirrored(sleeveCap(k)),
        },
      };
};
/** One heavy ring round the neck, and the soul lock that hangs from it. */
const silver = (dir: TailorView["dir"]) => (k: Kit) => {
  const side = dir === "left",
    back = dir === "up",
    [l, r, mid] = side ? [80, 118, 97] : [77, 123, 100];
  const ring = neckRing(
    [
      [l, 109],
      [l + 8, 120],
      [mid, back ? 120.6 : 123.6],
      [r - 8, 120],
      [r, 109],
    ],
    3.4,
  );
  return back ? ring : ring + soulLock(k, [side ? 88 : 100, 133]);
};
/** The torso's art units set in the head's, whose parts are drawn larger. */
const TORSO_ON_HEAD = "matrix(.735 0 0 .735 26.5 37.73)";
/** A short pleated skirt, one heavy ring, the hair wound in indigo. */
export const GLACELLE: TailoredCostume = {
  dress({ dir }) {
    const worn = turban(dir);
    return {
      ...sleevesOf(dir),
      body: {
        over: (k) =>
          skirt(dir)(k) +
          jacket(dir)(k) +
          belt(dir, dir === "up")(k) +
          (dir === "up" ? silver(dir)(k) : ""),
      },
      flame: worn.flame,
      // The rings lie over the sleeves, and the chin hides where they close.
      head: {
        ...worn.head,
        ...(dir !== "up" && {
          under: (k: Kit) => group(silver(dir)(k), TORSO_ON_HEAD),
        }),
      },
    };
  },
};
