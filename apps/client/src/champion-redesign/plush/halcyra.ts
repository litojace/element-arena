import { CHAMPION_OUTLINE } from "../../art-outline";
import { mixHex } from "../../champion-markings";
import {
  definitions,
  dot,
  flat,
  group,
  line,
  mirroredPath,
  mirroredStrokes,
  path,
  swelling,
  type Pt,
} from "../kit";
import type { Redesign, RedesignView } from "../registry";
import { bodyOf, furOf, headOf } from "./base";
import { onBrowEdge } from "./brow-edge";
import { feather, talons } from "./feathers";
import { PLUSH_CUT, PLUSH_ROBE } from "./garment-cut";
import { comingOut, blush, type Kit } from "./soft";
import { jointsOf } from "./joints";
import { WINGS } from "./limb-motion";

/**
 * Halcyra, polished: the kingfisher marksman. A shaggy crest, a crystal beak,
 * a brass sighting lens, and the bright streak every kingfisher wears down
 * its back.
 */
const BLUSH = "#ff86a8";
/** How dark the lens tube's wall is: its own rim's metal, turned from the light. */
const TUBE_SHADE = 0.3;
/** Skins whose hat comes down over the brow's edge in profile, gem and all. */
const UNDER_A_BRIM: ReadonlySet<string> = new Set(["halcyra-rainy-day"]);
/**
 * The beak keeps its own crystal under any skin's colors. A skin gives it a
 * color of its own by the gradient's name (skins/halcyra-beaks.ts), which it
 * looks for in the beak's own layer: so that gradient is defined there.
 */
const BEAK = { ice: "#c9f4ff", deep: "#6f8dff", ink: "#1c2456" };
type Tones = ReturnType<typeof tonesOf>;
export const tonesOf = (p: Redesign["palette"]) => ({
  p,
  fur: furOf(p, 0.26),
  /** The speckles and the streak: the brightest color it has. */
  azure: mixHex(p.glow, p.mid, 0.12),
  chest: p.accent,
  chestLit: mixHex(p.accent, "#ffe9b0", 0.5),
  brass: mixHex(p.accent, "#ffd98a", 0.55),
  brassLit: mixHex(p.accent, "#fff6e2", 0.8),
});
const speckles = (
  t: Pick<Tones, "azure">,
  places: readonly (readonly [number, number, number])[],
) => places.map(([x, y, r]) => dot(x, y, r, r * 0.76, t.azure)).join("");

// ---------------------------------------------------------------------- Crest
const CREST = {
  front: {
    edge: "M64 74Q56 48 67 31Q71 44 82 48Q80 30 97 15Q98 34 108 44Q113 29 131 24Q125 42 137 70Q120 84 100 84Q80 84 64 74Z",
    quills: "M72 60Q68 48 68 40M92 54Q90 36 95 25M116 54Q119 40 126 31",
    dots: [
      [81, 55, 2.4],
      [103, 52, 2.4],
      [127, 52, 2.2],
      [88, 42, 1.8],
      [118, 42, 1.8],
    ],
  },
  side: {
    edge: "M86 66Q90 40 112 24Q109 39 119 43Q126 27 147 21Q139 37 151 45Q145 66 132 80Z",
    quills: "M100 56Q103 42 110 32M118 58Q126 40 140 28M132 66Q142 58 146 48",
    dots: [
      [109, 49, 2.4],
      [126, 52, 2.4],
      [134, 41, 1.8],
    ],
  },
} as const;
const crest = (k: Kit, t: Tones, dir: RedesignView) => {
  const { edge, quills, dots } = CREST[dir === "left" ? "side" : "front"],
    turned = dir === "up" ? mirroredPath : (d: string) => d;
  return k.form(
    turned(edge),
    k.linear(
      "crest",
      [0, 18, 0, 72],
      [
        [0, t.fur.lit],
        [0.3, t.fur.coat],
        [0.65, t.p.mid],
        [1, t.fur.deep],
      ],
    ),
    line(turned(quills), t.p.light, 2, 0.75) +
      speckles(
        t,
        dots.map(([x, y, r]) => [dir === "up" ? 200 - x : x, y, r] as const),
      ),
    { kind: "lobe" },
  );
};

