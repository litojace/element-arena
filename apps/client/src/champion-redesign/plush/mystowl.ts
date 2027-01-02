import { backMark } from "../back-mark";
import { mark } from "../../art/marks";
import { mixHex } from "../../champion-markings";
import { commonMarks } from "../../skins/common-marks";
import { definitions, flat, group, line, mirrored, path } from "../kit";
import type { Redesign, RedesignView } from "../registry";
import { bodyOf, furOf, headOf } from "./base";
import { onBrowEdge } from "./brow-edge";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { feather, talons } from "./feathers";
import { crystal, star } from "./materials";
import { blush, lampLight, type Kit } from "./soft";
import { jointsOf } from "./joints";

/**
 * Mystowl, polished: the small astral owl. It folds its wings round itself
 * like a cloak, and the cloak is lined with a night sky.
 */
const BLUSH = "#ff5fa8";
const IRIS = "#c86bff";
type Tones = ReturnType<typeof tonesOf>;
const tonesOf = (p: Redesign["palette"]) => ({
  p,
  fur: furOf(p, 0.3),
  /** The pale down of its face and chest. */
  down: mixHex(p.accent, "#ffffff", 0.35),
  downDeep: mixHex(p.accent, p.mid, 0.4),
  night: mixHex(p.dark, p.mid, 0.12),
  nightLit: mixHex(p.dark, p.mid, 0.5),
  gem: [mixHex(p.glow, "#ffffff", 0.2), mixHex(p.glow, p.mid, 0.6)] as const,
});

// ------------------------------------------------------------------- Feathers
/** Three plumes on the viewer's right, the tallest tipped with a star. */
const plumes = (k: Kit, t: Tones, name: string) => {
  const lit = (part: string, length: number, tip: string, root: string) =>
    k.linear(
      `${name}${part}`,
      [0, 0, 0, -length],
      [
        [0, root],
        [0.5, mixHex(root, tip, 0.45)],
        [1, tip],
      ],
    );
  return (
    feather(
      [124, 72],
      [9, 37],
      66,
      lit("c", 37, "#ffffff", t.downDeep),
      t.p.mid,
    ) +
    feather(
      [121, 69],
      [9.4, 47],
      47,
      lit("b", 47, t.fur.lit, t.p.mid),
      t.fur.deep,
    ) +
    feather(
      [115, 68],
      [9.8, 50],
      26,
      lit("a", 50, t.fur.coat, t.fur.deep),
      t.fur.lit,
    ) +
    lampLight(k, `${name}star`, t.p.glow, [138, 21, 11], 0.8) +
    star(138, 21, 7, mixHex(t.p.glow, "#ffffff", 0.4))
  );
};

// ----------------------------------------------------------------------- Head
const DISC = {
  front:
    "M100 77Q92 64 77 68Q60 74 60 94Q63 114 100 118Q137 114 140 94Q140 74 123 68Q108 64 100 77Z",
  side: "M52 82Q60 66 78 67Q98 70 101 90Q101 110 82 119Q62 122 52 112Z",
};
const beak = (t: Tones, d: string) =>
  path(d, mixHex(t.p.glow, "#ffffff", 0.1), ' stroke-width="1.8"');
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  if (dir === "up")
    return headOf(
      k,
      t.fur,
      "front",
      line(
        "M84 74q4 4 8 0M96 72q4 4 8 0M108 74q4 4 8 0M78 86q4 4 8 0M90 85q4 4 8 0M102 85q4 4 8 0M114 86q4 4 8 0M84 98q4 4 8 0M96 97q4 4 8 0M108 98q4 4 8 0",
        t.fur.lit,
        2.2,
        0.6,
      ),
    );
  const side = dir === "left",
    d = side ? DISC.side : DISC.front;
  const disc =
    flat(
      d,
      k.linear(
        "disc",
        [0, 66, 0, 120],
        [
          [0, "#ffffff"],
          [0.5, t.down],
          [1, t.downDeep],
        ],
      ),
    ) + line(d, t.fur.deep, 2.4, 0.55);
  return (
    headOf(
      k,
      t.fur,
      side ? "round" : "front",
      disc +
        blush(
          k,
          side
            ? [[93, 107]]
            : [
                [69, 108],
                [131, 108],
              ],
          BLUSH,
          [10, 6.2],
        ),
    ) +
    beak(
      t,
      side
        ? "M58.4 98Q51.6 98.4 49.6 105Q54.6 106.8 59.4 105Z"
        : "M95.4 101Q100 97.4 104.6 101Q104 107 100 111Q96 107 95.4 101Z",
    )
  );
};
/** The brow gem, held in a crescent moon. */
const diadem = (t: Tones, side: boolean) => {
  const moon = (d: string) =>
    path(d, mixHex(t.p.glow, "#ffffff", 0.35), ' stroke-width="1.8"');
  // In profile: the moon's near horn, lying back along the brow, and the gem
  // standing before it.
  if (side)
    return (
      onBrowEdge(
        moon(
          "M8 -17Q-3.4 -11 -4.4 0Q-4.6 7 0.4 10.6Q5 6.4 4.2 -1Q4 -9.6 8 -17Z",
        ),
      ) + crystal([69.6, 57.6], [4.6, 10.6], t.gem, 18)
    );
  return (
    moon("M85 57Q86 73 100 74Q114 73 115 57Q109 66 100 66Q91 66 85 57Z") +
    crystal([100, 57], [6.6, 10.6], t.gem)
  );
};

