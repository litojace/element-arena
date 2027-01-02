/**
 * Treehouse (free): modeled and lit in Blender (scripts/den-blender/tree,
 * docs/lobby-dens.md "Dens modeled in Blender"). Its pictures hold the still
 * room: a plank cabin built round the tree's own trunk, which comes up
 * through the floor and out through a round opening in the boarded roof, a
 * strong branch with the owl asleep on it, a round window on tree tops with
 * a bluebird, a rope ladder, a crayon drawing, a treasure map, a shelf of
 * jars, and by the wall a cushion with a book, a paper plane, a crate of
 * apples and a plant; the braided rug under the party.
 *
 * Here is what lives over them: the leaves, the ivy and the hanging pot's
 * vines stir, the cloud drifts behind the sash, the string lights and the
 * fireflies glow in turn; the owl and the bird sit still (owner, 8 Dec). And
 * the flat room that stands in until the pictures are in.
 */
import {
  GOLD,
  HOT,
  K,
  PAPER,
  SKY,
  WIDE,
  X0,
  X1,
  Y0,
  Y1,
  fallback,
  ground,
  leaf,
  moves,
  n,
  paintSlot,
  svg,
} from "../kit";
import room from "../modeled/tree.json";
import { standsIn } from "../modeled/pieces";

const { pictures, lights, drawing, shelf, rug } = room;
const slot = (name: keyof typeof pictures) => paintSlot(name, pictures[name]);

/** Each bulb's middle, along its cord (scripts/den-blender/cords.py). */
const BULB_DROP = 19;
const bulbs = lights.cords.flatMap(({ x0, x1, y, sag }) =>
  Array.from({ length: lights.bulbs }, (_, i) => {
    const t = (i + 0.5) / lights.bulbs;
    return {
      x: n(x0 + (x1 - x0) * t),
      y: n(y + 4 * sag * t * (1 - t) + BULB_DROP),
    };
  }),
);
const glow = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#den-glow)"/>`;
const bulbLight = () =>
  bulbs
    .map(
      ({ x, y }, i) =>
        `<g ${moves("den-twinkle", -i * 0.43)}>${glow(x, y, 26)}</g>`,
    )
    .join("");

/** Three fireflies in each jar: across from its middle, up from the shelf. */
const FLIES = [
  [
    [-7, 34],
    [6, 26],
    [2, 13],
  ],
  [
    [5, 36],
    [-7, 22],
    [7, 14],
  ],
  [
    [-4, 33],
    [8, 27],
    [-6, 12],
  ],
] as const;
const jarLight = () =>
  shelf.jars
    .map(
      (x, k) =>
        `<g ${moves("den-glow", -k * 0.9)}>${glow(x, shelf.y - 23, 40)}</g>` +
        FLIES[k]!.map(
          ([dx, up], f) =>
            `<circle cx="${x + dx}" cy="${shelf.y - up}" r="2.8" fill="${GOLD}" ${moves("den-twinkle", -(k * 3 + f) * 0.55)}/>`,
        ).join(""),
    )
    .join("");

/** Fireflies out of their jars, wandering. */
const WANDERERS = [
  [1190, 268],
  [1296, 330],
  [668, 392],
  [262, 424],
] as const;
const wanderers = () =>
  WANDERERS.map(
    ([x, y], i) =>
      `<g ${moves("den-mote", -i * 1.9)}>${glow(x, y, 15)}<circle cx="${x}" cy="${y}" r="3" fill="${GOLD}"/></g>`,
  ).join("");

/**
 * The room in flat color, shown for the moment before its pictures are in, or
 * where they can't load: the same walls, trunk, window and rug in the same
 * places.
 */