// ----------------------------------------------------------------------- Head
const FLASH = "M57 99Q59 115 79 124Q88 124 84 117Q75 111 74 102Q66 95 57 99Z";
const beak = (k: Kit, prefix: string, side: boolean) => {
  const own = definitions(prefix);
  const fill = own.linear("beak", side ? [50, 88, 50, 106] : [92, 0, 108, 0], [
    [0, "#ffffff"],
    [0.4, BEAK.ice],
    [1, BEAK.deep],
  ]);
  const art = side
    ? k.form(
        "M67 88Q48 94 34 101Q48 106 67 106Q61 97 67 88Z",
        fill,
        flat("M66 98L34 101L50 108H68Z", BEAK.ink, 0.24) +
          line("M61 93.6L45 98.4", "#ffffff", 2.4, 0.95),
      )
    : k.form(
        "M90.6 101Q100 94.6 109.4 101Q107.6 120 100 136Q92.4 120 90.6 101Z",
        fill,
        flat("M100 96L112 98V136H100Z", BEAK.ink, 0.22) +
          line("M96 103Q96.4 114 98.6 122", "#ffffff", 2.4, 0.95) +
          line("M94 102.4Q100 99 106 102.4", BEAK.ink, 1.6, 0.4),
      );
  return own.take() + art;
};
/** The gem set in its brow; in profile it stands on the brow's edge. */
const browGem = (t: Tones, side: boolean) =>
  side
    ? onBrowEdge(
        path("M0.6 -8.6L4 0L0.6 8.6L-4.4 0Z", t.p.glow, ' stroke-width="1.8"') +
          flat("M0.6 -7.4V7.4L3.4 0Z", t.p.mid, 0.6) +
          line("M-2.4 -0.6L-0.6 -4", "#ffffff", 1.5),
      )
    : path(
        "M100 59L105.6 67L100 76L94.4 67Z",
        t.p.glow,
        ' stroke-width="1.8"',
      ) +
      flat("M100 60V75L104.8 67Z", t.p.mid, 0.6) +
      line("M97 66.4L99.2 63", "#ffffff", 1.6);
/**
 * The sighting lens over its left eye, a short brass tube, and the cord that
 * hangs from it.
 */
const LENS = {
  front: {
    eye: [121, 93],
    rim: [17.4, 17.4],
    out: 0,
    cord: "M135 106Q142 112 138 120",
  },
  left: {
    eye: [79, 93],
    rim: [15, 17.4],
    out: -3.6,
    cord: "M92.6 105.6Q99.6 111.6 96 120",
  },
} as const;
const lens = (t: Tones, view: keyof typeof LENS) => {
  const { eye, rim, out, cord } = LENS[view],
    [x, y] = [eye[0] + out, eye[1]],
    [rx, ry] = rim;
  const ring = (at: number, color: string, width: number, fill = "none") =>
    `<ellipse cx="${at}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${color}" stroke-width="${width}"/>`;
  const wall = mixHex(t.brass, "#000000", TUBE_SHADE);
  // The tube's wall, from the head out to the rim, seen on its near side.
  const base = eye[0] + 2.4,
    [wide, high] = [rx + 2, ry + 2];
  const tube =
    `M${x} ${y - high}H${base}A${wide} ${high} 0 0 1 ${base} ${y + high}H${x}` +
    `A${wide} ${high} 0 0 0 ${x} ${y - high}Z`;
  return (
    (out ? path(tube, wall, ' stroke-width="1.5"') : "") +
    ring(x, t.p.dark, 6.4, `${t.p.glow}24`) +
    ring(x, t.brass, 3.4) +
    line(
      `M${x - rx * 0.9} ${y - 7.6}Q${x - rx * 0.63} ${y - 15.6} ${x - rx * 0.12} ${y - 17.2}`,
      t.brassLit,
      2,
    ) +
    line(
      `M${x} ${y - ry - 2.2}v4M${x - rx - 2.2} ${y}h4M${x + rx - 1.8} ${y}h4M${x} ${y + ry - 1.8}v4`,
      t.p.dark,
      2,
      0.8,
    ) +
    line(cord, t.p.dark, 4.6) +
    line(cord, t.brass, 2.2)
  );
};
/** A skin may take either. */
const sights = (gem: string, glass: string) =>
  `<g data-swap="1">${gem + glass}</g>`;
