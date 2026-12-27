import type { CharacterId } from "@arena/shared";
import { antennaRoots } from "./antenna-hang";
import { overEar } from "./band-round-ear";
import { holdingPaw } from "./arm-seat";
import { tiedRound } from "./head-stretch";
import { sideKnot, turnedRound } from "./one-side";
import {
  DESIGNS,
  backUnder,
  torso,
  type Design,
  type Kit,
} from "./modern-designs";
import { redesignOf } from "../champion-redesign/registry";
import {
  lanternSpot,
  malletHead,
  poleInHand,
  putInMalletPaw,
} from "./legend-details";
import { backLoop } from "./pole-loop";
import { hatOn, skullTop, wrapBand, wrapBandLine } from "./head-fit";

/**
 * Arirang (Legendary): Korean heritage. Every figure wears hanbok of its
 * own story (a jeogori tied with its long otgoreum ribbon, a durumagi, a
 * dobok, a haenyeo's diving suit...), closed left over right, with a white
 * dongjeong collar strip, a pattern of its own (saekdong rainbow stripes,
 * lattice windows, cloud scrolls, roof tiles), headwear of its trade (a
 * gat, a sangmo, a jobawi, a hwagwan) and a prop of its story. Gold edges
 * every garment (the Legendary trim in modern-fashion.ts) and a gold
 * norigae knot closes the collar. Nothing covers the eyes
 * (costume-fit.spec.ts). No flags, national emblems or written words.
 */
const GOLD = "#f2c14e",
  GOLD_D = "#b8823a",
  RED = "#d8323a",
  BLUE = "#2f5fb8",
  YELLOW = "#ffd23a",
  GREEN = "#3aa86a",
  PINK = "#ff8ab8",
  WHITE = "#f7f4ee",
  BLACK = "#24222c",
  JADE = "#5fb8a0",
  WOOD = "#a8743a",
  WOOD_D = "#6e4520",
  STONE = "#8a8a8a",
  STONE_D = "#5a5a5e";
/** Saekdong: the rainbow of stripes on a child's festive sleeves. */
const SAEKDONG = [RED, YELLOW, GREEN, BLUE, PINK, WHITE];

const f = (v: number) => +v.toFixed(1);
const cx = (k: Kit) => k.C + k.side * 3;
const hx = (k: Kit) => k.hx + k.side * 2;
const glint = (
  k: Kit,
  x: number,
  y: number,
  r: number,
  i: number,
  c = "#ffffff",
) => k.lume("twinkle", k.path(k.star(x, y, r, 4, 0.3), c, "none", 0), i, c);

// ---- Hanbok pieces.
/**
 * The jeogori's collar (git) with its white dongjeong strip, left over right,
 * and the long otgoreum ribbon tied in a bow on the wearer's right breast
 * (the viewer's left), its two tails falling. In profile one band; behind,
 * the band round the neck.
 */
function git(k: Kit, band: string, ribbon: string, tails = 18) {
  if (k.back)
    return (
      k.path(
        `M${k.C - 11} ${k.T - 2}Q${k.C} ${k.T + 4} ${k.C + 11} ${k.T - 2}L${k.C + 8} ${k.T - 5}Q${k.C} ${k.T} ${k.C - 8} ${k.T - 5}Z`,
        band,
        k.ink,
        0.8,
      ) +
      k.line(
        `M${k.C - 9} ${k.T - 3}Q${k.C} ${k.T + 2} ${k.C + 9} ${k.T - 3}`,
        WHITE,
        1.2,
      )
    );
  const c = cx(k);
  if (k.side) {
    const s = k.side;
    return (
      k.path(
        `M${c - s * 8} ${k.T - 3}L${c + s * 7} ${k.T + 14}L${c + s * 3} ${k.T + 16}L${c - s * 12} ${k.T - 1}Z`,
        band,
        k.ink,
        0.8,
      ) +
      k.line(`M${c - s * 9} ${k.T - 3}L${c + s * 5} ${k.T + 13}`, WHITE, 1.1) +
      k.path(
        `M${c + s * 6} ${k.T + 15}q${s * 5} -4 ${s * 6} 1q${-s * 3} 3 ${-s * 6} -1Z`,
        ribbon,
        k.ink,
        0.5,
      ) +
      k.path(
        `M${c + s * 6} ${k.T + 15}l${s * 2} ${tails}l${s * 3} -1Z`,
        ribbon,
        k.ink,
        0.5,
      )
    );
  }
  return (
    k.path(
      `M${c - 13} ${k.T - 3}L${c + 2} ${k.T + 12}L${c + 6} ${k.T + 10}L${c - 9} ${k.T - 4}Z`,
      band,
      k.ink,
      0.7,
    ) +
    k.path(
      `M${c + 13} ${k.T - 3}L${c - 6} ${k.T + 18}L${c - 10} ${k.T + 16}L${c + 9} ${k.T - 4}Z`,
      band,
      k.ink,
      0.8,
    ) +
    k.line(`M${c + 12} ${k.T - 3}L${c - 6} ${k.T + 16}`, WHITE, 1.2) +
    // The otgoreum: a bow and two long tails.
    k.path(
      `M${c - 7} ${k.T + 17}q-7 -5 -8 1q4 3 8 -1Zm0 0q5 -6 8 -1q-4 4 -8 1Z`,
      ribbon,
      k.ink,
      0.5,
    ) +
    k.path(
      `M${c - 7} ${k.T + 17}L${c - 10} ${k.T + 17 + tails}L${c - 7} ${k.T + 16 + tails}Z`,
      ribbon,
      k.ink,
      0.5,
    ) +
    k.path(
      `M${c - 7} ${k.T + 17}L${c - 3} ${k.T + 14 + tails}L${c - 1} ${k.T + 16 + tails}Z`,
      ribbon,
      k.ink,
      0.5,
    )
  );
}
/** A high chima (skirt) from just under the arms: pleats to the hem. */
const chima = (k: Kit, fill: string, y0 = k.T + 14) =>
  k.rect(k.L - 2, y0, k.R - k.L + 4, k.B + k.hem - y0 + 6, 0, fill, "none", 0) +
  k.line(
    Array.from(
      { length: 6 },
      (_, i) =>
        `M${f(k.L + 3 + i * ((k.R - k.L - 6) / 5))} ${y0 + 3}L${f(k.L + 2 + i * ((k.R - k.L - 4) / 5))} ${k.B + k.hem + 4}`,
    ).join(""),
    "#00000033",
    0.7,
  );
/** Saekdong stripes across a band of the garment, y0 to y1 (sleeves, a vest). */
const saekdong = (k: Kit, x0: number, x1: number, y0: number, y1: number) => {
  const h = (y1 - y0) / SAEKDONG.length;
  return SAEKDONG.map((c, i) =>
    k.rect(x0, y0 + i * h, x1 - x0, h + 0.2, 0, c, "none", 0),
  ).join("");
};
/** A cloud scroll (gureum), the Korean cloud of good luck. */
/**
 * A kimchi maker's red rubber glove pulled over the paw at (x, y), its three
 * fingers `way` (1: to the right), its rolled hem at the wrist.
 */
const rubberGlove = (k: Kit, x: number, y: number, way: number) =>
  `<g data-glove="1" transform="translate(${f(x)} ${f(y)}) scale(${way} 1)">` +
  k.path(
    "M-6 -6.4Q0 -8.4 5 -6.6Q9.4 -5.8 9 -3Q11 -1.6 9.8 .8Q10.4 4.4 6.4 5Q0 8 -6 6Q-8 0 -6 -6.4Z",
    RED,
    k.ink,
    0.9,
  ) +
  k.path("M9 -3L4.4 -2.4M9.8 .8L4.8 1.6", "none", k.ink, 0.8) +
  k.line("M-2.6 -4.8Q1 -5.8 4 -4.8", "#ff9a94", 1.3) +
  k.path(
    "M-7.6 -6.8Q-4.6 -8 -4.4 -5.6Q-6 0 -4.4 5.4Q-4.8 7.6 -7.4 6.6Q-9.4 0 -7.6 -6.8Z",
    RED,
    k.ink,
    0.8,
  ) +
  "</g>";
