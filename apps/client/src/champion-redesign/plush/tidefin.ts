import { mixHex } from "../../champion-markings";
import { definitions, dot, group, line, mirrored, oval, path } from "../kit";
import type { Redesign, RedesignView } from "../registry";
import { bodyOf, furOf, headOf } from "./base";
import { matte, metal } from "./materials";
import { blush, lampLight, type Kit } from "./soft";
import { jointsOf } from "./joints";
import { PAWS } from "./limb-motion";

/**
 * Tidefin, polished: the little sea corsair. Its gills fan up like coral,
 * and its tail fin is a wave with light coming through.
 */
const BLUSH = "#ff86ab";
const SHELL = "#ffdfae";
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"]) => ({
  p,
  fur: furOf(p, 0.3),
  belly: mixHex(p.light, "#ffffff", 0.35),
  coral: p.glow,
  coralDeep: mixHex(p.glow, "#a8265f", 0.5),
  coralLit: mixHex(p.glow, "#ffffff", 0.6),
});

// ---------------------------------------------------------------------- Gills
/** One plump gill: a stem with soft fringes along its upper edge. */
const gill = (
  k: Kit,
  t: Tones,
  name: string,
  [x, y]: readonly [number, number],
  angle: number,
  length: number,
) => {
  const n = length / 34;
  const d =
    "M0 6Q-3 -5 5 -9Q9 -16 14 -10Q19 -17 23.5 -10Q29 -14 32 -6Q36 -1 31 3Q18 11 0 6Z";
  return group(
    k.form(
      d,
      k.linear(
        name,
        [0, 4, 34, -6],
        [
          [0, t.coralDeep],
          [0.42, t.coral],
          [1, t.coralLit],
        ],
      ),
      line("M2 3Q16 3 29 -2", t.coralDeep, 2.4, 0.5) +
        line("M10 2Q11 -4 14 -7M19 1.6Q20 -4 23.5 -7", t.coralDeep, 1.7, 0.42) +
        line("M5 -5Q8 -11 12 -8M27 -8Q30 -7 31 -3", "#ffffff", 2, 0.7),
    ),
    `translate(${x} ${y}) rotate(${angle}) scale(${n.toFixed(2)})`,
  );
};
/** The top gill stands behind the head, so a hat sits over its root. */
const topGill = (k: Kit, t: Tones, x: number, name: string) =>
  gill(k, t, `${name}0`, [x - 10, 66], -58, 31);
/** The two lower gills. */
const lowGills = (k: Kit, t: Tones, x: number, name: string) =>
  gill(k, t, `${name}2`, [x - 6, 101], 6, 24) +
  gill(k, t, `${name}1`, [x - 4, 84], -27, 27);

// --------------------------------------------------------------- Corsair gear
const BAND = {
  down: "M58 80Q100 58 142 80L143.4 90Q100 70 56.6 90Z",
  left: "M58 80Q97 61 139 81L139.4 91Q98 73 56 89Z",
};
/** A scallop shell, ribbed. */
const shell = (k: Kit, t: Tones, x: number, y: number) =>
  path(
    `M${x - 4} ${y + 7}Q${x - 12} ${y + 1} ${x - 10} ${y - 5}Q${x - 6} ${y - 10} ${x} ${y - 10.4}Q${x + 6} ${y - 10} ${x + 10} ${y - 5}Q${x + 12} ${y + 1} ${x + 4} ${y + 7}Q${x} ${y + 9.4} ${x - 4} ${y + 7}Z`,
    k.radial(
      `shell${x}`,
      [x - 2, y - 6, 16],
      [
        [0, "#fffaf0"],
        [0.5, SHELL],
        [1, "#e59a78"],
      ],
    ),
    ' stroke-width="1.8"',
  ) +
  line(
    `M${x} ${y + 5}V${y - 7}M${x - 2} ${y + 5}L${x - 6} ${y - 5}M${x + 2} ${y + 5}L${x + 6} ${y - 5}`,
    "#c06a52",
    1.4,
    0.6,
  );