const head = (k: Kit, t: Tones, dir: RedesignView) => {
  if (dir === "up")
    return headOf(
      k,
      t.fur,
      "front",
      flat(
        "M100 70Q109 88 105 128H95Q91 88 100 70Z",
        k.linear(
          "nape",
          [0, 72, 0, 118],
          [
            [0, t.azure, 0],
            [0.5, t.azure, 0.9],
            [1, t.azure],
          ],
        ),
      ) +
        speckles(t, [
          [82, 80, 2.6],
          [118, 80, 2.6],
          [76, 93, 2.4],
          [124, 93, 2.4],
          [86, 98, 2.2],
          [114, 98, 2.2],
        ]),
    );
  if (dir === "left")
    return headOf(
      k,
      t.fur,
      "round",
      flat(
        "M58 102Q62 118 88 125Q96 122 91 117Q81 112 79 104Q68 97 58 102Z",
        "#ffffff",
      ) +
        speckles(t, [
          [104, 66, 2.2],
          [115, 72, 2.4],
          [123, 82, 2.4],
          [111, 82, 2],
        ]) +
        blush(k, [[98, 108]], BLUSH, [9.6, 6]),
    );
  return headOf(
    k,
    t.fur,
    "front",
    flat(FLASH, "#ffffff") +
      flat(mirroredPath(FLASH), "#ffffff") +
      speckles(t, [
        [83, 68, 2.2],
        [117, 68, 2.2],
        [72, 75, 2],
        [128, 75, 2],
      ]) +
      blush(
        k,
        [
          [68, 109],
          [132, 109],
        ],
        BLUSH,
        [9.6, 6],
      ),
  );
};

// ---------------------------------------------------------------------- Wings
const plumage = (k: Kit, t: Pick<Tones, "p" | "fur">, name: string) =>
  k.linear(
    name,
    [0, 116, 0, 172],
    [
      [0, t.fur.coat],
      [0.4, t.p.mid],
      [1, mixHex(t.p.mid, t.p.dark, 0.55)],
    ],
  );
const WING = {
  /** Held at its side like an arm, on the viewer's right. */
  front:
    "M117 121Q136 120 143 137Q148 152 141 168Q134 167 132 160Q128 165 123 160Q123 154 118 152Q113 136 117 121Z",
  side: "M98 121Q113 117 119 131Q125 146 134 160Q127 166 119 161Q115 168 107 162Q101 163 96 156Q89 137 98 121Z",
  back: "M103 116Q132 114 140 136Q145 156 135 172Q127 170 125 162Q119 167 115 160Q108 160 107 152Q100 134 103 116Z",
};
const coverts = {
  front: "M118 134q5 6 10 1q5 5 11-1M120 145q5 6 10 1q5 5 12-1",
  side: "M97 134q5 6 10 1q5 5 10-1M99 146q5 6 10 1q6 5 13-1",
  back: "M106 131q5.4 6 11 1q5.6 5 11 0q4 3 8-1M108 144q5.4 6 11 1q5.6 5 11 0q4 3 8-1",
};
export const wing = (
  k: Kit,
  t: Pick<Tones, "p" | "fur" | "azure">,
  view: keyof typeof WING,
  name: string,
  mirror = false,
  cut: { shape: string; outline?: string } = {
    shape: mirror ? mirroredPath(WING[view]) : WING[view],
  },
) =>
  k.form(
    cut.shape,
    plumage(k, t, name),
    line(
      mirror ? mirroredStrokes(coverts[view]) : coverts[view],
      t.fur.lit,
      2.2,
      0.75,
    ) +
      speckles(
        t,
        (
          {
            front: [
              [124, 128, 2.4],
              [133, 129, 2.2],
              [127, 141, 2.2],
              [137, 140, 2.2],
            ],
            side: [
              [103, 127, 2.4],
              [111, 128, 2.2],
              [106, 141, 2.2],
              [116, 141, 2.2],
            ],
            back: [
              [112, 124, 2.4],
              [123, 124, 2.4],
              [117, 138, 2.2],
              [129, 138, 2.2],
            ],
          } as const
        )[view].map(([x, y, r]) => [mirror ? 200 - x : x, y, r]),
      ),
    { kind: "lobe", outline: cut.outline },
  );
