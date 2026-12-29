/**
 * The title screen's friends fooling about on a low wall (1200 x 800):
 * Terradon lies on its belly like a cushion, its shell a slide. Shadopus
 * juggles three elements on top, Voltkit slides down with its arms up,
 * Pyranda reaches for the badges, Tidefin blows bubbles and Mossloth sleeps
 * through it all with its arms over the edge.
 *
 * Everyone's place, far to near (y is where they rest):
 *   the shell 604 · Shadopus on its top · Voltkit on its right slope ·
 *   Pyranda, Tidefin 602 · Terradon's head and paws 612 · Mossloth 612.
 */
import { mixHex } from "../../../apps/client/src/champion-markings";
import {
  alongSpine,
  dot,
  line,
  path,
  ribbon,
} from "../../../apps/client/src/champion-redesign/kit";
import {
  rounded,
  type Spine,
} from "../../../apps/client/src/champion-redesign/plush/materials";
import { badge, bubble, glee, swish } from "../marks";
import { bunting, clover, contact, flower, grass, post } from "../props";
import type { Plate, Scene } from "../plate";
import { champion, group, solidArm, swapped, turned, type Point } from "../rig";
import { garden, onDome, shell, type Dome } from "../shell";

const DOME: Dome = { x: 600, y: 604, wide: 246, high: 250 };

/** The art's feet (100, 176) put at a place, scaled and turned about them. */
const standing = (
  x: number,
  y: number,
  scale: number,
  tilt: number,
  ...art: string[]
) =>
  group(
    `translate(${x} ${y}) rotate(${tilt}) scale(${scale}) translate(-100 -176)`,
    ...art,
  );
const NECK: Point = [100, 122];

function terradon(): Plate[] {
  const c = champion("terradon", "down");
  const face = turned(
    0,
    NECK,
    [0, 0],
    c.part("flame"),
    c.part("head"),
    c.part("eyes"),
  );
  // A front paw flat on the wall: its forearm comes from beside the chin.
  const { light, mid, dark } = c.palette;
  const paw = (side: 1 | -1) =>
    group(
      side > 0 ? "" : "translate(200 0) scale(-1 1)",
      c.drawn(
        (k) =>
          k.form(
            "M121 121Q136 111 151 117Q168 124 170 138Q171 150 158 151.5L128 152Q113 151 113 139Q113 128 121 121Z",
            k.linear(
              "paw",
              [0, 112, 0, 152],
              [
                [0, mixHex(light, mid, 0.15)],
                [0.4, mixHex(mid, light, 0.34)],
                [1, mixHex(mid, dark, 0.14)],
              ],
            ),
            line("M126 142.5v8M137 143v8.4M148 142.5v8", dark, 2, 0.6) +
              path(
                "M124 125Q136 116 149 121",
                "none",
                ' stroke="#fff" stroke-width="4" opacity=".35"',
              ),
          ) +
          // Three claws, short and round.
          [123, 135, 147.5]
            .map((x) =>
              path(
                `M${x - 4.6} 150Q${x} 145 ${x + 4.6} 150Q${x + 3.4} 157 ${x} 157Q${x - 3.4} 157 ${x - 4.6} 150Z`,
                "#fff4dc",
                ' stroke-width="1.8"',
              ),
            )
            .join(""),
      ),
    );
  const place = (...art: string[]) =>
    group(`translate(${DOME.x} 614) scale(2.08) translate(-100 -128)`, ...art);
  // Beside the chin, not before the eyes.
  const flank = (side: 1 | -1) =>
    group(
      `translate(${DOME.x + side * 124} 624) scale(1.72) translate(${-100 - side * 41} -154)`,
      paw(side),
    );
  return [
    { name: "shell", art: shell(DOME), light: "form", edged: true },
    {
      name: "garden",
      art: group("rotate(-33 462 416)", garden(462, 424, 1.6)),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "terradon-head",
      art: place(face),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "terradon-paws",
      art: flank(-1) + flank(1),
      light: "form",
      casts: true,
      edged: true,
    },
  ];
}