const cloudScroll = (k: Kit, x: number, y: number, r: number, c: string) =>
  k.line(
    `M${x - r * 2} ${y}q${r * 0.4} ${-r} ${r} ${-r * 0.4}q${r * 0.2} ${-r * 0.9} ${r} ${-r * 0.4}q${r * 0.8} ${-r * 0.6} ${r} ${r * 0.4}q${-r * 0.4} ${r * 0.4} ${-r * 0.6} 0`,
    c,
    0.9,
  );
/**
 * A gat: the scholar's tall crown and broad brim of fine horsehair. It is
 * worn on the crown of the head, over the topknot: its opening is the
 * head's own width up there (hatOn), so the brim rings the top of the head
 * and no dome shows above it, in any view. `w` is how far the brim reaches
 * past the crown, `h` the crown's height.
 */
const gatHat = (k: Kit, w = 27, h = 20) =>
  hatOn(k, {
    depth: 4.5,
    rise: h,
    taper: 0.74,
    round: 2.5,
    brim: w,
    tilt: k.side ? 0.11 : 0.15,
  });
/** What a gat's string ends in: a small amber bead over a larger one. */
const stringEnd = (k: Kit, x: number, y: number) =>
  k.circle(x, y, 1.7, "#e8d0a0", k.ink, 0.8) +
  k.circle(x + 0.4, y + 4.4, 3, "#d08a3a", k.ink, 1) +
  k.circle(x - 0.5, y + 3.5, 0.9, "#ffe6b8");
function gat(k: Kit, w = 27, h = 20, c = BLACK) {
  const hat = gatHat(k, w, h);
  // Where the bead string leaves the brim. A redesigned head is wider: past
  // its edge in front, behind the eye in profile.
  const redesigned = !!redesignOf(k.id);
  const from = redesigned ? (k.side ? 0 : 0.84) : 0.6;
  const endX = hat.x - hat.brimR * (from - (redesigned && !k.side ? 0 : 0.08)),
    endY = hat.y + 40;
  // The brim: dark and see-through, its rim catching light.
  return (
    hat.wrap(
      `<path d="${hat.brim}" fill="${c}" fill-opacity=".62" stroke="${k.ink}" stroke-width="1.1"/>` +
        `<path d="${hat.brimAt(0.93)}" fill="none" stroke="#8a88a0" stroke-width=".8"/>` +
        k.path(hat.crown, c, k.ink, 0.9) +
        k.line(hat.ring(4, -0.96, 0.96), "#5a5868", 1.6),
    ) +
    // The bead string (gatkkeun) under the brim, outside the face.
    (k.back
      ? ""
      : hat.drape(
          k.line(
            `M${f(hat.x - hat.brimR * from)} ${f(hat.y + 3)}Q${f(hat.x - hat.brimR * (from + 0.12))} ${f(hat.y + 22)} ${f(endX)} ${f(endY)}`,
            "#e8d0a0",
            1,
          ) + (redesigned ? stringEnd(k, endX, endY) : ""),
        ))
  );
}
/** A norigae: the hanging ornament, a knot, a jewel and a tassel that sways in light. */
const norigae = (
  k: Kit,
  x: number,
  y: number,
  jewel: string,
  tassel: string,
  i = 3,
) =>
  k.path(`M${x} ${y}l-2.4 2.4l2.4 2.4l2.4 -2.4Z`, RED, k.ink, 0.4) +
  k.lume("pulse", k.circle(x, y + 7, 2.6, jewel, GOLD_D, 0.5), i, jewel) +
  k.path(
    `M${x - 2} ${y + 10}H${x + 2}L${x + 3} ${y + 20}H${x - 3}Z`,
    tassel,
    k.ink,
    0.4,
  );

/** The Buchaechum dancer's great fan of peonies, open round (x, y). */
function peonyFan(k: Kit, x: number, y: number) {
  const ribs = [0, 1, 2, 3, 4, 5, 6]
    .map((i) => {
      const a = -Math.PI + 0.25 + (i / 6) * (Math.PI - 0.5);
      return k.line(
        `M${x} ${y + 14}L${f(x + Math.cos(a) * 24)} ${f(y + 14 + Math.sin(a) * 24)}`,
        "#c8a060",
        0.6,
      );
    })
    .join("");
  return (
    k.path(
      `M${x} ${y + 14}L${x - 24} ${y + 10}A24 24 0 0 1 ${x + 24} ${y + 10}Z`,
      "#ffd0e0",
      k.ink,
      0.8,
    ) +
    ribs +
    k.path(
      `M${x - 24} ${y + 10}A24 24 0 0 1 ${x + 24} ${y + 10}`,
      "none",
      "#ff6a9a",
      3.4,
    ) +
    k.lume(
      "pulse",
      k.circle(x - 6, y - 2, 4, "#ff4a7a", k.ink, 0.5) +
        k.circle(x + 7, y + 1, 3, "#ff8ab0", k.ink, 0.4),
      4,
      "#ff8ab0",
    )
  );
}
/** That fan on a slim handle, its foot in a paw at (x, 155), upright. */
const fanOnHandle = (k: Kit, x: number) =>
  `<g transform="rotate(6 ${x} 155)">` +
  k.rect(x - 2.2, 96, 4.4, 59, 2, "#c8a060", k.ink, 1) +
  peonyFan(k, x, 85) +
  k.circle(x, 99, 2.6, GOLD, k.ink, 0.8) +
  "</g>";

