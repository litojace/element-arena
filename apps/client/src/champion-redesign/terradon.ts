import { mixHex } from "../champion-markings";
import { definitions, dot, flat, group, line, mirrored, path } from "./kit";
import type { Layers, Redesign } from "./registry";
import { flower } from "./plants";
import { mountainFront, mountainSide, rim } from "./terradon-mountain";
import { tonesOf, type Kit, type Tones } from "./terradon-tones";

/**
 * Terradon, the tortoise that carries a mountain. One idea: the shell IS the
 * landscape (terradon-mountain.ts). Skin is pale sand so the sleepy face
 * stands off the dark rock.
 */
// ---------------------------------------------------------------------- Body
/** Belly plates: warm horn, split down the middle and across. */
function plastron(k: Kit, t: Tones, d: string, seams: string, shadow: string) {
  const fill = k.linear(
    "belly",
    [80, 112, 116, 166],
    [
      [0, mixHex(t.p.light, "#ffffff", 0.35)],
      [0.5, t.p.light],
      [1, mixHex(t.p.mid, t.p.light, 0.2)],
    ],
  );
  return k.form(
    d,
    fill,
    line(seams, t.skinShade, 1.9, 0.6) + flat(shadow, t.rockDark, 0.34),
  );
}
const skinFill = (k: Kit, t: Tones) =>
  k.linear(
    "limb",
    [70, 122, 110, 178],
    [
      [0, mixHex(t.p.light, t.p.mid, 0.3)],
      [0.5, t.p.mid],
      [1, t.skinShade],
    ],
  );
/** A pillar of a leg with three blunt nails. */
function leg(
  k: Kit,
  t: Tones,
  x: number,
  nails: readonly number[] = [-8.5, 0, 8.5],
) {
  const d = `M${x - 11} 148Q${x - 14} 160 ${x - 14.5} 169Q${x - 14} 176 ${x} 176.5Q${x + 14} 176 ${x + 14.5} 169Q${x + 14} 160 ${x + 11} 148Z`;
  return k.form(
    d,
    skinFill(k, t),
    flat(
      `M${x - 18} 145H${x + 18}V156Q${x} 163 ${x - 18} 156Z`,
      t.rockDark,
      0.32,
    ) +
      nails
        .map((o) =>
          flat(
            `M${x + o - 3.6} 178V172.5Q${x + o} 166.5 ${x + o + 3.6} 172.5V178Z`,
            t.horn,
          ),
        )
        .join(""),
  );
}
/** A forearm of overlapping scales, digging nails at the end. */
function arm(k: Kit, t: Tones, x: number, out: number) {
  const X = (v: number) => x + out * v;
  const d = `M${X(-8)} 121Q${X(4)} 115 ${X(11)} 124Q${X(17)} 136 ${X(14)} 149Q${X(10)} 158 ${X(1)} 157Q${X(-9)} 156 ${X(-9)} 145Q${X(-6)} 134 ${X(-8)} 121Z`;
  const scale = (v: number, y: number, w: number) =>
    `M${X(v)} ${y}Q${X(v + w / 2)} ${y + 6} ${X(v + w)} ${y}`;
  return k.form(
    d,
    skinFill(k, t),
    flat(
      `M${X(-14)} 112H${X(18)}V121Q${X(2)} 128 ${X(-14)} 122Z`,
      t.rockDark,
      0.28,
    ) +
      line(
        `${scale(2, 128, 8)}${scale(8, 129, 8)}${scale(3, 136, 7)}${scale(9, 137, 8)}${scale(-1, 142, 7)}${scale(5, 144, 8)}`,
        t.skinShade,
        1.7,
        0.75,
      ) +
      [-4.5, 2, 8.5]
        .map((v) =>
          flat(
            `M${X(v - 2.6)} 160V153.5Q${X(v)} 148.5 ${X(v + 2.6)} 153.5V160Z`,
            t.horn,
          ),
        )
        .join(""),
  );
}

// ---------------------------------------------------------------------- Head
const faceFill = (k: Kit, t: Tones) =>
  k.radial(
    "face",
    [82, 66, 86],
    [
      [0, mixHex(t.p.light, "#ffffff", 0.4)],
      [0.42, mixHex(t.p.light, t.p.mid, 0.35)],
      [0.86, t.p.mid],
      [1, mixHex(t.p.mid, t.skinShade, 0.5)],
    ],
  );