function flatRoom() {
  const planks = Array.from(
    { length: 32 },
    (_, i) => `M${X0 + i * 76} 122V460`,
  );
  const { x0, x1, y } = shelf;
  return `<rect class="wd" ${WIDE} y="${Y0}" height="${84 - Y0}"/><rect class="wo2" ${WIDE} y="84" height="38"/>
<rect class="w" ${WIDE} y="122" height="338"/><path d="${planks.join("")}" ${K} stroke-opacity=".45" stroke-width="3"/><path d="M${X0} 84H${X1}M${X0} 122H${X1}" ${K} stroke-width="4"/>
<path d="M-370 170l182 16-10 130-178-18Z" fill="${PAPER}" ${K} stroke-width="3" stroke-linejoin="round"/>
<path d="M166 122V456M248 122V456M160 156h94M160 202h94M160 248h94M160 294h94M160 340h94M160 386h94M160 432h94" ${K} stroke-width="8"/>
<circle cx="430" cy="300" r="128" class="wo2" ${K} stroke-width="5"/><circle cx="430" cy="300" r="104" fill="${SKY}" ${K} stroke-width="4"/><path d="M340 352q90-60 180 0a104 104 0 0 1-180 0Z" fill="#6fb86a"/><path d="M430 196V404M326 300H534" ${K} stroke-width="9"/>
<rect x="${drawing.x - 42}" y="${drawing.y - 32}" width="84" height="64" fill="${PAPER}" ${K} stroke-width="3"/><rect class="wo2" x="${x0}" y="${y}" width="${x1 - x0}" height="12" ${K} stroke-width="3"/>
${shelf.jars.map((x) => `<rect x="${x - 19}" y="${y - 62}" width="38" height="62" rx="6" fill="#cfe4da" ${K} stroke-width="3"/>`).join("")}
<rect class="wo" ${WIDE} y="460" height="${Y1 - 460}"/><path d="M${X0} 460H${X1}" ${K} stroke-width="5"/>
<path d="M1342 -4H1508V390Q1512 460 1590 470H1254Q1336 456 1356 390V276Q1240 204 940 176Q1160 176 1348 236Z" class="wo2" ${K} stroke-width="5" stroke-linejoin="round"/>
${leaf(944, 172, 0.9, "#4f9c4b")}${leaf(1140, 146, 0.8, "#6fb86a")}${leaf(1558, 150, 0.9, "#4f9c4b")}
<ellipse cx="-106" cy="486" rx="156" ry="24" fill="${GOLD}" ${K} stroke-width="4"/><rect class="wo2" x="1594" y="428" width="236" height="72" ${K} stroke-width="4"/><path d="M1630 428a24 24 0 0 1 48 0a24 24 0 0 1 48 0a24 24 0 0 1 48 0Z" fill="${HOT}" ${K} stroke-width="3"/><path d="M1832 434h84l-12 66h-60Z" fill="#cc7d52" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M1874 434q-30-60-70-90q50 10 70 60q6-60 0-84q24 30 12 84q22-46 74-62q-46 40-74 92Z" fill="#4f9c4b" ${K} stroke-width="3" stroke-linejoin="round"/>
<ellipse cx="${rug.x}" cy="${rug.y}" rx="${rug.rx}" ry="${rug.ry}" fill="#b07f3c" ${K} stroke-width="5"/><ellipse cx="${rug.x}" cy="${rug.y}" rx="${n(rug.rx * 0.86)}" ry="${n(rug.ry * 0.86)}" fill="#d6c7a0"/>`;
}

export default function tree() {
  const stirs = "den-sway-slow";
  // Taken out once the wall's picture is there (paint-build.ts withPaint).
  return svg(
    `${fallback("wall", flatRoom())}
${slot("ceiling")}${slot("wall")}
${ground(`${slot("floor")}<ellipse class="den-rug" cx="${rug.x}" cy="${rug.y}" rx="${rug.rx}" ry="${rug.ry}" fill="none"/>`)}
${standsIn(-272, 432, 316, 70)}${standsIn(66, 470, 114, 32)}${standsIn(1594, 378, 238, 124)}${standsIn(1764, 318, 206, 184)}
<g ${moves("den-drift", -4)}>${slot("cloud")}</g>${slot("window")}
<g ${moves(stirs, -1.3)}>${slot("ivy")}</g><g ${moves(stirs, -2.2)}>${slot("vines")}</g>
<g ${moves(`${stirs} den-from-foot`, -1.9)}>${slot("leaves-tip")}</g><g ${moves(`${stirs} den-from-foot`, -3.2)}>${slot("leaves-fork")}</g><g ${moves(`${stirs} den-from-foot`, -2.6)}>${slot("leaves-twig")}</g>
${bulbLight()}${jarLight()}${wanderers()}`,
    {
      w: "#a86f42",
      wd: "#6b4128",
      wh: "#e8d2ac",
      wo: "#8c5733",
      wo2: "#70452a",
    },
  );
}