export const HAN: Record<CharacterId, Design> = {
  // Sangmo, the farmers' band dancer: white hanbok with the three-coloured
  // sashes crossed over the chest, a small kkwaenggwari gong at the hip
  // that rings with light, and the sangmo hat whose long ribbon streams in
  // a whirl of light above the head.
  voltkit(k) {
    const sash = (c: string, d: string) => k.line(d, c, 3);
    if (k.back)
      backUnder(
        k,
        WHITE,
        sash(RED, `M${k.L} ${k.T + 4}L${k.R} ${k.B - 6}`) +
          sash(BLUE, `M${k.R} ${k.T + 4}L${k.L} ${k.B - 6}`) +
          sash(YELLOW, `M${k.L - 2} ${k.B - 12}H${k.R + 2}`),
      );
    else {
      const c = cx(k);
      k.put(
        "body",
        torso(
          k,
          WHITE,
          (k.side
            ? sash(RED, `M${k.L} ${k.T + 2}L${k.R} ${k.B - 8}`)
            : sash(RED, `M${k.L} ${k.T + 2}L${k.R} ${k.B - 8}`) +
              sash(BLUE, `M${k.R} ${k.T + 2}L${k.L} ${k.B - 8}`)) +
            sash(YELLOW, `M${k.L - 2} ${k.B - 12}H${k.R + 2}`) +
            git(k, BLUE, RED, 12),
        ),
      );
      const gx = k.side ? c + k.side * 12 : k.R + 1,
        gy = k.B - 6;
      k.put(
        "body",
        k.lume(
          "pulse",
          k.circle(gx, gy, 6.4, GOLD, GOLD_D, 0.8),
          1,
          "#fff3a8",
        ) +
          k.circle(gx, gy, 3.6, "none", GOLD_D, 0.6) +
          glint(k, gx - 2, gy - 2, 1.4, 2),
      );
    }
    // The sangmo: a black felt cap, a gold disc on top and a long white
    // ribbon whirling round in a loop, lit in a run.
    const x = hx(k),
      y = k.ht + 8;
    const loop = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return [x + Math.cos(a) * 34, y - 30 + Math.sin(a) * 9];
    });
    const ribbon = k.path(
      `M${x} ${y - 14}Q${x + 14} ${y - 26} ${loop[0][0]} ${loop[0][1]}` +
        loop
          .slice(1)
          .map(([px, py]) => `L${f(px)} ${f(py)}`)
          .join("") +
        "Z",
      "none",
      "#ffffff",
      2.6,
    );
    const whirl =
      ribbon +
      loop
        .map(([px, py], i) =>
          k.lume(
            "chase",
            k.circle(px, py, 1.3, "#bfe9ff", "none", 0),
            i,
            "#bfe9ff",
          ),
        )
        .join("");
    const apart = !!redesignOf(k.id) && !!k.side;
    k.put(
      "flame",
      k.path(
        `M${x - 22} ${y + 2}Q${x - 22} ${y - 14} ${x} ${y - 15}Q${x + 22} ${y - 14} ${x + 22} ${y + 2}Q${x} ${y - 4} ${x - 22} ${y + 2}Z`,
        BLACK,
        k.ink,
        0.8,
      ) +
        k.circle(x, y - 15, 3.4, GOLD, GOLD_D, 0.6) +
        (apart ? "" : whirl),
    );
    // It stands up off the hat: over an ear that is over the hat.
    if (apart) k.put("flame", overEar(whirl));
  },
  // Hwarang, the flower youth of Silla: a crimson durumagi over a jade
  // jeogori, a gold belt hung with leaf dangles that flicker, a flower in
  // the hair; its own flame crest kept.
  cindrake(k) {
    const robe = "#a8322c";
    const dangles = (y: number) =>
      Array.from({ length: 6 }, (_, i) => {
        const x = k.L + 4 + i * ((k.R - k.L - 8) / 5);
        return (
          k.line(`M${f(x)} ${y}v5`, GOLD, 0.7) +
          k.lume(
            "chase",
            k.path(
              `M${f(x)} ${y + 5}l-1.6 2.4l1.6 2.4l1.6 -2.4Z`,
              GOLD,
              GOLD_D,
              0.3,
            ),
            i,
            "#fff3a8",
          )
        );
      }).join("");
    const belt =
      k.rect(k.L - 2, k.B - 16, k.R - k.L + 4, 5, 0, GOLD, GOLD_D, 0.6) +
      k.line(
        Array.from(
          { length: 6 },
          (_, i) =>
            `M${f(k.L + 2 + i * ((k.R - k.L - 4) / 5))} ${k.B - 15.5}v4`,
        ).join(""),
        GOLD_D,
        0.6,
      );
    if (k.back)
      backUnder(
        k,
        robe,
        belt + dangles(k.B - 11) + cloudScroll(k, k.C, k.T + 18, 5, GOLD),
      );
    else
      k.put(
        "body",
        torso(
          k,
          robe,
          k.rect(k.L + 6, k.T, k.R - k.L - 12, 20, 0, JADE, "none", 0) +
            git(k, JADE, GOLD, 10) +
            belt +
            dangles(k.B - 11),
        ),
      );
    const x = hx(k) + (k.side ? -k.side * 16 : -24),
      y = k.ht + 18;
    k.put(
      "flame",
      [0, 1, 2, 3, 4]
        .map((i) => {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          return k.circle(
            x + Math.cos(a) * 3.4,
            y + Math.sin(a) * 3.4,
            3,
            PINK,
            k.ink,
            0.4,
          );
        })
        .join("") +
        k.lume("pulse", k.circle(x, y, 2, YELLOW, "none", 0), 0, "#fff3a8"),
    );
  },
  // Haenyeo, a Jeju sea diver: a black diving suit with white trim, goggles
  // pushed up on the brow whose lenses catch the light, an orange float
  // (tewak) with its net bag slung behind, and a shell that glints at the
  // belt.
  tidefin(k) {
    const suit = "#22242e";
    const trim = k.line(
      `M${k.L} ${k.T + 6}H${k.R}M${k.L} ${k.B - 6}H${k.R}`,
      WHITE,
      1.4,
    );
    if (k.back) backUnder(k, suit, trim);
    else {
      k.put(
        "body",
        torso(
          k,
          suit,
          trim + k.line(`M${cx(k)} ${k.T}V${k.B}`, "#3a3c48", 1.2),
        ),
      );
      const sx = cx(k) + (k.side ? k.side * 8 : 10),
        sy = k.B - 10;
      k.put(
        "body",
        k.lume(
          "pulse",
          k.path(
            `M${sx - 4} ${sy + 2}Q${sx} ${sy - 6} ${sx + 4} ${sy + 2}Z`,
            "#ffd0e0",
            k.ink,
            0.5,
          ),
          2,
          "#ffe0ea",
        ) +
          k.line(
            `M${sx} ${sy - 3}V${sy + 2}M${sx - 2} ${sy - 1}l1 3M${sx + 2} ${sy - 1}l-1 3`,
            "#d88aa0",
            0.4,
          ),
      );
    }
    // The float and its net on a stick in the paw, where its fin-blade was
    // (legend-details.ts poleInHand).
    poleInHand(
      k,
      "float",
      (px, py) =>
        k.lume(
          "pulse",
          k.circle(px, py + 4, 9, "#ff8a2a", k.ink, 0.8),
          3,
          "#ffb36a",
        ) +
        k.line(`M${px - 9} ${py + 4}H${px + 9}`, "#c85a1a", 0.8) +
        k.path(
          `M${px - 6} ${py + 12}L${px + 6} ${py + 12}L${px + 3} ${py + 26}L${px - 3} ${py + 26}Z`,
          "none",
          "#3aa8a0",
          0.7,
        ) +
        k.line(
          `M${px - 5} ${py + 16}H${px + 5}M${px - 4} ${py + 20}H${px + 4}`,
          "#3aa8a0",
          0.5,
        ),
      suit,
    );
    // Goggles up on the brow: a strap and an oval mask of glass.
    // The strap wraps the head, meeting its outline on both sides.
    const x = hx(k),
      y = k.ht + 16;
    k.put(
      "flame",
      wrapBand(k, y - 2, 4, suit, k.ink, 0.7) +
        (k.back
          ? ""
          : `<ellipse cx="${x + (k.side ? k.side * 12 : 0)}" cy="${y - 2}" rx="${k.side ? 9 : 16}" ry="7" fill="#9adcf0" fill-opacity=".85" stroke="${BLACK}" stroke-width="2"/>` +
            glint(k, x + (k.side ? k.side * 10 : -6), y - 4, 1.8, 0)),
    );
  },
  // Taekwondo: a white dobok with its black V collar, a black belt whose
  // knot glows, and a red headband with its tails flying.
  auralynx(k) {
    const dobok = WHITE;
    if (k.back)
      backUnder(
        k,
        dobok,
        k.rect(k.L - 2, k.B - 16, k.R - k.L + 4, 5, 0, BLACK, k.ink, 0.5),
      );
    else {
      const c = cx(k);
      k.put(
        "body",
        torso(
          k,
          dobok,
          (k.side
            ? k.path(
                `M${c - k.side * 8} ${k.T - 3}L${c + k.side * 6} ${k.T + 18}L${c + k.side * 2} ${k.T + 19}L${c - k.side * 12} ${k.T - 1}Z`,
                BLACK,
                k.ink,
                0.6,
              )
            : k.path(
                `M${c - 13} ${k.T - 3}L${c} ${k.T + 18}L${c + 13} ${k.T - 3}L${c + 9} ${k.T - 3}L${c} ${k.T + 12}L${c - 9} ${k.T - 3}Z`,
                BLACK,
                k.ink,
                0.6,
              )) +
            k.rect(k.L - 2, k.B - 16, k.R - k.L + 4, 5, 0, BLACK, k.ink, 0.5),
        ),
      );
      k.put(
        "body",
        k.lume(
          "pulse",
          k.path(`M${c} ${k.B - 13.5}l-5 -2v5Zm0 0l5 -2v5Z`, BLACK, GOLD, 0.6) +
            k.path(
              `M${c - 1} ${k.B - 12}l-4 9h3ZM${c + 1} ${k.B - 12}l4 9h-3Z`,
              BLACK,
              GOLD,
              0.5,
            ),
          1,
          "#fff3a8",
        ),
      );
    }
    const x = hx(k),
      y = k.ht + 20,
      w = k.side ? 34 : 40;
    const { x: at, s } = sideKnot(k, x, { front: w - 4, behind: w * 0.9 }),
      tied = tiedRound(k, y + 4, [x - w, x + w]),
      kx = tied.at(at);
    k.put(
      "flame",
      tied.fit(
        k.path(
          `M${x - w} ${y + 2}Q${x} ${y - 7} ${x + w} ${y + 2}L${x + w - 1} ${y + 7}Q${x} ${y - 2} ${x - w + 1} ${y + 7}Z`,
          RED,
          k.ink,
          0.8,
        ),
      ) +
        k.path(
          `M${kx} ${y + 3}q${s * 10} 2 ${s * 18} 12q${-s * 8} -4 ${-s * 18} -12Z`,
          RED,
          k.ink,
          0.6,
        ) +
        k.path(
          `M${kx} ${y + 3}q${s * 12} -4 ${s * 20} 0q${-s * 9} 3 ${-s * 20} 0Z`,
          RED,
          k.ink,
          0.6,
        ),
    );
  },
  // Cheongsachorong, the blue-and-red silk lantern: a jade jeogori over a
  // deep-blue chima, the otgoreum in red, a lantern of blue and red silk
  // on each antenna glowing within, and cloud scrolls in gold.
  lumoth(k) {
    if (k.back)
      backUnder(
        k,
        "#2a3a8a",
        chima(k, "#2a3a8a", k.T + 10) +
          cloudScroll(k, k.C, k.B + k.hem - 8, 4, GOLD),
      );
    else
      k.put(
        "body",
        torso(
          k,
          "#2a3a8a",
          chima(k, "#2a3a8a", k.T + 12) +
            k.rect(k.L - 2, k.T - 2, k.R - k.L + 4, 14, 0, JADE, "none", 0) +
            git(k, "#2a6a5a", RED, 14) +
            cloudScroll(k, cx(k) + 6, k.B + k.hem - 6, 4, GOLD),
        ),
      );
    const lantern = (x: number, y: number, i: number) =>
      k.line(`M${x} ${y - 10}V${y - 7}`, GOLD, 0.8) +
      k.rect(x - 4.4, y - 7, 8.8, 4, 0.6, GOLD, GOLD_D, 0.4) +
      k.lume(
        "pulse",
        k.rect(x - 5, y - 3, 10, 6, 1, "#3a5ad0", k.ink, 0.5) +
          k.rect(x - 5, y + 3, 10, 6, 1, "#e0403a", k.ink, 0.5),
        i,
        "#ffd27a",
      ) +
      k.line(
        `M${x - 2} ${y + 9}v5M${x} ${y + 9}v6M${x + 2} ${y + 9}v5`,
        RED,
        0.8,
      );
    k.put(
      "flame",
      antennaRoots(k, k.ht - 4)
        .map(([x, y], i) => lantern(x, y, i))
        .join(""),
    );
  },
  // Seonbi, the Joseon scholar: a jade dopo robe tied with a blue cord, a
  // black gat with its bead string, and a brush and a scroll whose words
  // are a glowing line of ink (no letters).
  mystowl(k) {
    const robe = "#cfe8dc";
    if (k.back)
      backUnder(k, robe, k.line(`M${k.L} ${k.B - 14}H${k.R}`, BLUE, 2));
    else {
      k.put(
        "body",
        torso(
          k,
          robe,
          git(k, "#2a4a3a", BLUE, 16) +
            k.line(`M${k.L - 2} ${k.B - 14}H${k.R + 2}`, BLUE, 2),
        ),
      );
      const sx = cx(k) + (k.side ? k.side * 6 : 10),
        sy = k.T + 22;
      k.put(
        "body",
        k.rect(sx - 3, sy - 8, 6, 18, 1.4, "#f4ead2", k.ink, 0.5) +
          k.rect(sx - 4, sy - 9, 8, 2.4, 1, WOOD, k.ink, 0.4) +
          k.rect(sx - 4, sy + 9, 8, 2.4, 1, WOOD, k.ink, 0.4) +
          k.lume(
            "pulse",
            k.line(`M${sx} ${sy - 5}q1 3 0 5q-1 3 0 6`, "#3a2a6a", 1.1),
            2,
            "#b8a8ff",
          ),
      );
    }
    k.put("flame", gat(k, 29, 22));
  },
  // Dol Hareubang, the stone grandfather of Jeju: a robe of grey stone
  // speckled with pores, a domed stone hat, both paws resting on a round
  // belly band, and moss on the stone that glows faintly.
  terradon(k) {
    const pores = (y0: number, y1: number) => {
      let out = "";
      for (let y = y0, i = 0; y < y1; y += 6, i++)
        for (let x = k.L + 2 + (i % 2) * 4; x < k.R; x += 8)
          out += k.circle(x, y, 0.9, STONE_D, "none", 0);
      return out;
    };
    if (k.back) backUnder(k, STONE, pores(k.T + 4, k.B));
    else {
      k.put(
        "body",
        torso(
          k,
          STONE,
          pores(k.T + 4, k.B) +
            k.path(
              `M${k.L} ${k.B - 18}Q${cx(k)} ${k.B - 12} ${k.R} ${k.B - 18}`,
              "none",
              STONE_D,
              2.2,
            ),
        ),
      );
      k.put(
        "body",
        [0, 1, 2]
          .map((i) =>
            k.lume(
              "blink",
              k.circle(
                k.L + 6 + i * 9,
                k.B - 4 - (i % 2) * 3,
                1.6,
                "#9ae07a",
                "none",
                0,
              ),
              i,
              "#9ae07a",
            ),
          )
          .join(""),
      );
    }
    // The domed stone hat, worn: its thick rim rings the head, its dome
    // covers the skull (hatOn).
    const hat = hatOn(k, {
      depth: 8.5,
      rise: 24,
      taper: 0.7,
      round: 12,
      brim: 6,
    });
    k.put(
      "flame",
      hat.wrap(
        `<g transform="translate(0 3.2)">${k.path(hat.brim, STONE_D, k.ink, 0.8)}</g>` +
          k.path(hat.brim, "#6c6c70", k.ink, 0.8) +
          k.path(hat.crown, STONE, k.ink, 0.9) +
          (
            [
              [14, -0.45],
              [9, 0.4],
              [19, -0.1],
            ] as const
          )
            .map(([h, u]) => {
              const [px, py] = hat.on(h, u);
              return k.circle(px, py, 1.2, STONE_D, "none", 0);
            })
            .join("") +
          k.lume(
            "blink",
            k.circle(...hat.on(16, 0.55), 1.6, "#9ae07a", "none", 0),
            0,
            "#9ae07a",
          ),
      ),
    );
  },
  // Dokkaebi, the playful goblin: a horn on its hood, a tiger-striped vest,
  // its lantern turned into blue dokkaebi fire, and a studded club at the
  // belt that grants wishes with a flash.
  duskveil(k) {
    const vest = "#e8a23a";
    const stripes = k.line(
      Array.from(
        { length: 5 },
        (_, i) =>
          `M${f(k.L + 3 + i * ((k.R - k.L - 6) / 4))} ${k.T + 2}q3 6 0 12`,
      ).join(""),
      BLACK,
      1.6,
    );
    if (k.back) backUnder(k, vest, stripes);
    else {
      k.put("body", torso(k, vest, stripes + git(k, BLACK, "#3a8ad0", 10)));
      const bx = k.side ? cx(k) - k.side * 10 : k.L + 2,
        by = k.B - 6;
      k.put(
        "body",
        k.path(
          `M${bx - 3} ${by + 8}L${bx - 5} ${by - 10}Q${bx} ${by - 16} ${bx + 5} ${by - 10}L${bx + 3} ${by + 8}Z`,
          WOOD,
          k.ink,
          0.7,
        ) +
          [-8, -3, 2]
            .map((d, i) =>
              k.lume(
                "chase",
                k.circle(
                  bx + (i % 2 ? 2.5 : -2.5),
                  by + d,
                  1.2,
                  GOLD,
                  GOLD_D,
                  0.3,
                ),
                i,
                "#fff3a8",
              ),
            )
            .join(""),
      );
    }
    // The horn on the hood's crown.
    const x = hx(k) + (k.side ? k.side * 6 : 0),
      top = k.ht + 18;
    k.put(
      "flame",
      k.path(
        `M${x - 6} ${top + 4}Q${x - 2} ${top - 12} ${x + 2} ${top - 16}Q${x + 4} ${top - 6} ${x + 6} ${top + 4}Z`,
        "#f4ead2",
        k.ink,
        0.8,
      ) +
        k.line(
          `M${x - 4} ${top}q4 -2 8 0M${x - 2} ${top - 6}q3 -1.6 5 0`,
          "#c8b890",
          0.6,
        ),
    );
    // Blue dokkaebi fire in place of the lantern.
    const { x: lx, y: ly } = lanternSpot(k);
    k.put(
      "tail",
      k.lume(
        "pulse",
        k.path(
          `M${lx} ${ly + 9}Q${lx - 9} ${ly + 4} ${lx - 4} ${ly - 4}Q${lx - 3} ${ly + 1} ${lx} ${ly - 10}Q${lx + 3} ${ly + 1} ${lx + 4} ${ly - 4}Q${lx + 9} ${ly + 4} ${lx} ${ly + 9}Z`,
          "#4ad0ff",
          "#1a6aa0",
          0.7,
        ),
        2,
        "#8af0ff",
      ) + k.circle(lx, ly + 3, 2.4, "#e0fbff", "none", 0),
    );
  },
  // Talchum, the mask dancer: a smiling wooden mask pushed up on the head,
  // a jade jeogori with long white dancing sleeves (hansam), a red sash
  // whose fringe sways, and bells at the wrists.
  coilemur(k) {
    const robe = "#2a8a6a";
    if (k.back)
      backUnder(k, robe, k.line(`M${k.L} ${k.B - 14}H${k.R}`, RED, 3));
    else {
      k.put(
        "body",
        torso(
          k,
          robe,
          git(k, "#1a5a4a", RED, 12) +
            k.line(`M${k.L - 2} ${k.B - 14}H${k.R + 2}`, RED, 3) +
            k.line(
              Array.from(
                { length: 8 },
                (_, i) =>
                  `M${f(k.L + 2 + i * ((k.R - k.L - 4) / 7))} ${k.B - 12}v5`,
              ).join(""),
              "#ff6a5a",
              0.8,
            ),
        ),
      );
      // The hansam: white sleeves falling past the paws.
      const sleeve = (x: number, s: number) =>
        k.path(
          `M${x} ${k.T + 6}Q${x + s * 12} ${k.T + 14} ${x + s * 10} ${k.B + 6}L${x + s * 2} ${k.B + 2}Q${x + s * 4} ${k.T + 16} ${x} ${k.T + 6}Z`,
          WHITE,
          k.ink,
          0.7,
        );
      k.put(
        "body",
        k.side
          ? sleeve(cx(k) + k.side * 8, k.side)
          : sleeve(k.L - 2, -1) + sleeve(k.R + 2, 1),
      );
      k.put(
        "body",
        (k.side ? [cx(k) + k.side * 16] : [k.L - 10, k.R + 10])
          .map((bx, i) =>
            k.lume(
              "pulse",
              k.circle(bx, k.B + 4, 2, GOLD, GOLD_D, 0.4),
              i,
              "#fff3a8",
            ),
          )
          .join(""),
      );
    }
    // The mask, pushed up on the head-top, its smile carved in.
    const x = hx(k) + (k.side ? -k.side * 8 : 18),
      y = k.ht + 2;
    if (!k.back)
      k.put(
        "flame",
        k.path(
          `M${x - 11} ${y - 6}Q${x} ${y - 16} ${x + 11} ${y - 6}Q${x + 12} ${y + 8} ${x} ${y + 12}Q${x - 12} ${y + 8} ${x - 11} ${y - 6}Z`,
          "#e8c890",
          k.ink,
          0.8,
        ) +
          k.line(
            `M${x - 7} ${y - 2}q3 -3 5 0M${x + 2} ${y - 2}q3 -3 5 0M${x - 6} ${y + 5}q6 5 12 0`,
            "#5a3a22",
            1,
          ) +
          k.circle(x - 6, y + 2, 1.6, "#ff8a8a", "none", 0) +
          k.circle(x + 6, y + 2, 1.6, "#ff8a8a", "none", 0) +
          glint(k, x - 4, y - 8, 1.4, 1),
      );
    else
      k.put(
        "flame",
        // The mask's cord round the back of the head, edge to edge.
        k.line(wrapBandLine(k, k.ht + 20, 0, 0, 0), "#5a3a22", 1.4),
      );
  },
  // Gunbam, the roasted-chestnut seller of a winter street: a quilted vest
  // over a red jeogori, fluffy earmuffs, a paper bag of chestnuts at the
  // chest glowing warm, and the chestnut in hand kept, roasting.
  pyranda(k) {
    const vest = "#5a4a3a";
    const quilt = k.line(
      Array.from(
        { length: 5 },
        (_, i) => `M${k.L} ${k.T + 6 + i * 7}H${k.R}`,
      ).join(""),
      "#7a6a5a",
      0.8,
    );
    if (k.back) backUnder(k, vest, quilt);
    else {
      k.put(
        "body",
        torso(
          k,
          vest,
          quilt +
            k.rect(cx(k) - 6, k.T - 2, 12, k.B - k.T + 6, 0, RED, "none", 0) +
            git(k, "#8a1a24", YELLOW, 10),
        ),
      );
      const bx = cx(k) + (k.side ? k.side * 4 : -10),
        by = k.B - 10;
      k.put(
        "body",
        k.path(
          `M${bx - 7} ${by - 8}H${bx + 7}L${bx + 6} ${by + 8}H${bx - 6}Z`,
          "#e8d0a0",
          k.ink,
          0.6,
        ) +
          k.lume(
            "pulse",
            k.circle(bx - 3, by - 8, 2.6, "#8a4a1e", k.ink, 0.4) +
              k.circle(bx + 2, by - 9, 2.6, "#9a5a24", k.ink, 0.4) +
              k.circle(bx + 5, by - 7, 2, "#8a4a1e", k.ink, 0.4),
            2,
            "#ffb36a",
          ) +
          k.lume(
            "blink",
            k.line(
              `M${bx - 2} ${by - 13}q-2 -3 0 -6M${bx + 3} ${by - 13}q2 -3 0 -6`,
              "#ffffff",
              0.8,
            ),
            3,
            "#ffffff",
          ),
      );
    }
    const x = hx(k),
      y = k.ht + 30;
    const muff = (mx: number) =>
      k.circle(mx, y, 9, "#f4f0e8", k.ink, 0.8) +
      k.circle(mx, y, 5, "#ffd0d8", "none", 0);
    k.put(
      "flame",
      (k.side
        ? ""
        : k.path(
            `M${x - 46} ${y - 6}Q${x} ${k.ht - 18} ${x + 46} ${y - 6}`,
            "none",
            "#c8323a",
            3,
          )) +
        (k.side
          ? muff(x - k.side * 20)
          : k.back
            ? muff(x - 46) + muff(x + 46)
            : muff(x - 46) + muff(x + 46)),
    );
  },
  // Seollal, the new year: a jeogori with rainbow saekdong stripes on the
  // sleeves, a pink chima, a jobawi winter cap with its tassels, and a
  // lucky pouch (bokjumeoni) that glows.
  glacelle(k) {
    if (k.back)
      backUnder(
        k,
        PINK,
        chima(k, PINK, k.T + 12) +
          saekdong(k, k.L - 2, k.L + 8, k.T, k.T + 14) +
          saekdong(k, k.R - 8, k.R + 2, k.T, k.T + 14),
      );
    else {
      k.put(
        "body",
        torso(
          k,
          PINK,
          chima(k, PINK, k.T + 14) +
            k.rect(k.L - 2, k.T - 2, k.R - k.L + 4, 16, 0, YELLOW, "none", 0) +
            saekdong(k, k.L - 2, k.L + 8, k.T - 2, k.T + 14) +
            saekdong(k, k.R - 8, k.R + 2, k.T - 2, k.T + 14) +
            git(k, "#8a2a8a", RED, 16),
        ),
      );
      const px = cx(k) + (k.side ? k.side * 6 : 10),
        py = k.B - 10;
      k.put(
        "body",
        k.lume(
          "pulse",
          k.path(
            `M${px - 6} ${py - 4}Q${px - 8} ${py + 7} ${px} ${py + 7}Q${px + 8} ${py + 7} ${px + 6} ${py - 4}Z`,
            RED,
            k.ink,
            0.6,
          ),
          2,
          "#ff8a8a",
        ) +
          k.line(
            `M${px - 6} ${py - 4}Q${px} ${py - 1} ${px + 6} ${py - 4}`,
            GOLD,
            1.2,
          ) +
          k.circle(px, py + 2, 1.6, GOLD, "none", 0),
      );
    }
    // The jobawi: a dark band round the head, open on top, with red tassels.
    const x = hx(k),
      y = k.ht + 14,
      w = k.side ? 32 : 38;
    k.put(
      "flame",
      k.path(
        `M${x - w} ${y + 6}Q${x - w - 2} ${y - 10} ${x - w + 8} ${y - 12}Q${x} ${y - 4} ${x + w - 8} ${y - 12}Q${x + w + 2} ${y - 10} ${x + w} ${y + 6}Q${x} ${y - 2} ${x - w} ${y + 6}Z`,
        "#2a2a4a",
        k.ink,
        0.8,
      ) +
        k.path(
          `M${x - w + 4} ${y - 4}Q${x} ${y + 2} ${x + w - 4} ${y - 4}`,
          "none",
          "#f0c8ff",
          1.2,
        ) +
        (k.back
          ? k.line(`M${x - 4} ${y + 2}l-2 18M${x + 4} ${y + 2}l2 18`, RED, 2)
          : k.lume(
              "pulse",
              k.circle(
                x + (k.side ? k.side * 10 : 0),
                y - 6,
                2.8,
                RED,
                k.ink,
                0.5,
              ),
              0,
              "#ff8a8a",
            ) + glint(k, x + (k.side ? k.side * 10 : 0) - 1, y - 7, 1.2, 1)),
    );
  },
  // Pansori, the storytelling singer: a pale-blue durumagi over white, a
  // black gat, a folding fan painted with a plum branch that opens, and the
  // singer's drum (buk) slung on the back.
  halcyra(k) {
    const robe = "#cfe0f4";
    if (k.back) {
      backUnder(k, robe);
      k.put(
        "scarf",
        k.circle(k.C, k.T + 16, 13, "#c8402e", k.ink, 0.8) +
          k.circle(k.C, k.T + 16, 9.4, "#f0e0c0", k.ink, 0.6) +
          cloudScroll(k, k.C + 2, k.T + 16, 3, "#3a6ad0") +
          k.line(`M${k.C - 13} ${k.T + 16}H${k.C + 13}`, GOLD_D, 0.6) +
          // Its rim's foot is held on the robe, between the wings.
          backLoop(k, [k.C, k.T + 28], 0, "#2a4a7a"),
      );
    } else {
      k.put("body", torso(k, robe, git(k, "#2a4a7a", "#5a7ad0", 16)));
      const fx = k.side ? cx(k) - k.side * 22 : k.L - 14,
        fy = k.T + 6;
      k.put(
        "body",
        k.path(
          `M${fx} ${fy + 14}L${fx - 13} ${fy}Q${fx} ${fy - 10} ${fx + 13} ${fy}Z`,
          "#f4ead2",
          k.ink,
          0.7,
        ) +
          k.line(
            `M${fx} ${fy + 14}L${fx - 8} ${fy - 4}M${fx} ${fy + 14}L${fx} ${fy - 6}M${fx} ${fy + 14}L${fx + 8} ${fy - 4}`,
            "#c8b890",
            0.4,
          ) +
          k.line(`M${fx - 6} ${fy}q3 -3 6 -2q3 1 5 -2`, "#5a3a22", 0.7) +
          [0, 1, 2]
            .map((i) =>
              k.lume(
                "chase",
                k.circle(
                  fx - 5 + i * 4,
                  fy - 2 + (i % 2) * 2,
                  1.2,
                  "#ff8ab8",
                  "none",
                  0,
                ),
                i,
                "#ff8ab8",
              ),
            )
            .join(""),
      );
    }
    k.put("flame", gat(k, 27, 20));
  },
  // Kimjang, the kimchi-making day: a headscarf knotted at the front, an
  // apron over a yellow jeogori, red rubber gloves, and a napa cabbage at
  // the chest whose leaves glow fresh.
  sunbara(k) {
    const apron = "#e8e0f0";
    if (k.back)
      backUnder(k, YELLOW, k.line(`M${k.L} ${k.B - 16}H${k.R}`, apron, 3));
    else {
      k.put(
        "body",
        torso(
          k,
          YELLOW,
          git(k, "#8a5a1a", RED, 10) +
            k.rect(
              k.L + 2,
              k.T + 10,
              k.R - k.L - 4,
              k.B - k.T - 4,
              2,
              apron,
              k.ink,
              0.6,
            ) +
            k.line(`M${k.L + 4} ${k.T + 18}H${k.R - 4}`, "#c8b8d8", 0.6),
        ),
      );
      const gx = cx(k) + (k.side ? k.side * 6 : 6),
        gy = k.B - 12;
      k.put(
        "body",
        k.path(
          `M${gx - 6} ${gy + 8}Q${gx - 10} ${gy - 4} ${gx} ${gy - 12}Q${gx + 10} ${gy - 4} ${gx + 6} ${gy + 8}Z`,
          "#e8f4c8",
          k.ink,
          0.6,
        ) +
          k.lume(
            "pulse",
            k.path(
              `M${gx} ${gy - 12}Q${gx - 8} ${gy - 6} ${gx - 5} ${gy + 2}Q${gx} ${gy - 4} ${gx + 5} ${gy + 2}Q${gx + 8} ${gy - 6} ${gx} ${gy - 12}Z`,
              "#7ac84a",
              k.ink,
              0.5,
            ),
            2,
            "#b8f07a",
          ) +
          k.line(`M${gx} ${gy - 8}V${gy + 7}`, "#c8d8a0", 0.8),
      );
      // The red gloves over the paws.
      const paw = holdingPaw(k);
      if (paw) {
        const [x, y] = paw.seat.rest;
        k.put("armR", rubberGlove(k, x, y, k.side || -1));
        if (!k.side) k.put("armL", rubberGlove(k, 200 - x, y, 1));
      } else
        k.put(
          "body",
          (k.side ? [cx(k) + k.side * 14] : [k.L - 4, k.R + 4])
            .map((x) => k.circle(x, k.B - 2, 5, RED, k.ink, 0.7))
            .join(""),
        );
    }
    const x = hx(k),
      y = k.ht + 14,
      w = k.side ? 30 : 36;
    k.put(
      "flame",
      k.path(
        `M${x - w} ${y + 4}Q${x - w} ${k.ht - 8} ${x} ${k.ht - 10}Q${x + w} ${k.ht - 8} ${x + w} ${y + 4}Q${x} ${y - 4} ${x - w} ${y + 4}Z`,
        "#ff8ab8",
        k.ink,
        0.8,
      ) +
        k.line(
          `M${x - w + 6} ${k.ht}q4 3 8 0t8 0t8 0t8 0t8 0t8 0t8 0`,
          WHITE,
          0.8,
        ) +
        (k.back
          ? ""
          : k.path(
              `M${x + (k.side ? k.side * 10 : -12)} ${y - 4}l-6 -7l6 3l6 -3Z`,
              "#ff8ab8",
              k.ink,
              0.6,
            ) +
            k.lume(
              "pulse",
              k.circle(
                x + (k.side ? k.side * 10 : -12),
                y - 4,
                2.4,
                "#e8402a",
                k.ink,
                0.5,
              ),
              0,
              "#ff8a6a",
            )),
    );
  },
  // Buchaechum, the fan dancer: a jade-and-pink dangui, a floral crown
  // (hwagwan) with jewels on trembling stems, and its mallet a great peony
  // fan with a feathered edge.
  astrabun(k) {
    if (k.back) backUnder(k, "#ff9ac0", chima(k, "#c8303a", k.T + 12));
    else
      k.put(
        "body",
        torso(
          k,
          "#c8303a",
          chima(k, "#c8303a", k.T + 14) +
            k.path(
              k.side
                ? `M${k.L - 2} ${k.T - 2}H${k.R + 2}V${k.T + 18}L${k.L - 2} ${k.T + 22}Z`
                : `M${k.L - 2} ${k.T - 2}H${k.R + 2}V${k.T + 16}Q${k.C} ${k.T + 22} ${k.L - 2} ${k.T + 16}Z`,
              "#5fb88a",
              k.ink,
              0.6,
            ) +
            git(k, "#8a2a5a", PINK, 10),
        ),
      );
    // The fan over the mallet's head; a redesigned paw holds it by its handle.
    if (redesignOf("astrabun")) putInMalletPaw(k, (x) => fanOnHandle(k, x));
    else {
      const { x, y } = malletHead(k);
      k.put("armR", peonyFan(k, x, y));
    }
    // The hwagwan: a little crown of gold with jewels on stems.
    const hx0 = hx(k),
      hy = k.ht + 6;
    k.put(
      "flame",
      k.path(
        `M${hx0 - 12} ${hy + 4}L${hx0 - 10} ${hy - 6}H${hx0 + 10}L${hx0 + 12} ${hy + 4}Z`,
        GOLD,
        GOLD_D,
        0.6,
      ) +
        [-8, -2, 4, 10]
          .map(
            (d, i) =>
              k.line(
                `M${hx0 + d - 1} ${hy - 6}l${i % 2 ? 2 : -2} -7`,
                GOLD,
                0.6,
              ) +
              k.lume(
                "chase",
                k.circle(
                  hx0 + d - 1 + (i % 2 ? 2 : -2),
                  hy - 13,
                  1.6,
                  i % 2 ? "#ff6a9a" : "#5fe0b0",
                  "none",
                  0,
                ),
                i,
                "#ffe0ea",
              ),
          )
          .join(""),
    );
  },
  // Ssireum, the sand wrestler: wrestling shorts and the red satba sash
  // wound round the waist and thigh, a towel round the neck, and a golden
  // bull trophy charm that shines (the champion's prize).
  wombolder(k) {
    if (k.back)
      backUnder(
        k,
        "#f4f0e6",
        k.rect(k.L - 2, k.B - 16, k.R - k.L + 4, 6, 0, RED, k.ink, 0.6),
      );
    else {
      k.put(
        "body",
        torso(
          k,
          "#f4f0e6",
          k.rect(
            k.L - 2,
            k.T - 2,
            k.R - k.L + 4,
            k.B - k.T - 14,
            0,
            "#00000000",
            "none",
            0,
          ) +
            k.rect(k.L - 2, k.B - 16, k.R - k.L + 4, 6, 0, RED, k.ink, 0.6) +
            k.path(
              `M${cx(k) - 6} ${k.B - 10}L${cx(k) - 12} ${k.B + 6}L${cx(k) - 6} ${k.B + 6}Z`,
              RED,
              k.ink,
              0.5,
            ) +
            k.path(
              `M${cx(k) + 6} ${k.B - 10}L${cx(k) + 12} ${k.B + 6}L${cx(k) + 6} ${k.B + 6}Z`,
              BLUE,
              k.ink,
              0.5,
            ),
        ),
      );
      // A towel round the neck, ends hanging.
      const c = cx(k);
      k.put(
        "body",
        k.path(
          `M${c - 14} ${k.T - 2}Q${c} ${k.T + 8} ${c + 14} ${k.T - 2}L${c + 10} ${k.T + 18}L${c + 6} ${k.T + 6}Q${c} ${k.T + 9} ${c - 6} ${k.T + 6}L${c - 10} ${k.T + 18}Z`,
          WHITE,
          k.ink,
          0.7,
        ) + k.line(`M${c + 7} ${k.T + 14}h4M${c - 11} ${k.T + 14}h4`, BLUE, 1),
      );
      const tx = c + (k.side ? k.side * 6 : 10),
        ty = k.B - 24;
      k.put(
        "body",
        k.lume(
          "pulse",
          k.circle(tx, ty, 4.4, GOLD, GOLD_D, 0.6) +
            k.path(
              `M${tx - 5} ${ty - 3}q-2 -4 1 -5M${tx + 5} ${ty - 3}q2 -4 -1 -5`,
              "none",
              GOLD,
              1,
            ),
          1,
          "#fff3a8",
        ) + glint(k, tx - 1.6, ty - 1.6, 1.4, 2),
      );
    }
  },
  // Amhaengeosa, the secret royal inspector: a scholar's dopo worn shabby
  // on purpose, a battered gat with a torn brim, and the brass horse token
  // (mapae) at the belt that flashes when the disguise drops.
  shadopus(k) {
    const robe = "#cfc8b0";
    const patches =
      k.rect(k.L + 4, k.T + 14, 8, 7, 1, "#a8a090", k.ink, 0.4) +
      k.rect(k.R - 12, k.B - 12, 7, 6, 1, "#b8b098", k.ink, 0.4);
    if (k.back)
      backUnder(
        k,
        robe,
        patches + k.line(`M${k.L} ${k.B - 14}H${k.R}`, "#6a5a4a", 1.6),
      );
    else {
      k.put(
        "body",
        torso(
          k,
          robe,
          git(k, "#6a5a4a", "#8a7a6a", 12) +
            patches +
            k.line(`M${k.L - 2} ${k.B - 14}H${k.R + 2}`, "#6a5a4a", 1.6),
        ),
      );
      const mx = cx(k) + (k.side ? k.side * 6 : -10),
        my = k.B - 8;
      k.put(
        "body",
        k.line(`M${mx} ${k.B - 14}V${my - 6}`, RED, 1) +
          k.lume(
            "pulse",
            k.circle(mx, my, 5.6, "#d8a848", GOLD_D, 0.8),
            1,
            "#fff3a8",
          ) +
          k.circle(mx, my, 3.6, "none", GOLD_D, 0.6) +
          k.line(`M${mx - 2} ${my + 1}l1 -3l2 2l1 -2`, GOLD_D, 0.6) +
          glint(k, mx - 2, my - 2, 1.4, 2),
      );
    }
    // The battered gat, its brim torn at one side.
    const hat = gatHat(k, 22, 19);
    const R = hat.brimR,
      ry = hat.brimRy;
    const [ax, ay] = hat.onBrim(1, 0.42),
      [nx, ny] = hat.onBrim(0.45, 0.56),
      [bx, by] = hat.onBrim(1, 0.7);
    k.put(
      "flame",
      hat.wrap(
        k.path(
          `M${f(hat.x - R)} ${hat.y}A${R} ${ry} 0 0 0 ${ax} ${ay}L${nx} ${ny}L${bx} ${by}A${R} ${ry} 0 0 0 ${f(hat.x + R)} ${hat.y}A${R} ${ry} 0 1 0 ${f(hat.x - R)} ${hat.y}Z`,
          BLACK,
          k.ink,
          0.8,
        ) +
          k.path(hat.crown, BLACK, k.ink, 0.8) +
          k.line(hat.ring(4, -0.96, 0.96), "#4a4858", 1.4) +
          k.line(`M${f(hat.x + 2)} ${f(hat.top + 3)}l3 6`, "#4a4858", 0.8),
      ),
    );
  },
  // Hanok, the traditional house: a robe with the lattice of paper
  // windows (changhoji) glowing warm from within, and a roof of grey
  // giwa tiles with upturned eaves as a hat.
  pangrove(k) {
    const robe = "#c8a878";
    const lattice = (x0: number, y0: number, w: number, h: number) =>
      k.lume(
        "pulse",
        k.rect(x0, y0, w, h, 0, "#fff0c8", k.ink, 0.6),
        2,
        "#ffe08a",
      ) +
      k.line(
        `M${x0 + w / 3} ${y0}V${y0 + h}M${x0 + (2 * w) / 3} ${y0}V${y0 + h}M${x0} ${y0 + h / 3}H${x0 + w}M${x0} ${y0 + (2 * h) / 3}H${x0 + w}`,
        WOOD_D,
        0.7,
      );
    if (k.back) backUnder(k, robe, lattice(k.C - 10, k.T + 8, 20, 18));
    else
      k.put(
        "body",
        torso(
          k,
          robe,
          git(k, WOOD_D, GREEN, 12) +
            lattice(cx(k) + (k.side ? k.side * 2 : 2), k.T + 14, 14, 14) +
            k.line(`M${k.L} ${k.B - 6}H${k.R}`, WOOD_D, 2),
        ),
      );
    // The roof, worn as a hat: it sits on the leaf crown, its ridge over
    // the top of the head (hatOn), a curved band of tiles whose ends sweep up.
    const hat = hatOn(k, {
      depth: 8,
      rise: 15,
      taper: 0.5,
      round: 6,
      brim: 14,
    });
    const { x, y } = hat,
      w = hat.brimR,
      e = y + hat.sag;
    let tiles = "";
    for (let i = -5; i <= 5; i++)
      tiles += `M${f(x + i * w * 0.17)} ${f(e - 9 + Math.abs(i) * 0.6)}V${f(e + 1 - Math.abs(i) * 0.4)}`;
    k.put(
      "flame",
      hat.wrap(
        k.path(hat.crown, "#a8a8b4", k.ink, 0.8) +
          k.path(
            `M${f(x - w - 8)} ${f(e - 17)}Q${f(x - w + 6)} ${f(e + 1)} ${x} ${f(e + 1)}Q${f(x + w - 6)} ${f(e + 1)} ${f(x + w + 8)} ${f(e - 17)}L${f(x + w)} ${f(e - 6)}Q${x} ${f(e - 11)} ${f(x - w)} ${f(e - 6)}Z`,
            "#7a7a86",
            k.ink,
            0.9,
          ) +
          k.line(tiles, "#5a5a64", 0.9) +
          k.line(
            `M${f(x - hat.r * 0.5)} ${f(hat.top + 4)}Q${x} ${f(hat.top + 0.5)} ${f(x + hat.r * 0.5)} ${f(hat.top + 4)}`,
            WHITE,
            2,
          ) +
          k.lume(
            "pulse",
            k.rect(x - 4, e - 5, 8, 5, 0.6, "#fff0c8", k.ink, 0.4),
            0,
            "#ffe08a",
          ),
      ),
    );
  },
  // Onggi, the potter of the great fermenting jars: a clay-stained apron, a
  // headband, a brown onggi jar on the back whose lid glows with what is
  // slowly ripening inside, and a thumbprint pattern pressed into the clay.
  mossloth(k) {
    const robe = "#e8dcc8",
      clay = "#7a4a2a";
    // A small jar at its left hip, from the front, the side and, on a
    // redesigned champion, from behind (one-side.ts).
    const hipJar = (jx: number, jy: number) =>
      k.path(
        `M${jx - 7} ${jy - 14}Q${jx - 12} ${jy - 4} ${jx - 6} ${jy + 4}H${jx + 6}Q${jx + 12} ${jy - 4} ${jx + 7} ${jy - 14}Z`,
        clay,
        k.ink,
        0.8,
      ) +
      k.lume(
        "pulse",
        `<ellipse cx="${jx}" cy="${jy - 14}" rx="7" ry="2" fill="#c8a060" stroke="${k.ink}" stroke-width=".5"/>`,
        2,
        "#ffe08a",
      ) +
      k.line(`M${jx - 8} ${jy - 6}q3 -2 5 0t5 0t5 0`, "#a87a4a", 0.7);
    if (turnedRound(k)) {
      backUnder(k, robe);
      k.put("scarf", hipJar(k.C - k.W - 14, k.B - 2));
    } else if (k.back) {
      backUnder(k, robe);
      k.put(
        "scarf",
        k.path(
          `M${k.C - 14} ${k.T - 2}Q${k.C - 22} ${k.T + 18} ${k.C - 12} ${k.B}H${k.C + 12}Q${k.C + 22} ${k.T + 18} ${k.C + 14} ${k.T - 2}Z`,
          clay,
          k.ink,
          0.9,
        ) +
          k.line(
            `M${k.C - 16} ${k.T + 12}q4 -3 8 0t8 0t8 0t8 0`,
            "#a87a4a",
            0.9,
          ) +
          k.lume(
            "pulse",
            `<ellipse cx="${k.C}" cy="${k.T - 3}" rx="14" ry="3.4" fill="#c8a060" stroke="${k.ink}" stroke-width=".6"/>`,
            1,
            "#ffe08a",
          ),
      );
    } else {
      k.put(
        "body",
        torso(
          k,
          robe,
          git(k, clay, "#c8a060", 10) +
            k.rect(
              k.L + 4,
              k.T + 12,
              k.R - k.L - 8,
              k.B - k.T - 8,
              2,
              "#c8b090",
              k.ink,
              0.5,
            ) +
            k.circle(k.L + 10, k.B - 8, 2, clay, "none", 0) +
            k.circle(k.R - 12, k.T + 22, 1.6, clay, "none", 0),
        ),
      );
      k.put("body", hipJar(k.side ? cx(k) - k.side * 22 : k.R + 14, k.B - 2));
    }
    // The band round the moss, high on the head: Mossloth's head-top
    // anchor sits well below its skull, so it measures from the skull.
    k.put("flame", wrapBand(k, skullTop(k) + 19, 5, "#6a8a5a"));
    void norigae;
  },
};
Object.assign((DESIGNS.han ??= {}), HAN);