/** Sleepy arcs over the eyes, raised: at peace, never cross. */
const browArc = (t: Tones, x: number, out: number) =>
  line(
    `M${x - out * 8} 73.5Q${x + out * 2} 70 ${x + out * 12} 77`,
    t.p.dark,
    1.9,
    0.5,
  );

function headFront(k: Kit, t: Tones) {
  // A tortoise's skull: flat crown, broad jaw. Its top is where it was, so
  // headwear still sits on it.
  const d =
    "M76 59Q100 51 124 59Q137 66 139 86Q141 104 131 113Q120 122 100 122Q80 122 69 113Q59 104 61 86Q63 66 76 59Z";
  return (
    k.form(
      d,
      faceFill(k, t),
      flat("M56 108Q100 130 144 108V126H56Z", t.skinShade, 0.38) +
        // Crown plates.
        line(
          "M88 52L91 66L109 66L112 52M91 66L82 73M109 66L118 73M91 66Q100 72 109 66",
          t.skinShade,
          1.8,
          0.45,
        ) +
        // The beak: a smooth horn lip.
        flat(
          "M87 104Q88 97 100 97Q112 97 113 104Q110 112 100 110.5Q90 112 87 104Z",
          t.horn,
          0.6,
        ) +
        dot(69, 110, 8.5, 5, "#ff8f7a", 0.5) +
        dot(131, 110, 8.5, 5, "#ff8f7a", 0.5),
    ) +
    line("M72 69Q82 61 93 60", "#ffffff", 3.4, 0.6) +
    browArc(t, 80, -1) +
    browArc(t, 120, 1) +
    line("M96.4 101.4v1.4M103.6 101.4v1.4", t.p.dark, 2.1, 0.75) +
    // An overbite: the lip dips in the middle, then the smile.
    line("M89 108.5Q94.5 113 100 109.6Q105.5 113 111 108.5", t.p.dark, 2.1)
  );
}
function headSide(k: Kit, t: Tones) {
  const d =
    "M128 92Q130 66 107 57.5Q84 51 69 65Q60 75 58.5 90Q52 94 51 101Q50.5 108 56 111Q61 113.5 67 112.5Q78 123 99 122.5Q124 120 128 92Z";
  return (
    k.form(
      d,
      faceFill(k, t),
      flat("M54 110Q92 132 130 106V128H54Z", t.skinShade, 0.38) +
        line(
          "M88 52L86 66L103 68L110 54M86 66L76 71M103 68L110 78",
          t.skinShade,
          1.8,
          0.45,
        ) +
        flat("M48 100Q52 92 62 95Q71 98 70 106Q68 111 48 110Z", t.horn, 0.6) +
        dot(93, 111, 8, 4.8, "#ff8f7a", 0.5),
    ) +
    line("M70 71Q78 62 90 60", "#ffffff", 3.2, 0.6) +
    browArc(t, 80, 1) +
    line("M57 99.6v1.6", t.p.dark, 2.1, 0.75) +
    line("M52.5 107.5Q58 109.5 63.5 107.5Q67.5 108.5 71 105.5", t.p.dark, 2)
  );
}
const headBack = (k: Kit, t: Tones) =>
  k.form(
    "M76 61Q100 52 124 61Q136 68 138 88Q138 116 100 122Q62 116 62 88Q64 68 76 61Z",
    faceFill(k, t),
    flat("M56 104Q100 126 144 104V126H56Z", t.skinShade, 0.4) +
      line(
        "M88 52L91 66L109 66L112 52M91 66L80 84M109 66L120 84M91 66L100 86L109 66",
        t.skinShade,
        1.8,
        0.4,
      ),
  ) + line("M73 72Q82 63 93 61.5", "#ffffff", 3.2, 0.5);

