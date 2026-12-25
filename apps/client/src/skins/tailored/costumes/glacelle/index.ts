import {
  flat,
  group,
  mirrored,
  mirroredPath,
  type Pt,
} from "../../../../champion-redesign/kit";
import { neckRing, soulLock } from "../../props/silver";
import type { Kit, Piece, TailoredCostume, TailorView } from "../../types";
import { feastCap, turban, type Headdress } from "./headdress";
import {
  belt,
  jacket,
  PAST_CUFF,
  skirt,
  sleeveCap,
  type SkirtCut,
} from "./hemp";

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
const sleevesOf = (dir: TailorView["dir"], flare: number) => {
  const cap = sleeveCap(flare);
  const set =
    (piece: Piece, transform: string): Piece =>
    (k) =>
      group(piece(k), transform);
  return dir === "left"
    ? {
        armR: { under: set(nearRoot, FIN.near), over: set(cap, FIN.near) },
        armL: { over: set(cap, FIN.far) },
      }
    : {
        armR: { keep: PAST_CUFF, over: cap },
        armL: {
          keep: mirroredPath(PAST_CUFF),
          over: (k: Kit) => mirrored(cap(k)),
        },
      };
};
/** Rings round the neck, the longest lowest; the soul lock hangs from that one. */
const silver = (dir: TailorView["dir"], rings: number) => (k: Kit) => {
  const side = dir === "left",
    [l, r, mid] = side ? [80, 118, 97] : [77, 123, 100];
  // From behind they lie close together, high on the nape.
  const drop = dir === "up" ? 1.5 : 4.4;
  const run = (i: number): Pt[] => [
    [l - i * 1.2, 109 + i * 2],
    [l + 8 - i, 120 + i * (drop - 1)],
    [mid, (dir === "up" ? 120.6 : 123.6) + i * drop],
    [r - 8 + i, 120 + i * (drop - 1)],
    [r + i * 1.2, 109 + i * 2],
  ];
  const all = Array.from({ length: rings }, (_, i) =>
    neckRing(run(rings - 1 - i), 3.4 - (rings - 1 - i) * 0.1),
  ).join("");
  if (dir === "up") return all;
  return (
    all + soulLock(k, [side ? 88 : 100, 129 + rings * 4], rings > 2 ? 1.12 : 1)
  );
};
/** The torso's art units set in the head's, whose parts are drawn larger. */
const TORSO_ON_HEAD = "matrix(.735 0 0 .735 26.5 37.73)";
interface Direction {
  cut: SkirtCut;
  flare: number;
  rings: number;
  head: Headdress;
}
const costume = ({ cut, flare, rings, head }: Direction): TailoredCostume => ({
  dress({ dir }) {
    const worn = head(dir);
    return {
      ...sleevesOf(dir, flare),
      body: {
        over: (k) =>
          skirt(dir, cut)(k) +
          jacket(dir)(k) +
          belt(dir, dir === "up")(k) +
          (dir === "up" ? silver(dir, rings)(k) : ""),
      },
      flame: worn.flame,
      // The rings lie over the sleeves, and the chin hides where they close.
      head: {
        ...worn.head,
        ...(dir !== "up" && {
          under: (k: Kit) => group(silver(dir, rings)(k), TORSO_ON_HEAD),
        }),
      },
    };
  },
});
/** Closer to today's: a short skirt, one heavy ring, the hair wound in indigo. */
export const GLACELLE_A = costume({
  cut: { front: [62, 138], side: [66, 133], hem: 164, pleats: 11 },
  flare: 0,
  rings: 1,
  head: turban,
});
/** Bolder: feast-day dress. A full bell of pleats, an apron, rings on rings, the tall cap. */
export const GLACELLE_B = costume({
  cut: { front: [48, 152], side: [54, 146], hem: 168, pleats: 15, apron: true },
  flare: 4,
  rings: 3,
  head: feastCap,
});
