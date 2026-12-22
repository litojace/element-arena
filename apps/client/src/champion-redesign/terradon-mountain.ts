import { mixHex } from "../champion-markings";
import { dot, flat, line, path, stone, type Pt } from "./kit";
import type { Kit, Tones } from "./terradon-tones";

/** The mountain Terradon carries, and the rim of the shell it stands in. */

// ------------------------------------------------------------------ Mountain
/** Rock, light from the upper left, over the height of the mountain. */
const rockFill = (k: Kit, t: Tones, behind = false) =>
  k.linear("rock", behind ? [160, -10, 70, 170] : [40, -10, 130, 170], [
    [0, t.rockLight],
    [0.45, t.rock],
    [1, t.rockDark],
  ]);

/** One flower of the meadow. */
export const flower = (x: number, y: number, petal: string, r = 2.6) =>
  [0, 1, 2, 3, 4]
    .map((i) => {
      const a = (i * 2 * Math.PI) / 5;
      return dot(
        x + Math.cos(a) * r,
        y + Math.sin(a) * r,
        r * 0.86,
        r * 0.86,
        petal,
      );
    })
    .join("") + dot(x, y, r * 0.62, r * 0.62, "#fff3a0");

/**
 * The foot of the mountain is a tortoise's shell again: a row of big plates,
 * each `[center x, half width]`, moss hanging over their tops.
 */
function scutes(
  k: Kit,
  t: Tones,
  plates: readonly (readonly [number, number])[],
  down = 0,
) {
  const fill = k.linear(
    "scute",
    [60, 108, 90, 164],
    [
      [0, mixHex(t.rockLight, t.p.light, 0.12)],
      [1, t.rock],
    ],
  );
  const edge = ` stroke="${t.rockDark}" stroke-width="2.4"`;
  return plates
    .map(([x, w]) => {
      const y = 106 + down;
      return (
        path(
          stone(
            [
              [x - w * 0.55, y],
              [x + w * 0.55, y],
              [x + w, y + 24],
              [x + w * 0.6, y + 52],
              [x - w * 0.6, y + 52],
              [x - w, y + 24],
            ],
            5,
          ),
          fill,
          edge,
        ) +
        line(
          `M${x - w * 0.62} ${y + 24}L${x - w * 0.36} ${y + 38}M${x - w * 0.62} ${y + 24}L${x - w * 0.42} ${y + 14}`,
          t.p.light,
          2,
          0.5,
        )
      );
    })
    .join("");
}

/**
 * The mountain as the front sees it: one summit on the viewer's left, then a
 * low ridge, so the head, and any hat, stands clear of the rock from both
 * sides. No wider than the circle it can be hit in (RULES.radius). Light
 * falls from the upper left; from behind the drawing is mirrored, so its
 * other slopes are the lit ones.
 */