/**
 * A spread wing leaves the body as the others' raised arms do
 * (plush/raised-arm.ts): its root runs on into the coat, and its two lines
 * begin there from nothing (on the viewer's right).
 */
const SPREAD = {
  shape:
    "M115 106H126Q131 122 133 124.5Q139.5 128.5 143 137Q148 152 141 168Q134 167 132 160Q128 165 123 160Q123 154 118 152Q115.5 144 115.25 136.25Z",
  edge: "M133 124.5Q139.5 128.5 143 137Q148 152 141 168Q134 167 132 160Q128 165 123 160Q123 154 118 152Q115.5 144 115.25 136.25L115.2 130",
  ends: [
    [
      [134.4, 125.4],
      [133, 124.5],
      [130, 122.6],
      [127, 119.6],
      [125, 116],
    ],
    [
      [115.2, 131.8],
      [115.2, 130],
      [115, 126.6],
      [114.8, 123],
      [114.8, 119.4],
    ],
  ],
  /** Where its coat comes out of the body's, and is all there. */
  root: [
    [119, 116],
    [120, 122.5],
  ],
} as const;
const spread = (
  k: Kit,
  t: Pick<Tones, "p" | "fur" | "azure">,
  name: string,
  mirror = false,
) => {
  const at = ([x, y]: Pt): Pt => [mirror ? 200 - x : x, y],
    turn = (d: string) => (mirror ? mirroredPath(d) : d),
    [from, to] = SPREAD.root;
  return comingOut(
    k,
    `${name}root`,
    wing(k, t, "front", name, mirror, {
      shape: turn(SPREAD.shape),
      outline: turn(SPREAD.edge),
    }) +
      SPREAD.ends
        .map((end) => flat(swelling(end.map(at), CHAMPION_OUTLINE), t.fur.ink))
        .join(""),
    at(from),
    at(to),
  );
};
/** Over a costume: swung out from the shoulder, and back in profile. */
const OPEN = {
  left: "translate(-8 0) rotate(12 82 124)",
  right: "translate(8 0) rotate(-12 118 124)",
  side: "translate(9 0) rotate(-14 104 124)",
};
const tail = (t: Tones, x: number, turn: number) =>
  [-20, 20, 0]
    .map((spread) =>
      feather(
        [x, 157],
        [6.4, spread ? 25 : 29],
        turn + spread,
        spread ? t.fur.mid : t.azure,
        spread ? t.fur.lit : t.p.mid,
      ),
    )
    .join("");

/** Where a folded wing leaves the body, its top edge sloping out. */
const onWing = (at: readonly [number, number], turn: number) => ({
  rest: { at, turn },
  raised: { at, turn },
});

