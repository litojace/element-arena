import { smiling } from "../../art/mouths";
import { mark } from "../../art/marks";
import { mixHex } from "../../champion-markings";
import { alongSpine, definitions, dot, group, line, mirrored } from "../kit";
import { FAR, NEAR, STEM, turned } from "../lumoth-antennae";
import type { Redesign, RedesignView } from "../registry";
import { bodyOf, collar, furOf, headOf } from "./base";
import { star } from "./materials";
import { blush, lampLight, type Kit } from "./soft";
import { ownArms } from "./own-arms";
import { ARM_POSES } from "./arm-poses";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { HANGING_UNDER } from "./limb-motion";
import { raisedArms } from "./raised-arm";

/**
 * Lumoth, polished: the luna moth in its cloud collar. The eye spots on its
 * wings are small moons, and they shine through the wing.
 */
const BLUSH = "#ff8fb0";
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"]) => ({
  p,
  fur: furOf(p, 0.2),
  belly: mixHex(p.light, "#ffffff", 0.3),
  fluff: [p.accent, mixHex(p.accent, p.mid, 0.42)] as const,
  rim: mixHex(p.mid, p.dark, 0.38),
  moon: mixHex(p.glow, "#ffffff", 0.35),
});

// ------------------------------------------------------------------- Antennae
/** Pairs of teeth that lean toward the tip. */
const COMB = alongSpine(STEM, 6, [0.18, 0.8])
  .flatMap(({ x, y, dx, dy, half }) =>
    [1, -1].map((out) => {
      const to = (across: number, ahead: number) =>
        [
          (-dy * out * across + dx * ahead) * half,
          (dx * out * across + dy * ahead) * half,
        ]
          .map((n) => n.toFixed(1))
          .join(" ");
      return `M${x.toFixed(1)} ${y.toFixed(1)}q${to(0.7, 0)} ${to(1, 0.7)}`;
    }),
  )
  .join("");
