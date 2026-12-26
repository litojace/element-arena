// Three quick directions for Sunbara, front view only.
import {
  definitions,
  dot,
  flat,
  line,
  oval,
  path,
  smooth,
} from "../../../apps/client/src/champion-redesign/kit";
import type {
  Redesign,
  RedesignContext,
} from "../../../apps/client/src/champion-redesign/registry";

const palette = {
  light: "#fff5da",
  mid: "#f6b877",
  dark: "#6a3a1c",
  glow: "#ffe066",
  accent: "#ffb732",
};
const HEAD =
  "M72 60Q100 50 128 60Q141 66 142 84Q148 104 139 115Q126 126 100 126Q74 126 61 115Q52 104 58 84Q59 66 72 60Z";

/** Its little sun: a yuzu with eight blunt rays. */
function yuzu(k: ReturnType<typeof definitions>, y = 40, r = 14, rays = true) {
  const glow = k.radial(
    "sun",
    [100, y, r * 2.6],
    [
      [0, "#fff6c2", 0.9],
      [0.45, "#ffe066", 0.55],
      [1, "#ffe066", 0],
    ],
  );
  const fruit = k.radial(
    "yuzu",
    [95, y - 5, r * 1.7],
    [
      [0, "#fff3a8"],
      [0.45, "#ffc23d"],
      [1, "#ec8412"],
    ],
  );
  const beams = rays
    ? [...Array(8).keys()]
        .map((i) => {
          const a = (i * Math.PI) / 4 + Math.PI / 8,
            long = i % 2 ? 11 : 8,
            at = (rad: number, off: number) =>
              `${(100 + Math.cos(a + off) * rad).toFixed(1)} ${(y + Math.sin(a + off) * rad).toFixed(1)}`;
          return path(
            `M${at(r + 3.5, -0.2)}Q${at(r + long + 3, 0)} ${at(r + 3.5, 0.2)}Q${at(r + 2.5, 0)} ${at(r + 3.5, -0.2)}Z`,
            "#ffd84f",
          );
        })
        .join("")
    : "";
  return (
    dot(100, y, r * 2.6, r * 2.6, glow) +
    beams +
    oval(100, y, r, r * 0.94, fruit) +
    dot(94, y - 5, 4, 2.6, "#ffffff", 0.75) +
    path(
      `M100 ${y - r + 1}Q105 ${y - r - 11} 118 ${y - r - 8}Q113 ${y - r + 3} 100 ${y - r + 1}Z`,
      "#7cc46a",
    )
  );
}
function loafHead(k: ReturnType<typeof definitions>) {
  const fur = k.linear(
    "fur",
    [0, 50, 0, 126],
    [
      [0, "#fff8e2"],
      [0.4, "#ffdca6"],
      [1, "#e8975a"],
    ],
  );
  return (
    k.form(
      HEAD,
      fur,
      // The snout: one broad blunt block from between the eyes to the chin.
      flat(
        "M88 82Q100 77 112 82Q117 95 130 103Q134 124 100 127Q66 124 70 103Q83 95 88 82Z",
        "#fff1d2",
        0.95,
      ) +
        flat(
          "M86 95Q100 88 114 95Q120 101 114 106Q100 110 86 106Q80 101 86 95Z",
          "#b8683c",
          0.75,
        ) +
        dot(66, 110, 8, 5, "#ff8f7a", 0.55) +
        dot(134, 110, 8, 5, "#ff8f7a", 0.55),
    ) +
    line("M90 99q2.5 1 3 4M110 99q-2.5 1 -3 4", "#5a2d16", 2.6) +
    line(
      "M100 108V113M91 113.5Q95.5 118 100 113.5Q104.5 118 109 113.5",
      "#6a3a1c",
      2,
    )
  );
}
const ear = (s: number, fill: string) => {
  const x = (v: number) => 100 + s * v;
  return (
    path(
      `M${x(22)} 66Q${x(22)} 48 ${x(34)} 47Q${x(44)} 48 ${x(40)} 66Z`,
      fill,
    ) +
    flat(
      `M${x(27)} 64Q${x(27)} 53 ${x(33)} 52Q${x(39)} 53 ${x(37)} 64Z`,
      "#a45a34",
      0.6,
    )
  );
};
function loafBody(k: ReturnType<typeof definitions>) {
  const fur = k.linear(
    "coat",
    [0, 112, 0, 172],
    [
      [0, "#ffdba4"],
      [0.6, "#eea264"],
      [1, "#c06b3b"],
    ],
  );
  const foot = (x: number) =>
    path(
      `M${x - 11} 152Q${x - 17} 166 ${x - 16} 172Q${x} 178 ${x + 16} 172Q${x + 17} 166 ${x + 11} 152Z`,
      "#c9774a",
    ) + line(`M${x - 5} 170v4M${x + 5} 170v4`, "#6a3a1c", 1.8, 0.7);
  const arm = (s: number) => {
    const x = (v: number) => 100 + s * v;
    return (
      path(
        `M${x(28)} 120Q${x(46)} 126 ${x(43)} 142Q${x(36)} 156 ${x(20)} 152Q${x(12)} 148 ${x(16)} 142Q${x(24)} 140 ${x(26)} 134Z`,
        fur,
      ) +
      line(
        `M${x(17)} 147h${s * 4}M${x(18)} 150.5h${s * 4}`,
        "#6a3a1c",
        1.5,
        0.6,
      )
    );
  };
  return {
    body: k.form(
      "M66 122Q100 104 134 122Q146 142 138 160Q124 172 100 172Q76 172 62 160Q54 142 66 122Z",
      fur,
      dot(100, 150, 27, 24, "#fff0cf", 0.95) +
        flat("M50 108H150V124Q100 138 50 124Z", "#8a4522", 0.25),
    ),
    legL: foot(80),
    legR: foot(120),
    armL: arm(-1),
    armR: arm(1),
  };
}
const towel =
  path("M68 119Q100 134 132 119L137 129Q100 147 63 129Z", "#fffdf6") +
  line("M66 125Q100 140.5 134 125", "#ff8f6b", 2.2, 0.9) +
  path("M70 128L62 152L74 155L82 134Z", "#fffdf6") +
  path("M130 128L138 152L126 155L118 134Z", "#fffdf6") +
  line("M66 146L76 149M134 146L124 149", "#ff8f6b", 2.2, 0.9);

