import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { plate, rune } from "../../armor/steel";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { cloak } from "./armor";
import { blade, DUSK, INK, NIGHT, star } from "./steel";

/**
 * Hush, its bow, slung across its back: two great blade feathers for limbs and
 * a string nobody has ever heard. The quiver hangs the other way.
 */
const limb = (k: Kit, name: string) =>
  plate(
    k,
    name,
    "M-4 -8Q-19 -30 -14 -54Q-10 -76 7 -90Q17 -96 25 -92Q14 -88 9 -78Q-1 -60 -1 -44Q-1 -24 5 -8Z",
    DUSK,
    {
      span: [-14, -70, 8, -40],
      rim: 1.5,
      inner:
        line(
          "M-8 -26L-1 -30M-9.6 -40L-1 -44M-7.6 -55L1 -58M-2 -69L6 -71",
          DUSK.deep,
          2,
        ) + rune(DUSK, "M-6 -22Q-10 -46 -2 -64Q2 -74 9 -81", 1.1),
    },
  );
const bow = (k: Kit) =>
  group(
    line("M23 -91V91", INK, 3.4) +
      line("M23 -91V91", DUSK.hot, 1.5) +
      limb(k, "bu") +
      group(limb(k, "bd"), "scale(1 -1)") +
      plate(
        k,
        "grip",
        "M-6 -12Q-2 -9 5 -12Q8 0 5 12Q-2 9 -6 12Q-9 0 -6 -12Z",
        DUSK,
        {
          span: [-6, -10, 6, 10],
          rim: 1.2,
        },
      ),
    "translate(108 92) rotate(38)",
  );
const quiver = (k: Kit) =>
  group(
    [-7, 0, 7]
      .map((x, i) =>
        blade(k, `ar${i}`, {
          at: [x, -20],
          turn: 180 + x * 1.6,
          long: 34 - Math.abs(x),
          half: 5,
        }),
      )
      .join("") +
      plate(k, "quiver", "M-13 -26H13L9 34Q0 39 -9 34Z", DUSK, {
        span: [-12, -20, 12, 20],
        rim: 1.5,
        inner:
          line("M-14 -14H14M-12 22H12", NIGHT.base, 6) +
          line("M-14 -14H14M-12 22H12", DUSK.rune, 1.2),
      }) +
      star(0, 4, 5),
    "translate(78 118) rotate(-34)",
  );

/** Stage III: a lyrebird's tail in steel, stars on its fine feathers. */
const PLUME =
  "M104 154Q152 140 168 106Q178 78 164 50Q156 24 176 9Q190 1 204 12Q192 15 191 27Q192 38 199 53Q212 90 190 126Q164 164 108 172Z";
const BARS =
  "M146 141Q158 148 165 157M162 122Q176 127 188 134M171 102Q186 103 202 107M173 80Q188 77 204 80M166 57Q180 51 199 54M165 33Q177 29 190 32";
const FINE = [
  { d: "M112 150Q142 104 134 16", tip: [134, 10] },
  { d: "M104 150Q120 90 112 2", tip: [112, -3] },
] as const;
const lyre = (k: Kit, name: string) =>
  FINE.map(
    ({ d, tip: [x, y] }) =>
      line(d, INK, 5.4) + line(d, DUSK.light, 2.6) + star(x, y, 6.4),
  ).join("") +
  plate(k, name, PLUME, DUSK, {
    span: [150, 40, 200, 110],
    rim: 1.7,
    inner:
      line(BARS, INK, 6) + line(BARS, DUSK.rune, 3) + line(BARS, DUSK.hot, 1),
  });
const onBack = (k: Kit, stage: number) =>
  (stage < 3 ? "" : lyre(k, "pr") + mirrored(lyre(k, "pl"))) +
  quiver(k) +
  bow(k);
export const back =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? (stage < 3
          ? ""
          : group(
              lyre(k, "pn"),
              "translate(120 0) scale(.62 1) translate(-108 0)",
            )) +
        group(
          quiver(k) + bow(k),
          "translate(126 7) scale(.5 .93) translate(-100 0)",
        ) +
        (stage > 1 ? cloak(k, "left") : "")
      : fromBehindToo(dir, onBack(k, stage));
