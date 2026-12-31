import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { skirt } from "../../alma-mexicana/skirt";
import { sewn, type Drape } from "../../drape";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit, TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { openFront } from "../props/open-front";
import { ribbing } from "../props/ribbing";
import { shirtCollar, tie } from "../props/shirt-collar";
import { heldBooks } from "./books";
import { GOLD, INK, LILAC, PLUM, SHIRT_WHITE, SKIRT, TIE } from "./cloth";

/** Argyle: a row of diamonds round the chest, a fine check laid over them. */
const argyle = (on: Drape, dir: RedesignView) => {
  const c = frontOf(dir),
    us = [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2]
      .map((u) => c + u)
      .filter((u) => Math.abs(u) < 0.96);
  const diamond = "M0 -9.4L6.6 0L0 9.4L-6.6 0Z";
  return us
    .map(
      (u, i) =>
        sewn(
          flat(diamond, i % 2 ? LILAC : PLUM.deep, i % 2 ? 1 : 0.75),
          on.spot(u, 142),
        ) +
        sewn(
          `<path d="M-6.6 -9.4L6.6 9.4M6.6 -9.4L-6.6 9.4" fill="none" stroke="#f6d9ff" stroke-width=".9" stroke-dasharray="2 1.2"/>`,
          on.spot(u, 142),
        ),
    )
    .join("");
};
const vest = (k: Kit, dir: RedesignView) =>
  skirt(k, dir, {
    cloth: SKIRT,
    waist: 146,
    hem: 165,
    flare: 4,
    sewnOn: (_, on) => line(on.level(162), LILAC, 1.6),
  }) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: PLUM,
    ink: INK,
    woven: (_, on) => argyle(on, dir),
    sewnOn: (kit, on) =>
      ribbing(on, PLUM) +
      (dir === "up"
        ? ""
        : openFront(kit, on, dir, {
            cloth: PLUM,
            inside: SHIRT_WHITE,
            gap: [
              [106, 0.42],
              [120, 0.28],
              [133, 0.02],
            ],
            edge: LILAC,
            worn: tie(kit, dir, TIE, 140),
          })),
  }) +
  shirtCollar(k, dir, SHIRT_WHITE);
const SLEEVES = {
  cloth: SHIRT_WHITE,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) =>
    line(hem, SHIRT_WHITE.deep, 5) + line(hem, SHIRT_WHITE.base, 3.4),
} as const;
/** Thin round reading glasses: a rim round each eye, clear of it. */
const glasses = (dir: RedesignView) => {
  if (dir === "up") return "";
  const rim = (x: number, rx: number) =>
    `<ellipse cx="${x}" cy="90" rx="${rx}" ry="16.4" fill="none" stroke="${INK}" stroke-width="4"/>` +
    `<ellipse cx="${x}" cy="90" rx="${rx}" ry="16.4" fill="none" stroke="${GOLD}" stroke-width="2.2"/>`;
  const arm = (d: string) => line(d, INK, 4) + line(d, GOLD, 2.2);
  return dir === "left"
    ? arm("M90 88Q108 84 126 88") + rim(75, 15)
    : arm("M97 88Q100 85.4 103 88") + rim(80.6, 16.4) + rim(119.4, 16.4);
};

/**
 * Mystowl "Library Prefect": an argyle vest over shirt sleeves, reading
 * glasses, and three books in a strap from its wing.
 */
export const MYSTOWL: TailoredCostume = {
  heldOff: true,
  dress: ({ dir }) => {
    const caps = wingCaps(dir, SLEEVES);
    return {
      wings:
        dir === "down"
          ? { over: (k) => caps(k) + heldBooks(k, dir) }
          : dir === "up"
            ? { under: (k) => heldBooks(k, dir), over: caps }
            : { over: caps },
      body: {
        ...(dir === "left" && { under: (k: Kit) => heldBooks(k, dir) }),
        over: (k) => vest(k, dir),
      },
      head: { over: () => glasses(dir) },
    };
  },
};