/** Skins whose cap or hat comes down over the diadem: it would poke through. */
const UNDER_A_BRIM: ReadonlySet<string> = new Set([
  "mystowl-scholar",
  "mystowl-witchs-familiar",
]);

// ---------------------------------------------------------------------- Cloak
const NIGHT = [
  [0, 0, 3.6],
  [6, 12, 2.4],
  [-3, 21, 2.8],
] as const;
/** A star of a wing, named for the skin that joins them (Goldmend). */
const wingStar = (x: number, y: number, r: number, fill: string) =>
  mark(star(x, y, r, fill), "star", [x, y, r]);
const sky = (t: Tones, x: number, y: number) =>
  NIGHT.map(([dx, dy, r], i) =>
    wingStar(x + dx, y + dy, r, i % 2 ? "#ffffff" : t.p.glow),
  ).join("");
const plumage = (k: Kit, t: Tones, name: string) =>
  k.linear(
    name,
    [0, 112, 0, 172],
    [
      [0, t.fur.coat],
      [0.45, t.p.mid],
      [1, t.fur.deep],
    ],
  );
/** A wing held open a little: its lining is the sky. */
const openWing = (k: Kit, t: Tones, name: string) =>
  k.form(
    "M116 116Q146 116 156 140Q163 156 159 167Q152 171 147 164Q142 173 134 167Q127 172 120 162Z",
    plumage(k, t, name),
    flat("M112 118Q136 126 142 144Q146 158 143 180H112Z", t.night) +
      line("M116 119Q137 127 142.6 145Q146 158 143 172", t.down, 2.4, 0.9) +
      sky(t, 133, 137) +
      line(
        "M150 140Q155 150 155 160M147 131Q151 136 153 142",
        t.fur.lit,
        2.2,
        0.65,
      ),
    { kind: "lobe" },
  );
/** The near wing, folded over its side. */
const foldedWing = (k: Kit, t: Tones) =>
  k.form(
    "M97 124Q112 115 126 128Q137 142 160 158Q164 164 156 167Q146 171 136 169Q112 170 100 154Q90 137 97 124Z",
    plumage(k, t, "wing"),
    flat("M100 146Q122 146 134 138L170 150V180H100Z", t.nightLit) +
      flat("M106 160Q128 160 142 152L170 160V180H106Z", t.night) +
      line("M99 142q5 7 11 1q5 7 11 0q5 5 10-3", t.down, 2.4, 0.9) +
      line("M100 131q4.6 5.6 9.6 0.6q4.6 5 9 0", t.fur.lit, 2.2, 0.7) +
      wingStar(122, 154, 3.6, t.p.glow) +
      wingStar(137, 160, 3, "#ffffff") +
      wingStar(150, 162, 2.4, t.p.glow),
    { kind: "lobe" },
  );
/** Half the closed cloak, from behind. */
const closedWing = (k: Kit, t: Tones, name: string) =>
  k.form(
    "M100 115Q128 111 137 130Q146 150 143 166Q136 171 130 165Q124 174 115 168Q107 173 100 165Z",
    plumage(k, t, name),
    flat("M96 138Q108 146 118 139Q128 145 148 136V180H96Z", t.nightLit) +
      flat("M96 150Q108 158 119 151Q130 157 150 148V180H96Z", t.night) +
      line("M100 128q6 7 12 1q6 6 12 0q5 5 10-1", t.fur.lit, 2.2, 0.65) +
      line("M100 141Q109 146 118 139Q128 145 142 138", t.down, 2.2, 0.85),
    { kind: "lobe" },
  );
