import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { plate, rivets } from "../../armor/steel";
import { backCloth, type BackCloth } from "../../back-cloth";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { arcing, GUNMETAL, INK, insulator, RUBBER } from "./iron";

/** From Stage II, a lineman's cape, its hem cut to bolts. */
const CAPE: BackCloth = {
  cloth: RUBBER,
  cut: {
    up: "M78 116Q100 126 122 116Q130 138 136 158L128 157L130 168L118 161L116 172L104 162L100 173L94 163L84 171L82 160L70 167L72 156L64 158Q70 138 78 116Z",
    left: "M100 114Q120 112 128 121Q142 138 154 158L146 156L147 168L137 162L133 171L124 163L117 171L110 165Q101 142 100 114Z",
  },
};
export const cape = (k: Kit, dir: "up" | "left") =>
  backCloth(k, "cape", dir, CAPE);

/**
 * Stage III: the pylon it ran the line from, borne on its back. Two arms of
 * latticed steel reach up and out like horns, glass hung from a bracket on
 * each, and the current leaps from tip to tip over its head.
 */
const beam = (d: string, width: number) =>
  line(d, INK, width + 3.2) +
  line(d, GUNMETAL.base, width) +
  line(d, GUNMETAL.light, width * 0.34, 0.85);
const LATTICE =
  "M120 116L140 116L133 100L153 99L146 82L164 80L156 63L171 60L163 45L174 42L167 27";
const RAILS = "M114 124Q142 92 170 6M128 128Q170 100 172 6";
const arm = (k: Kit, name: string) =>
  // The bracket, and the glass that hangs from it.
  beam("M166 46L190 52M169 26L190 50", 3) +
  insulator(k, `${name}g`, "translate(189 53) scale(.92 -.92)", 2) +
  beam(LATTICE, 2.6) +
  beam(RAILS, 4.4) +
  plate(k, `${name}t`, "M164 22L170 -14L178 22Q171 26 164 22Z", GUNMETAL, {
    span: [165, -4, 177, 22],
    rim: 1.3,
  }) +
  rivets(GUNMETAL, [[171, 17]], 1.7);
const LEAP =
  "M168 -8L152 -18L145 -9L130 -22L121 -12L108 -24L97 -13L84 -23L74 -11L60 -21L52 -10L32 -8";
/** In profile one arm hides the other. */
const NEAR = "translate(122 0) scale(.6 1) translate(-114 0)";
/** What is on its back: the pylon, and in profile the cape. */
export const back =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    (stage < 3
      ? ""
      : dir === "left"
        ? group(arm(k, "an"), NEAR)
        : fromBehindToo(
            dir,
            arcing(LEAP, 3) + arm(k, "ar") + mirrored(arm(k, "al")),
          )) + (dir === "left" ? cape(k, "left") : "");