export function mountainFront(k: Kit, t: Tones, name: string, behind = false) {
  const edge: Pt[] = [
    [40, 150],
    [23, 128],
    [24, 106],
    [30, 86],
    [33, 64],
    [41, 42],
    [44, 20],
    [54, -2],
    [61, -22],
    [69, -30],
    [77, -16],
    [84, 6],
    [92, 26],
    [102, 42],
    [114, 52],
    [126, 49],
    [138, 60],
    [149, 62],
    [158, 55],
    [165, 66],
    [168, 82],
    [175, 100],
    [177, 128],
    [160, 150],
  ];
  const [left, right] = behind
    ? [t.rockDark, t.rockLight]
    : [t.rockLight, t.rockDark];
  const [snowLeft, snowRight] = behind
    ? [t.snowShade, t.snow]
    : [t.snow, t.snowShade];
  const art =
    // The slopes on the right, then those on the left.
    flat(
      "M69 -34L78 -16L85 6L93 26L103 42L115 52L110 78L116 120H76L72 72L80 48L71 26L74 4ZM158 50L166 66L169 82L176 100L180 112V130L162 118L160 92L150 80L155 68Z",
      right,
      0.62,
    ) +
    flat(
      "M69 -34L52 -4L42 20L39 42L31 64L29 80L37 74L46 48L53 54L60 26L66 0ZM158 53L148 62L140 76L146 84L154 72L159 78ZM126 47L112 52L104 66L112 74L120 62L127 66Z",
      left,
      0.75,
    ) +
    // Ledges: the strata show where the rock breaks.
    line(
      "M34 68L47 72L57 64M74 62L88 66M126 78L142 76M80 34L90 38",
      t.rockDark,
      1.8,
      0.55,
    ) +
    // Snow, and its other half.
    flat(
      "M69 -38L40 28L46 19L51 28L58 15L64 27L71 13L77 22L83 14L94 30L80 -12Z",
      snowLeft,
    ) +
    flat(
      "M69 -38L74 -8L68 11L64 27L71 13L77 22L83 14L94 30L80 -12Z",
      snowRight,
      behind ? 1 : 0.75,
    ) +
    scutes(k, t, [
      [34, 13],
      [63, 17],
      [100, 22],
      [137, 17],
      [166, 13],
    ]) +
    // The meadow hangs over their tops, from the foot of the rock.
    flat(
      "M13 118Q16.5 96 28.7 88Q33.9 74 44.3 80Q53 72 61.7 82Q79.1 72 100 80Q120.9 72 138.3 82Q147 72 155.7 80Q167.9 76 171.3 90Q183.5 98 187 118L180 124L166.1 116L152.2 126L136.5 118L119.1 128L100 120L80.9 128L63.5 118L47.8 126L33.9 116L20 124Z",
      t.mossDark,
    ) +
    flat(
      "M13 112Q20 100 32.1 96Q39.1 84 49.5 90Q60 82 70.4 92Q86.1 84 100 91Q113.9 84 129.6 92Q143.5 82 153.9 90Q166.1 86 169.6 100Q180 104 187 112Q183.5 120 178.3 116Q173.1 108 166.1 111Q159.2 124 152.2 121Q147 110 137.4 113Q129.6 126 119.1 123Q110.4 112 100 115Q89.6 112 80.9 123Q70.4 126 62.6 113Q53 110 47.8 121Q40.8 124 33.9 111Q26.9 108 21.7 116Q16.5 120 13 112Z",
      t.moss,
    ) +
    flat(
      "M23.4 106Q28.7 100 39.1 98Q46.1 92 53 97Q42.6 99 37.4 105ZM77.4 97Q89.6 90 98.3 96Q87.8 97 82.6 102ZM143.5 95Q155.7 90 162.6 98Q157.4 98 152.2 101ZM110.4 97Q119.1 91 126.1 96Q119.1 97 115.7 101Z",
      t.mossLight,
      0.85,
    ) +
    flower(36, 105, "#ffb3d1", 2.8) +
    flower(162, 106, "#ffffff", 2.8);
  return k
    .form(stone(edge, 6), rockFill(k, t, behind), art, {
      extra: ` data-mark="lobe"`,
    })
    .replace("<path", `<path data-view="${name}"`);
}

/**
 * The shell's rim: the ring of plates a tortoise's shell ends in, each worn
 * round at its outer edge. An ellipse, from angle `from` to `to` (radians).
 */
export function rim(
  k: Kit,
  t: Tones,
  [cx, cy, rx, ry]: readonly [number, number, number, number],
  thick: readonly [number, number],
  plates: number,
  from = 0,
  to = Math.PI * 2,
) {
  const fill = k.linear(
    "rim",
    [cx - rx, cy - ry, cx + rx * 0.5, cy + ry],
    [
      [0, mixHex(t.rockLight, t.p.light, 0.45)],
      [0.55, mixHex(t.rockLight, t.p.mid, 0.4)],
      [1, mixHex(t.rockLight, t.rock, 0.45)],
    ],
  );
  const at = (a: number, out: number) =>
    `${(cx + Math.cos(a) * (rx + out * thick[0])).toFixed(1)} ${(cy + Math.sin(a) * (ry + out * thick[1])).toFixed(1)}`;
  const step = (to - from) / plates;
  let art = "";
  for (let i = 0; i < plates; i++) {
    const a = from + i * step,
      b = a + step,
      m = (a + b) / 2;
    art +=
      path(
        `M${at(a, -1)}L${at(a, 0.72)}Q${at(m, 1.5)} ${at(b, 0.72)}L${at(b, -1)}Q${at(m, -1.1)} ${at(a, -1)}Z`,
        fill,
      ) +
      line(
        `M${at(a + step * 0.24, 0.35)}Q${at(m, 0.72)} ${at(b - step * 0.24, 0.35)}`,
        t.p.light,
        1.5,
        0.55,
      );
  }
  return art;
}