/** The stalk, from deep behind the head: a sway never lifts it off. */
const STALK = `M114 74L${alongSpine(STEM, 12, [0, 1])
  .map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`)
  .join("L")}`;
/** One antenna, on the viewer's right: a fine comb that tapers to a light. */
const antenna = (k: Kit, t: Tones, name: string) => {
  const [x, y] = STEM[STEM.length - 1];
  return (
    lampLight(k, `${name}glow`, t.p.glow, [x, y, 5.6], 0.9) +
    line(COMB, t.p.dark, 4.4) +
    line(COMB, t.p.mid, 2.3) +
    line(STALK, t.p.dark, 3).replace("<path", '<path data-stalk="1"') +
    dot(x, y, 5, 5, t.p.dark) +
    mark(dot(x, y, 3.9, 3.9, t.p.glow), "tip") +
    dot(x - 1.2, y - 1.4, 1.5, 1.5, "#ffffff")
  );
};

// ---------------------------------------------------------------------- Wings
/** A little moon: its ring, the dark round it and the light in it. */
const moon = (t: Tones, x: number, y: number, r: number) =>
  dot(x, y, r * 1.7, r * 1.7, t.moon, 0.4) +
  mark(dot(x, y, r * 1.3, r * 1.36, t.p.accent), "spot") +
  dot(x, y, r, r * 1.06, t.p.glow) +
  dot(x + r * 0.12, y + r * 0.1, r * 0.56, r * 0.64, t.p.dark) +
  dot(x - r * 0.24, y - r * 0.3, r * 0.24, r * 0.24, "#ffffff");
const UPPER =
    "M112 130Q126 84 156 64Q174 54 180 68Q184 89 175 107Q160 125 112 133Z",
  LOWER =
    "M112 131Q144 116 169 126Q183 137 175 150Q169 158 162 160Q160 164 163 170Q152 171.6 145 164Q124 160 112 140Z";
/** One wing: clear skin, a dark margin with a gold edge, veins, its moon. */
const wing = (
  k: Kit,
  t: Tones,
  name: string,
  d: string,
  span: readonly [number, number, number, number],
  veins: string,
  marks: string,
) =>
  k.form(
    d,
    k.linear(name, span, [
      [0, t.rim],
      [0.3, t.p.mid],
      [0.75, mixHex(t.p.mid, t.p.light, 0.3)],
      [1, mixHex(t.p.mid, t.p.light, 0.6)],
    ]),
    line(d, t.rim, 11, 0.5) +
      line(d, t.moon, 4.6, 0.7) +
      line(veins, t.p.light, 2, 0.8) +
      marks,
    { kind: "lobe" },
  );
/** The wings on the viewer's right. */
const upper = (k: Kit, t: Tones, side: string) =>
  wing(
    k,
    t,
    `${side}up`,
    UPPER,
    [112, 130, 180, 60],
    "M116 126Q138 88 168 62M118 128Q150 112 177 84M118 130Q144 124 166 110",
    moon(t, 167, 88, 8.6) +
      star(170, 68, 3.6, "#ffffff") +
      star(150, 113, 3.2, "#ffffff"),
  );
const lower = (k: Kit, t: Tones, side: string) =>
  wing(
    k,
    t,
    `${side}low`,
    LOWER,
    [112, 130, 176, 158],
    "M116 134Q144 131 172 137M116 138Q140 146 156 161",
    moon(t, 158, 143, 5.4) + star(142, 137, 3, "#ffffff"),
  );
const wings = (k: Kit, t: Tones, side: string) =>
  lower(k, t, side) + upper(k, t, side);

// ----------------------------------------------------------------------- Head
const mouth = (t: Tones, x: number) =>
  smiling(
    dot(x, 109, 3.6, 4.2, t.p.dark) + dot(x, 110.6, 2.2, 2, "#ff7f9f"),
    [x, 108.4, 6],
    t.p.dark,
  );
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  if (dir === "up")
    return headOf(
      k,
      t.fur,
      "front",
      line("M88 76q2 6 0 12M100 74v13M112 76q-2 6 0 12", t.rim, 2, 0.4),
    );
  const side = dir === "left";
  return (
    headOf(
      k,
      t.fur,
      side ? "round" : "front",
      dot(side ? 72 : 100, 113, 26, 13, t.belly, 0.7) +
        blush(
          k,
          side
            ? [[99, 107]]
            : [
                [67, 107],
                [133, 107],
              ],
          BLUSH,
          [10, 6.4],
        ),
    ) + mouth(t, side ? 63 : 100)
  );
};
/** The fluff on its crown: three curls of cloud. */
const forelock = (k: Kit, t: Tones) =>
  k.form(
    "M83 62Q77 54 85 50Q85 43 94 44Q99 36 107 41Q116 38 117 47Q125 51 118 60Q113 66 107 62Q100 69 94 63Q88 67 83 62Z",
    k.linear(
      "lock",
      [0, 40, 0, 68],
      [
        [0, "#ffffff"],
        [0.55, t.fluff[0]],
        [1, t.fluff[1]],
      ],
    ),
    line("M90 57Q95 58 97 53M105 55Q111 56 112 50", t.fluff[1], 2.2, 0.9),
  );

export const lumothPolished: Redesign = {
  palette: {
    light: "#f4fff9",
    mid: "#86f0c0",
    dark: "#1d5a49",
    glow: "#ffeb8c",
    accent: "#ffffff",
  },
  ...ownArms(ARM_POSES.lumoth, HANGING_UNDER),
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  groundDrop: 5.1,
  draw({
    dir,
    eye,
    prefix,
    palette,
    replaced,
    arms,
    sleeve,
    sleeveless,
    across,
  }) {
    const k = definitions(prefix),
      t = tonesOf(palette),
      side = dir === "left",
      back = dir === "up";
    const look = (x: number) => eye(x, palette.glow, 9.6, 11.6);
    const bands = (x: number, half: number) =>
      line(
        `M${x - half} 146Q${x} 151 ${x + half} 146M${x - half + 2} 154Q${x} 159 ${x + half - 2} 154`,
        t.p.mid,
        2.2,
        0.8,
      );
    return {
      layers: {
        ...bodyOf(k, dir, {
          fur: t.fur,
          belly: t.belly,
          sleeve,
          sleeveless,
          rest: ARM_POSES.lumoth,
          marks: {
            down: bands(100, 13),
            left: bands(82, 9),
            up: line(
              "M70 140Q100 150 130 140M72 150Q100 160 128 150M80 160Q100 167 120 160",
              t.fluff[0],
              4,
              0.6,
            ),
          },
        }),
        ...(arms === "raised" &&
          raisedArms(k, dir, {
            fur: t.fur,
            pad: t.belly,
            sleeve,
            sleeveless,
            across,
            tucked: true,
          })),
        tail: "",
        wings: side
          ? group(lower(k, t, "n"), "translate(-5 1) rotate(-3 112 130)") +
            group(upper(k, t, "n"), "translate(-4 2) rotate(17 112 130)")
          : wings(k, t, "r") + mirrored(wings(k, t, "l")),
        scarf: collar(k, dir, t.fluff),
        // Rooted under its fluff and its head.
        earFar: side
          ? turned(antenna(k, t, "f"), FAR) + turned(antenna(k, t, "n"), NEAR)
          : antenna(k, t, "r") + mirrored(antenna(k, t, "l")),
        head: head(k, t, dir),
        eyes: back ? "" : side ? look(79) : look(79) + look(121),
        flame: replaced.includes("flame")
          ? ""
          : side
            ? group(forelock(k, t), "translate(-7 1)")
            : forelock(k, t),
      },
      defs: k.take(),
    };
  },
};