/** The bandana; its knot and two tails hang behind. */
const bandana = (k: Kit, t: Tones, dir: RedesignView) => {
  const cloth = matte(k, "cloth", [0, 62, 0, 92], t.p.accent, "#0b1130");
  const hem = (d: string) =>
    line(d, mixHex(t.p.accent, "#a9c4ff", 0.6), 1.5, 0.75);
  const tails = (x: number, y: number) =>
    path(
      `M${x} ${y}Q${x - 14} ${y + 8} ${x - 17} ${y + 25}Q${x - 8} ${y + 24} ${x - 4} ${y + 18}Q${x + 1} ${y + 10} ${x + 2} ${y + 2}Z`,
      cloth,
    ) +
    path(
      `M${x} ${y}Q${x + 13} ${y + 6} ${x + 20} ${y + 20}Q${x + 11} ${y + 22} ${x + 5} ${y + 17}Q${x - 1} ${y + 10} ${x - 2} ${y + 2}Z`,
      cloth,
    ) +
    oval(x, y, 6.4, 5.4, cloth);
  if (dir === "left")
    return (
      path(BAND.left, cloth) +
      hem("M61 84Q98 68 136 86") +
      tails(137, 86) +
      shell(k, t, 70, 77)
    );
  if (dir === "up")
    return (
      path(BAND.down, cloth) + hem("M61 85Q100 65 139 85") + tails(100, 76)
    );
  return (
    path(BAND.down, cloth) + hem("M61 85Q100 65 139 85") + shell(k, t, 100, 70)
  );
};
const sash = (k: Kit, t: Tones, dir: RedesignView) => {
  const cloth = matte(k, "sash", [0, 142, 0, 168], t.p.accent, "#0b1130");
  const belt = path(
    dir === "left"
      ? "M75 148Q100 158 128 147L127 156Q100 167 77 157Z"
      : "M72 148Q100 158 128 148L127 157Q100 167 73 157Z",
    cloth,
  );
  if (dir !== "down") return belt;
  return (
    path("M119 154Q132 158 137 170Q126 173 116 160Z", cloth) +
    belt +
    oval(
      100,
      157.4,
      5.6,
      5,
      metal(k, "clasp", [95, 152, 105, 162], "#f3c15a", t.p.dark),
      ' stroke-width="1.7"',
    )
  );
};
/** The coral fin-blade: a ribbed fin set in a shell-gold guard. */
const blade = (k: Kit, t: Tones) => {
  const d =
    "M137 149Q133 124 146 104Q152 95 162 90Q163 102 160 108Q168 112 164 119Q168 126 160 130Q158 142 149 151Z";
  return (
    path(
      d,
      k.linear(
        "blade",
        [138, 140, 166, 104],
        [
          [0, t.coralLit],
          [0.45, t.coral],
          [1, t.coralDeep],
        ],
      ),
    ) +
    line("M142 147Q141 122 158 96", "#ffffff", 3, 0.75) +
    line(
      "M146 134Q154 124 160 108M147 143Q156 135 164 119M147 122Q152 112 161 103",
      t.coralDeep,
      2,
      0.55,
    ) +
    path(
      "M131 147Q142 153 153 149L153 156Q142 160 131 154Z",
      metal(k, "guard", [131, 146, 153, 158], "#f3c15a", t.p.dark),
      ' stroke-width="1.8"',
    )
  );
};