/** An arm of the octopus, in its own colors (plush/shadopus.ts, tentacle). */
function tentacle(spine: Spine, side: 1 | -1, suckers = 5) {
  const c = champion("shadopus", "down");
  const { light, mid, dark, glow } = c.palette;
  const ys = spine.map(([, y]) => y);
  return c.drawn((k) =>
    k.form(
      ribbon(spine),
      k.linear(
        "arm",
        [0, Math.min(...ys) - 6, 0, Math.max(...ys) + 8],
        [
          [0, mixHex(mid, light, 0.24)],
          [0.45, mid],
          [1, mixHex(mid, dark, 0.26)],
        ],
      ),
      rounded(spine, spine[0][2], dark, side) +
        alongSpine(spine, suckers, [0.34, 0.92])
          .map(({ x, y, half, dx, dy }) =>
            dot(
              x - dy * half * 0.46 * side,
              y + dx * half * 0.46 * side,
              half * 0.34,
              half * 0.34,
              mixHex(glow, "#ffffff", 0.62),
            ),
          )
          .join(""),
    ),
  );
}
const mirror = (spine: Spine): Spine =>
  spine.map(([x, y, r]) => [200 - x, y, r]);

function shadopus(): Plate[] {
  const c = champion("shadopus", "down");
  // Arms thrown up to the badges, and four lying over the shell's crown.
  const up: Spine = [
    [114, 127, 8],
    [136, 136, 8.6],
    [158, 127, 8],
    [171, 107, 7.2],
    [172, 85, 6.4],
    [162, 74, 5.4],
  ];
  const upLeft: Spine = [
    [86, 127, 8],
    [64, 135, 8.6],
    [42, 125, 8],
    [29, 104, 7.2],
    [29, 82, 6.4],
    [39, 72, 5.4],
  ];
  const over: Spine = [
    [112, 150, 9],
    [130, 162, 8.6],
    [150, 170, 7.8],
    [168, 182, 6.8],
    [176, 194, 5.6],
  ];
  const under: Spine = [
    [108, 154, 8.6],
    [118, 168, 8.4],
    [132, 180, 7.4],
    [142, 192, 6.2],
    [138, 201, 5],
  ];
  const [x, y] = [600, 366];
  const at = (...art: string[]) => standing(x, y, 1.56, 0, ...art);
  return [
    {
      name: "shadopus-arms-up",
      art: at(tentacle(upLeft, 1), tentacle(up, -1)),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "shadopus-legs",
      art: at(
        tentacle(mirror(over), 1, 4),
        tentacle(over, -1, 4),
        tentacle(mirror(under), 1, 4),
        tentacle(under, -1, 4),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "shadopus-body",
      art: at(c.part("body")),
      light: "form",
      edged: true,
    },
    {
      name: "shadopus-head",
      art: at(
        turned(
          -5,
          NECK,
          [0, 0],
          c.part("head", { mood: "happy" }, (svg) =>
            // A laugh in place of its small smile.
            swapped(
              svg,
              /<path d="M91 110Q99 117 109 108\.4"[^>]*\/>/,
              `${LAUGH(100, 107.6, 1.25)}`,
            ),
          ),
          c.part("eyes", { mood: "happy" }),
        ),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
  ];
}
/** An open, laughing mouth in a head's own space, its top edge at y. */
const LAUGH = (x: number, y: number, size = 1) =>
  `<g transform="translate(${x} ${y}) scale(${size})"><path d="M-6.8 0Q0 1.8 6.8 0Q6.4 10.4 0 10.6Q-6.4 10.4 -6.8 0Z" fill="#4a1b1f" stroke-width="1.6"/><ellipse cy="7.6" rx="4" ry="2.5" fill="#ff7d9c" stroke="none"/></g>`;

function pyranda(): Plate[] {
  const c = champion("pyranda", "right");
  const arm = () =>
    c.part("armR", { arms: "raised" }, (svg) =>
      // Its shoulder in the coat it lies on.
      solidArm(svg).replaceAll("#ec8f64", "#e8794b"),
    );
  const shoulder: Point = [95, 131];
  const at = (...art: string[]) => standing(318, 604, 1.72, 7, ...art);
  const head = (...art: string[]) => turned(-15, NECK, [3, 1], ...art);
  return [
    {
      name: "pyranda-tail",
      art: at(turned(-4, c.joint("tail"), [0, 0], c.part("tail"))),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "pyranda-body",
      art: at(
        c.part("legL"),
        c.part("legR"),
        turned(-74, shoulder, [21, -1], arm()),
        c.part("body"),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "pyranda-head",
      art: at(
        head(
          c.part("earFar"),
          c.part("head", {}, (svg) =>
            swapped(svg, /<path d="M59 111q[^>]*\/>/, LAUGH(65.5, 109, 1.05)),
          ),
          c.part("ears"),
          c.part("eyes", { gaze: "up-right" }),
        ),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "pyranda-arm",
      art: at(
        turned(
          -62,
          shoulder,
          [5, 2],
          group("translate(95 131) scale(1.1) translate(-95 -131)", arm()),
        ),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
  ];
}

function voltkit(): Plate[] {
  const c = champion("voltkit", "down");
  const [x, y] = onDome(DOME, [0.9, 0.5]);
  const at = (...art: string[]) => standing(x + 6, y + 14, 1.5, 17, ...art);
  return [
    {
      name: "voltkit-back",
      art: at(
        turned(10, c.joint("tail"), [2, 0], c.part("tail")),
        turned(
          0,
          [100, 123],
          [0, -4],
          group(
            "translate(100 128) scale(1.18 1.1) translate(-100 -128)",
            c.part("wings"),
          ),
        ),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "voltkit-body",
      art: at(
        c.part("body"),
        turned(62, c.joint("legL"), [-3, 7], c.part("legL")),
        turned(-62, c.joint("legR"), [3, 7], c.part("legR")),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "voltkit-head",
      art: at(
        turned(
          -9,
          NECK,
          [0, 6],
          c.part("earFar", { mood: "happy" }),
          c.part("head", { mood: "happy" }, (svg) =>
            swapped(
              svg,
              /<path d="M93\.6 107\.6[^>]*\/><ellipse cx="100" cy="114\.4"[^>]*\/>/,
              LAUGH(100, 107.2, 1.2),
            ),
          ),
          c.part("ears", { mood: "happy" }),
          c.part("eyes", { mood: "happy" }),
          c.part("flame", { mood: "happy" }),
        ),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "voltkit-arms",
      art: at(
        c.part("scarf"),
        turned(
          124,
          c.joint("armL"),
          [-10, 1],
          c.part("armL", { arms: "raised" }),
        ),
        turned(
          -124,
          c.joint("armR"),
          [10, 1],
          c.part("armR", { arms: "raised" }),
        ),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
  ];
}

function tidefin(): Plate[] {
  const c = champion("tidefin", "right");
  const at = (...art: string[]) => standing(1004, 616, 1.6, -4, ...art);
  const head = (...art: string[]) => turned(-10, NECK, [2, 5], ...art);
  return [
    {
      name: "tidefin-back",
      art: at(c.part("backpiece"), c.part("tail")),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "tidefin-body",
      art: at(
        turned(-74, c.joint("legL"), [6, 3], c.part("legL")),
        c.part("body"),
        turned(-74, c.joint("legR"), [6, 6], c.part("legR")),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "tidefin-head",
      art: at(
        head(
          c.part("earFar"),
          c.part("head", { mood: "surprised" }),
          c.part("ears"),
          c.part("eyes", { mood: "happy" }),
          c.part("flame"),
        ),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "tidefin-arms",
      art: at(
        turned(
          -60,
          c.joint("armR"),
          [0, 2],
          c.part("armR", { arms: "raised" }),
        ),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
  ];
}

function mossloth(): Plate[] {
  const c = champion("mossloth", "down");
  const back = champion("mossloth", "up");
  const at = (...art: string[]) =>
    group("translate(136 618) scale(1.62) translate(-100 -136)", ...art);
  const lids = c.onHead(() =>
    [79, 121]
      .map((x) => line(`M${x - 10} 92Q${x} 101 ${x + 10} 92`, "#1b1420", 3.6))
      .join(""),
  );
  return [
    {
      name: "mossloth-back",
      art: at(
        group(
          "translate(112 100) scale(1.5 1.12) translate(-100 -131)",
          back.part("wings"),
        ),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
    // Out from the shoulders beside the chin, and down over the wall's edge.
    {
      name: "mossloth-arms",
      art: at(
        turned(9, c.joint("armL"), [-16, 1], c.part("armL")),
        turned(-9, c.joint("armR"), [16, 1], c.part("armR")),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
    {
      name: "mossloth-head",
      art: at(
        turned(
          -7,
          NECK,
          [0, 13],
          c.part("ears"),
          c.part("head"),
          lids,
          c.part("flame"),
        ),
      ),
      light: "form",
      casts: true,
      edged: true,
    },
  ];
}

/** The shade under everyone, on the wall's top. */
const resting = () =>
  contact([600, 608], 290, 24, 0.75) +
  contact([318, 606], 78, 13) +
  contact([1000, 614], 104, 14) +
  contact([136, 616], 118, 15);

/** At the wall's foot: the little flags on their posts, and what grows. */
function foot(): Plate[] {
  const posts = [
    [86, 764],
    [352, 768],
    [850, 768],
    [1112, 762],
  ] as const;
  return [
    {
      name: "foot-shades",
      art: posts.map(([x, y]) => contact([x + 10, y], 34, 7)).join(""),
      light: "flat",
    },
    {
      name: "posts",
      art: posts.map((at) => post(at, 104)).join(""),
      light: "form",
      edged: true,
    },
    {
      name: "bunting",
      art:
        bunting([86, 684], [352, 688], 13, 4) +
        bunting([850, 688], [1112, 682], 13, 4, 1),
      light: "flat",
      casts: true,
      edged: true,
    },
    {
      name: "growing",
      art:
        grass([398, 770], 60, 9, 21) +
        grass([496, 776], 40, 7, 14) +
        grass([728, 777], 44, 7, 31) +
        grass([800, 772], 60, 9, 25) +
        grass([1146, 762], 48, 8, 17) +
        clover([58, 772], 40, -6) +
        clover([1080, 774], 38, 7) +
        clover([1146, 772], 30, -8) +
        flower([586, 760], 22, "#ff9cc4", 8) +
        flower([632, 772], 14, "#fff3e2", -14) +
        flower([452, 773], 13, "#ffd45e", 20),
      light: "flat",
      casts: true,
      edged: true,
    },
  ];
}

export function title(): Scene {
  const [turtleShell, moss, ...turtle] = terradon();
  return {
    width: 1200,
    height: 800,
    plates: [
      // Built in Blender (wall.py), and what grows behind it.
      {
        name: "grass-behind",
        art:
          grass([1112, 640], 88, 9, 3) +
          grass([1096, 612], 58, 7, 8) +
          grass([52, 634], 62, 7, 5),
        light: "flat",
        edged: true,
      },
      { name: "wall", art: "", light: "flat" },
      { name: "shades", art: resting(), light: "flat" },
      turtleShell,
      moss,
      ...shadopus(),
      ...voltkit(),
      ...pyranda(),
      ...tidefin(),
      ...turtle,
      ...mossloth(),
      ...foot(),
      {
        name: "flights",
        art:
          swish("M452 130Q464 100 490 80M508 69Q524 60 542 56", 4) +
          swish("M660 58Q682 63 700 74M714 84Q730 96 740 112", 4),
        light: "flat",
      },
      {
        name: "badges",
        art:
          badge("nature", [446, 178], 40, -14) +
          badge("fire", [600, 52], 44, 4) +
          badge("water", [752, 160], 40, 12),
        light: "flat",
      },
      {
        name: "bubbles",
        art:
          bubble(1118, 484, 50) +
          bubble(1096, 372, 30) +
          bubble(1150, 326, 20) +
          bubble(1120, 280, 12),
        light: "flat",
      },
      {
        name: "marks",
        art: glee([300, 262], 44, -28) + glee([900, 170], 44, 34),
        light: "flat",
      },
    ],
  };
}