/**
 * From behind over a costume: the wings hang at its sides, so the garment
 * shows between them.
 */
const partedBack = (k: Kit, t: Tones) => {
  const half = (name: string) =>
    group(
      closedWing(k, t, name) +
        wingStar(118, 158, 3.6, t.p.glow) +
        wingStar(131, 153, 2.6, "#ffffff"),
      "translate(36 0) scale(.8 1) rotate(-5 118 116)",
    );
  return half("r") + mirrored(half("l"));
};
const cloakBack = (k: Kit, t: Tones, skin: string | null) =>
  // Each wing with its own stars, so a skin can join them (Goldmend).
  `<g>${
    closedWing(k, t, "r") +
    wingStar(118, 158, 3.6, t.p.glow) +
    wingStar(131, 153, 2.6, "#ffffff")
  }</g>` +
  mirrored(
    closedWing(k, t, "l") +
      wingStar(120, 159, 2.8, "#ffffff") +
      wingStar(131, 154, 3.4, t.p.glow),
  ) +
  backMark(
    "crescent",
    path(
      "M96 119Q87 126 94 134.6Q104 139 110 130.6Q102 132.4 98.6 127.6Q96.4 123.6 96 119Z",
      mixHex(t.p.glow, "#ffffff", 0.35),
      ' stroke-width="1.6"',
    ),
    skin,
  );

// ---------------------------------------------------------------------- Tail
const tail = (t: Tones, x: number, turn: number) =>
  [-24, 24, 0]
    .map((spread) =>
      feather(
        [x, 157],
        [7, 23],
        turn + spread,
        spread ? t.fur.mid : t.fur.coat,
        t.fur.lit,
      ),
    )
    .join("");

export const mystowlPolished: Redesign = {
  overBrow: "side",
  browGearSet: true,
  palette: {
    light: "#ffe9f7",
    mid: "#ff85d3",
    dark: "#54205f",
    glow: "#9ff7ff",
    accent: "#ffd6f0",
  },
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  pivots: jointsOf({
    tail: [122, 157],
    side: { tail: [128, 157] },
    backTail: [100, 157],
  }),
  castHand: {
    down: { part: "wings", at: [150, 160] },
    left: { part: "wings", at: [97, 142] },
    up: { part: "wings", at: [134, 160] },
  },
  groundDrop: 5.6,
  draw({ dir, eye, prefix, palette, replaced, skin }) {
    const k = definitions(prefix),
      t = tonesOf(palette),
      side = dir === "left",
      back = dir === "up";
    const iris = commonMarks(skin).iris?.color ?? IRIS;
    const look = (x: number) => eye(x, iris, 9.4, 11);
    const bib = (x: number) =>
      line(
        `M${x - 12} 140q4 5 8 0q4 5 8 0q4 5 8 0M${x - 8} 149q4 5 8 0q4 5 8 0M${x - 4} 158q4 5 8 0`,
        t.p.mid,
        2.2,
        0.75,
      );
    const { body } = bodyOf(k, dir, {
      fur: t.fur,
      belly: t.down,
      marks: { down: bib(100), left: bib(82) },
    });
    const toe = (mix: number) => mixHex(palette.glow, palette.mid, mix);
    // Every costume, and nothing else, takes the scarf off (SkinArt.replaces).
    const dressed = replaced.includes("scarf");
    const crest =
      replaced.includes("flame") || back || UNDER_A_BRIM.has(skin ?? "");
    return {
      layers: {
        body,
        armL: "",
        armR: "",
        legL: talons(toe, side ? 90 : 86),
        legR: talons(toe, side ? 108 : 114),
        tail: back ? tail(t, 100, 180) : tail(t, side ? 128 : 122, 116),
        wings: side
          ? foldedWing(k, t)
          : back
            ? dressed
              ? partedBack(k, t)
              : cloakBack(k, t, skin)
            : openWing(k, t, "r") + mirrored(openWing(k, t, "l")),
        earFar: side
          ? group(plumes(k, t, "n"), "translate(-6 0)")
          : plumes(k, t, "r") + mirrored(plumes(k, t, "l")),
        ears: "",
        head: head(k, t, dir),
        eyes: back ? "" : side ? look(77) : look(79) + look(121),
        flame: crest ? "" : diadem(t, side),
      },
      defs: k.take(),
    };
  },
};