// ----------------------------------------------------------------- Tail, head
/** The tail: a fleshy stem that opens into a rayed fin like a wave. */
const tail = (k: Kit, t: Tones) => {
  const fin =
    "M142 158Q138 136 152 122Q162 112 170 104Q178 109 177 118Q184 120 180 132Q184 138 176 146Q166 164 142 162Z";
  return (
    k.form(
      fin,
      k.linear(
        "fin",
        [144, 158, 178, 100],
        [
          [0, t.p.mid],
          [0.55, mixHex(t.p.mid, t.p.light, 0.55)],
          [1, "#f2feff"],
        ],
      ),
      line(
        "M146 154Q154 128 172 104M148 157Q166 142 177 119M148 160Q168 154 180 133",
        mixHex(t.p.mid, t.p.dark, 0.35),
        2.4,
        0.6,
      ) +
        line("M152 134Q160 120 171 108", "#ffffff", 2.4, 0.7) +
        dot(159, 142, 2.6, 2.6, "#ffffff", 0.85) +
        dot(166, 129, 2, 2, "#ffffff", 0.85),
    ) +
    k.form(
      "M106 151Q126 156 141 145Q152 140 154 149Q154 163 136 167Q118 170 107 165Q98 158 106 151Z",
      k.linear(
        "stem",
        [0, 142, 0, 170],
        [
          [0, t.fur.coat],
          [0.5, t.fur.mid],
          [1, t.fur.deep],
        ],
      ),
      line("M112 154Q130 157 144 148", "#ffffff", 3, 0.6),
    )
  );
};
const smile = (t: Tones, x: number, half: number) =>
  line(`M${x - half} 106Q${x} 115.6 ${x + half} 106`, t.p.dark, 2.3);
const freckles = (t: Tones, x: number, out: number) =>
  [
    [0, 0, 2.4],
    [6 * out, -4, 1.8],
    [6.4 * out, 3, 1.5],
  ]
    .map(([dx, dy, r]) => dot(x + dx, 78 + dy + 17, r, r, t.p.light, 0.9))
    .join("");
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  const pale = (x: number) => dot(x, 116, 30, 13, t.belly, 0.75);
  if (dir === "up")
    return headOf(
      k,
      t.fur,
      "front",
      freckles(t, 122, 1) +
        freckles(t, 78, -1) +
        lampLight(k, "water", t.p.light, [100, 122, 34], 0.5),
    );
  if (dir === "left")
    return (
      headOf(
        k,
        t.fur,
        "round",
        pale(72) +
          freckles(t, 113, 1) +
          blush(k, [[99, 107]], BLUSH, [10, 6.4]),
      ) + smile(t, 65.5, 7)
    );
  return (
    headOf(
      k,
      t.fur,
      "front",
      pale(100) +
        blush(
          k,
          [
            [67, 107],
            [133, 107],
          ],
          BLUSH,
          [10, 6.4],
        ),
    ) + smile(t, 100, 10)
  );
};

export const tidefinPolished: Redesign = {
  palette: {
    light: "#dcfbff",
    mid: "#45cbdf",
    dark: "#123e58",
    glow: "#ff86b0",
    accent: "#27386f",
  },
  ...PAWS,
  propArm: { front: 0.15, side: 0, swing: 0.5, sideSwing: 0.7 },
  pivots: jointsOf(),
  draw({ dir, eye, prefix, palette, replaced }) {
    const k = definitions(prefix),
      t = tonesOf(palette),
      side = dir === "left",
      back = dir === "up";
    const held = {
      art: blade(k, t),
      transform: side ? "rotate(34 113 147) translate(-29 -2)" : undefined,
    };
    const gills = (name: string) =>
      topGill(k, t, 138, name) + lowGills(k, t, 138, name);
    const look = (x: number) => eye(x, "#7cf6ff", 9, 10.6);
    return {
      layers: {
        ...bodyOf(k, dir, {
          fur: t.fur,
          belly: t.belly,
          held,
          marks: {
            up: [
              [100, 126, 3],
              [90, 134, 2.4],
              [110, 134, 2.4],
              [100, 141, 2.6],
            ]
              .map(([x, y, r]) => dot(x, y, r, r, t.p.light, 0.85))
              .join(""),
          },
        }),
        tail: tail(k, t),
        scarf: sash(k, t, dir),
        earFar: side
          ? topGill(k, t, 128, "n")
          : gills("r") + mirrored(gills("l")),
        ears: side ? group(lowGills(k, t, 128, "n"), "translate(-6 4)") : "",
        head: head(k, t, dir),
        eyes: back ? "" : side ? look(78) : look(79) + look(121),
        flame: replaced.includes("flame") ? "" : bandana(k, t, dir),
      },
      defs: k.take(),
    };
  },
};