/** A: lit by its own sun. A long blunt loaf whose coat is the light itself. */
export const sunlit: Redesign = {
  palette,
  draw({ prefix, eye, palette: p }: RedesignContext) {
    const k = definitions(prefix);
    return {
      layers: {
        ...loafBody(k),
        ears: ear(-1, "#ffd59a") + ear(1, "#ffd59a"),
        head: loafHead(k),
        eyes: eye(73, p.glow, 8.6, 11) + eye(127, p.glow, 8.6, 11),
        scarf: towel,
        flame: yuzu(k),
      },
      defs: k.take(),
    };
  },
};

/** B: the sunrise on its back: a half-disc of rays standing behind it. */
export const sunrise: Redesign = {
  palette,
  draw({ prefix, eye, palette: p }: RedesignContext) {
    const k = definitions(prefix);
    const disc = k.radial(
      "disc",
      [100, 100, 100],
      [
        [0, "#fff3a8"],
        [0.7, "#ffc94d"],
        [1, "#ff9d3b"],
      ],
    );
    const rays = [...Array(11).keys()]
      .map((i) => {
        const a = Math.PI + (i * Math.PI) / 10,
          at = (r: number, o: number) =>
            `${(100 + Math.cos(a + o) * r).toFixed(1)} ${(116 + Math.sin(a + o) * r).toFixed(1)}`;
        return path(
          `M${at(80, -0.11)}Q${at(i % 2 ? 112 : 126, 0)} ${at(80, 0.11)}Z`,
          disc,
        );
      })
      .join("");
    return {
      layers: {
        ...loafBody(k),
        wings: rays + oval(100, 112, 84, 84, disc),
        ears: ear(-1, "#ffd59a") + ear(1, "#ffd59a"),
        head: loafHead(k),
        eyes: eye(73, p.glow, 8.6, 11) + eye(127, p.glow, 8.6, 11),
        flame: yuzu(k, 42, 12, false),
      },
      defs: k.take(),
    };
  },
};

/** C: straight from the hot spring: towel folded on its head, steam. */
export const spa: Redesign = {
  palette,
  draw({ prefix, eye, palette: p }: RedesignContext) {
    const k = definitions(prefix);
    const robe = path(
      smooth([
        [66, 118],
        [50, 146],
        [54, 168],
        [100, 172],
        [146, 168],
        [150, 146],
        [134, 118],
        [100, 112],
      ]),
      "#fffaf0",
    );
    return {
      layers: {
        ...loafBody(k),
        body:
          robe +
          path("M86 114L100 140L114 114Z", "#f4b478") +
          line("M84 114L102 144L96 172M116 114L100 142", "#ff8f6b", 4) +
          path("M54 146Q100 158 146 146V154Q100 166 54 154Z", "#ff9d6e"),
        ears: ear(-1, "#ffd59a") + ear(1, "#ffd59a"),
        head: loafHead(k),
        eyes: eye(73, p.glow, 8.6, 11) + eye(127, p.glow, 8.6, 11),
        flame:
          path(
            "M74 60Q74 50 82 49L120 49Q127 50 126 60Q100 54 74 60Z",
            "#fffdf6",
          ) +
          line("M76 55Q100 50 125 55", "#ff8f6b", 2.2) +
          yuzu(k, 38, 11, false) +
          line(
            "M66 40q-6 -6 0 -12q6 -6 0 -12M134 40q6 -6 0 -12q-6 -6 0 -12",
            "#fff6dd",
            3.4,
            0.8,
          ),
      },
      defs: k.take(),
    };
  },
};