/**
 * The mountain in profile, facing left: a low shoulder toward the neck, the
 * summit over the hip, the slope running down its back to the rim.
 */
export function mountainSide(k: Kit, t: Tones) {
  const edge: Pt[] = [
    [98, 96],
    [100.5, 66],
    [108.1, 46],
    [114.8, 34.5],
    [121.5, 25.3],
    [128.2, 3.2],
    [135, -15.2],
    [142.5, -28.1],
    [150.9, -13.4],
    [155.1, 6.9],
    [162.7, 25.3],
    [165.2, 50],
    [172.8, 72],
    [175.3, 92],
    [182, 110],
    [180.3, 134],
    [166.9, 154],
    [141.7, 166],
    [114.8, 168],
    [103, 140],
  ];
  const art =
    // The back slope, in shade.
    flat(
      "M142.5 -33.6L152.6 -13.4L156.8 6.9L164.4 25.3L166.9 50L174.4 72L187 110V130L168.6 118L161.8 88L150.1 64L155.1 44L146.7 23.4L148.4 3.2Z",
      t.rockDark,
      0.6,
    ) +
    // The lit planes, and the shoulder toward the neck.
    flat(
      "M142.5 -33.6L133.3 -15.2L126.6 5L119.8 27.1L123.2 56L131.6 44L136.6 50L141.7 23.4L144.2 -0.5Z",
      t.rockLight,
      0.7,
    ) +
    flat(
      "M114.8 32.6L106.4 46L99.7 66V84L109.8 74L116.5 52Z",
      t.rockLight,
      0.7,
    ) +
    line(
      "M126.6 74L140 72M151.8 66L165.2 66M106.4 78L118.2 82M153.4 30.8L161.8 30.8",
      t.rockDark,
      1.8,
      0.55,
    ) +
    flat(
      "M142.5 -33.6L119.8 27.1L126.6 18.8L131.6 27.1L138.3 14.2L143.4 26.2L149.2 14.2L154.3 22.5L159.3 16.1L166.9 25.3L155.1 -6Z",
      t.snow,
    ) +
    flat(
      "M142.5 -33.6L147.6 -4.2L145 12.4L143.4 26.2L149.2 14.2L154.3 22.5L159.3 16.1L166.9 25.3L155.1 -6Z",
      t.snowShade,
      0.75,
    ) +
    scutes(
      k,
      t,
      [
        [118.2, 12.3],
        [141.7, 16.7],
        [167.7, 14.1],
      ],
      8,
    ) +
    flat(
      "M91.3 100Q106.4 84 119.8 92Q131.6 80 143.4 90Q155.1 80 165.2 90Q180.3 98 187 122L177 134L163.5 124L148.4 136L133.3 126L118.2 134L91.3 128Z",
      t.mossDark,
    ) +
    flat(
      "M91.3 110Q106.4 94 119.8 101Q131.6 90 143.4 100Q155.1 91 165.2 100Q178.6 106 187 118Q182 130 175.3 126Q170.2 118 163.5 121Q156.8 134 148.4 131Q143.4 120 135 124Q128.2 132 119.8 128Q109.8 120 91.3 126Z",
      t.moss,
    ) +
    flat(
      "M124.9 104Q133.3 97 141.7 103Q135 104 131.6 109Q124.9 109 119.8 111ZM153.4 101Q161.8 98 166.9 106Q160.2 104 155.1 107Z",
      t.mossLight,
      0.85,
    ) +
    flower(159, 112, "#ffffff", 2.8);
  return k.form(stone(edge, 6), rockFill(k, t), art, {
    extra: ` data-mark="lobe"`,
  });
}