export const halcyraPolished: Redesign = {
  overBrow: "always",
  browGearSet: true,
  palette: {
    light: "#eaf1ff",
    mid: "#5c86fa",
    dark: "#1d2a63",
    glow: "#a9f1ff",
    accent: "#ff9a4a",
  },
  ...WINGS,
  raisedArms: ["down"],
  raisedAsResting: "bare",
  garmentCut: PLUSH_CUT,
  longCut: PLUSH_ROBE,
  pivots: jointsOf({
    arm: [120, 125],
    tail: [120, 157],
    side: { arm: [106, 126], tail: [124, 157] },
    backTail: [100, 157],
  }),
  shoulders: {
    // From behind the wings cover them.
    down: onWing([132, 128], 42),
    left: onWing([110, 130], 50),
  },
  castHand: {
    down: { part: "armR", at: [138, 160] },
    left: { part: "armR", at: [98, 148] },
    up: { part: "wings", at: [131, 163] },
  },
  groundDrop: 5.7,
  draw({
    dir,
    arms,
    across,
    eye,
    prefix,
    palette,
    replaced,
    crowned,
    leftNear,
    skin,
  }) {
    const k = definitions(prefix),
      t = tonesOf(palette),
      side = dir === "left",
      back = dir === "up";
    const look = (x: number) => eye(x, palette.glow, 8.6, 10.6);
    const down = (x: number) =>
      line(
        `M${x - 12} 142q4 5 8 0q4 5 8 0q4 5 8 0M${x - 8} 152q4 5 8 0q4 5 8 0`,
        t.chestLit,
        2.2,
        0.9,
      );
    const { body } = bodyOf(k, dir, {
      fur: t.fur,
      belly: k.linear(
        "chest",
        [0, 128, 0, 172],
        [
          [0, t.chestLit],
          [0.4, t.chest],
          [1, mixHex(t.chest, "#8a2c10", 0.35)],
        ],
      ),
      marks: {
        down: down(100),
        left: down(82),
        up: flat("M95 108H105Q108 140 104 172H96Q92 140 95 108Z", t.azure),
      },
    });
    const toe = (mix: number) => mixHex(t.chest, "#a8401c", mix * 1.4);
    const bare = replaced.includes("flame");
    // Over a costume (which takes the scarf off: SkinArt.replaces) the wings
    // hang apart, so the garment shows between them.
    const dressed = replaced.includes("scarf");
    const apart = dressed ? 9 : 0;
    const swung = (art: string, turn: string) =>
      dressed ? group(art, turn) : art;
    const inFront = (name: string, mirror = false) =>
      arms === "raised" && !dressed && !across
        ? spread(k, t, name, mirror)
        : wing(k, t, "front", name, mirror);
    return {
      layers: {
        body,
        legL: talons(toe, side ? 90 : 87),
        legR: talons(toe, side ? 109 : 113),
        armL: back || side ? "" : swung(inFront("wingL", true), OPEN.left),
        armR: back
          ? ""
          : side
            ? swung(wing(k, t, "side", "wingR"), OPEN.side)
            : swung(inFront("wingR"), OPEN.right),
        wings: back
          ? group(wing(k, t, "back", "wingL", true), `translate(${-apart} 0)`) +
            group(wing(k, t, "back", "wingR"), `translate(${apart} 0)`)
          : "",
        tail: back ? tail(t, 100, 180) : tail(t, side ? 124 : 120, 114),
        earFar: replaced.includes("ears") ? "" : crest(k, t, dir),
        ears: "",
        head: head(k, t, dir),
        eyes: back ? "" : side ? look(79) : look(79) + look(121),
        flame: back
          ? ""
          : `<g data-keep="beak">${beak(k, prefix, side)}</g>${
              bare
                ? ""
                : sights(
                    crowned || (side && UNDER_A_BRIM.has(skin ?? ""))
                      ? ""
                      : browGem(t, side),
                    side && !leftNear ? "" : lens(t, side ? "left" : "front"),
                  )
            }`,
      },
      defs: k.take(),
    };
  },
};