/** The sprout everyone knows it by, a little bigger. */
function sprout(k: Kit, t: Tones, x = 100) {
  const leaf = k.linear(
    "leaf",
    [70, 34, 126, 54],
    [
      [0, t.mossLight],
      [1, t.moss],
    ],
  );
  const X = (v: number) => x + v;
  return (
    line(
      `M${X(0)} 62Q${X(-2)} 50 ${X(1)} 36`,
      mixHex(t.p.glow, t.p.dark, 0.45),
      3.6,
    ) +
    path(
      `M${X(0)} 52Q${X(-15)} 38 ${X(-26)} 45Q${X(-16)} 60 ${X(0)} 52Z`,
      leaf,
    ) +
    line(`M${X(-4)} 51Q${X(-13)} 46 ${X(-20)} 46.5`, t.mossDark, 1.5, 0.7) +
    path(`M${X(0)} 45Q${X(15)} 28 ${X(28)} 36Q${X(16)} 50 ${X(0)} 45Z`, leaf) +
    line(`M${X(4)} 44Q${X(14)} 37 ${X(22)} 37`, t.mossDark, 1.5, 0.7) +
    flower(X(1), 33, "#ffb3d1", 4)
  );
}

/** The outer corners droop: each eye tips outward and down. */
const droop = (eye: string, x: number, angle: number) =>
  eye && group(eye, `rotate(${angle} ${x} 93)`);

export const terradonRedesign: Redesign = {
  palette: {
    light: "#f8e8b8",
    mid: "#d2ad66",
    dark: "#3f2a1d",
    glow: "#84cb5c",
    accent: "#8a6c5a",
  },
  draw(ctx) {
    const { dir, eye, prefix } = ctx;
    const k = definitions(prefix),
      t = tonesOf(ctx);
    let layers: Layers;
    if (dir === "left") {
      layers = {
        tail: path("M124 156Q146 160 160 171Q146 177 122 168Z", skinFill(k, t)),
        wings:
          mountainSide(k, t) +
          // The rim from the side: a ring almost edge on, behind the arm.
          rim(
            k,
            t,
            [131, 132, 12, 34],
            [6, 6],
            7,
            Math.PI * 0.42,
            Math.PI * 1.5,
          ),
        armL: arm(k, t, 84, -1),
        legL: leg(k, t, 90, [-9, -1]),
        legR: leg(k, t, 110, [-8.5, 0]),
        body: plastron(
          k,
          t,
          "M84 116Q100 108 116 116Q122 138 116 158Q100 167 84 158Q72 138 84 116Z",
          "M88 112Q80 138 90 164M74 132Q92 139 120 133M78 148Q94 154 120 149",
          "M70 106H124V122Q98 134 70 121Z",
        ),
        armR: arm(k, t, 108, -1),
        head: headSide(k, t),
        eyes: droop(eye(80, ctx.palette.glow, 9.6, 11.6), 80, 9),
        flame: sprout(k, t, 97),
      };
    } else if (dir === "up") {
      layers = {
        tail: path("M92 154Q96 172 106 178L113 170L108 154Z", skinFill(k, t)),
        legL: leg(k, t, 86, []),
        legR: leg(k, t, 114, []),
        body: plastron(
          k,
          t,
          "M74 116Q100 108 126 116Q133 138 122 158Q100 167 78 158Q67 138 74 116Z",
          "",
          "",
        ),
        head: headBack(k, t),
        // From behind, all of it: the mountain, and the rim round its foot.
        wings:
          mirrored(mountainFront(k, t, "back", true)) +
          rim(k, t, [100, 128, 72, 28], [8, 7], 9, -0.12, Math.PI + 0.12),
        flame: sprout(k, t),
      };
    } else {
      layers = {
        tail: "",
        wings:
          mountainFront(k, t, "front") +
          rim(k, t, [100, 124, 71, 32], [8, 7], 12, -0.3, Math.PI + 0.3),
        legL: leg(k, t, 85),
        legR: leg(k, t, 115),
        body: plastron(
          k,
          t,
          "M75 116Q100 108 125 116Q133 138 123 157Q100 167 77 157Q67 138 75 116Z",
          "M100 108V168M68 129Q100 137 132 129M70 145Q100 153 130 145",
          "M64 106H136V120Q100 133 64 120Z",
        ),
        armL: arm(k, t, 70, -1),
        armR: arm(k, t, 130, 1),
        head: headFront(k, t),
        eyes:
          droop(eye(80, ctx.palette.glow, 9.6, 11.6), 80, -9) +
          droop(eye(120, ctx.palette.glow, 9.6, 11.6), 120, 9),
        flame: sprout(k, t),
      };
    }
    return { layers, defs: k.take() };
  },
};
