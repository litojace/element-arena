/**
 * The front door's surroundings, drawn once: the plank wall, the floor, the
 * deep frame, the step outside and the wood past it.
 */
import { K, rng, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { newCanvas, paintProp, type Picture } from "../engine/paint";
import { seenFrom, type Spot } from "../engine/perspective";
import { DOOR_SIZE, KNOB_ON } from "../props/door-art";

/** The door's opening in the wall's face. */
export const OPENING = {
  x: 490,
  y: 268,
  w: DOOR_SIZE.wide,
  h: DOOR_SIZE.high,
  foot: 580,
} as const;
/** The eye here: the floor's boards run to it, and sizes follow from it. */
export const EYE = { x: 606, y: 288, foot: OPENING.foot, far: 900 } as const;
export const see = seenFrom(EYE);
/** The hinges' pin, on the opening's left. */
export const HINGE = OPENING.x - EYE.x;

/** The frame: how deep the wall is, where the door's stop stands out of it
 *  and by how much. */
const FRAME = { deep: 44, stop: DOOR_SIZE.thick + 1, out: 6 } as const;
const half = OPENING.w / 2;
/** What is left open past the stop: outside is seen through it. */
export const THROUGH = {
  left: see([-half + FRAME.out, -FRAME.deep, 0])[0],
  right: see([half - FRAME.out, -FRAME.deep, 0])[0],
  top: see([0, -FRAME.deep, OPENING.h - FRAME.out])[1],
  foot: see([0, -FRAME.deep, 0])[1],
} as const;

const plank = (x: number, w: number, top: number, foot: number, i: number) => {
  const fill = ["#a9774a", "#9c6c42", "#b07f50", "#a27247"][i % 4];
  const mid = x + w / 2;
  return `<rect x="${x}" y="${top}" width="${w}" height="${foot - top}" fill="${fill}" ${K} stroke-width="3"/><path d="M${x + 4} ${top + 4}V${foot - 4}" stroke="#fff" stroke-opacity=".14" stroke-width="3"/><path d="M${mid - 8} ${top + 20}c5 ${(foot - top) * 0.3} -6 ${(foot - top) * 0.55} 3 ${(foot - top) * 0.85}M${mid + 9} ${top + 50}c-4 ${(foot - top) * 0.2} 5 ${(foot - top) * 0.4} -1 ${(foot - top) * 0.6}" fill="none" ${K} stroke-width="1.8" stroke-opacity=".28"/>`;
};
function wallArt() {
  const { x, y, w, foot } = OPENING;
  const wide = 62;
  const left = Array.from({ length: 6 }, (_, i) =>
    plank(x - 14 - wide * (i + 1), wide, -160, foot, i),
  );
  const right = Array.from({ length: 6 }, (_, i) =>
    plank(x + w + 14 + wide * i, wide, -160, foot, i + 2),
  );
  const over = Array.from({ length: 5 }, (_, i) =>
    plank(x - 14 + 52 * i, 52, -160, y - 12, i + 1),
  );
  return [
    ...left,
    ...right,
    ...over,
    // The skirting, and the frame the door hangs in.
    `<path d="M${x - 400} ${foot - 26}H${x - 14}V${foot}H${x - 400}ZM${x + w + 14} ${foot - 26}H${x + w + 400}V${foot}H${x + w + 14}Z" fill="#74492c" ${K} stroke-width="3"/>`,
    `<path d="M${x - 20} ${foot}V${y - 18}H${x + w + 20}V${foot}H${x + w}V${y}H${x}V${foot}Z" fill="#7d5231" ${K} stroke-width="4" stroke-linejoin="round"/>`,
    `<path d="M${x - 15} ${foot - 6}V${y - 13}H${x + w + 12}" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="3"/>`,
  ].join("");
}
function floorArt() {
  const { foot } = OPENING;
  /** Past the picture's lower edge. */
  const nearest = 510;
  const line = (across: number, from: number, to: number) => {
    const [ax, ay] = see([across, from, 0]),
      [bx, by] = see([across, to, 0]);
    return `M${ax} ${ay}L${bx} ${by}`;
  };
  const boards = Array.from({ length: 15 }, (_, i) =>
    line((i - 7) * 58, 0, nearest),
  ).join("");
  return `<rect x="60" y="${foot}" width="1090" height="380" fill="#6e4730" ${K} stroke-width="3"/><path d="${boards}" ${K} stroke-width="2.6" stroke-opacity=".6"/><path d="M60 ${foot + 5}H1150" stroke="#fff" stroke-opacity=".12" stroke-width="5"/>`;
}
/** The frame's own depth: a rebate the door shuts into, the stop it shuts
 *  against, the wall's thickness past it, and the worn sill. */
function frameArt() {
  const { deep, stop, out } = FRAME,
    top = OPENING.h;
  const side = (fill: string, ...spots: Spot[]) =>
    `<path d="M${spots
      .map((s) =>
        see(s)
          .map((v) => v.toFixed(2))
          .join(" "),
      )
      .join(
        "L",
      )}Z" fill="${fill}" ${K} stroke-width="2.2" stroke-linejoin="round"/>`;
  const upright = (sign: 1 | -1, fills: readonly [string, string, string]) => {
    const at = half * sign,
      inner = (half - out) * sign;
    return [
      side(
        fills[0],
        [at, 0, 0],
        [at, 0, top],
        [at, -stop, top],
        [at, -stop, 0],
      ),
      side(
        fills[1],
        [at, -stop, 0],
        [at, -stop, top],
        [inner, -stop, top - out],
        [inner, -stop, 0],
      ),
      side(
        fills[2],
        [inner, -stop, 0],
        [inner, -stop, top - out],
        [inner, -deep, top - out],
        [inner, -deep, 0],
      ),
    ].join("");
  };
  const strikeDown = OPENING.h - KNOB_ON.down;
  return [
    side(
      "#4a2f1d",
      [-half, 0, top],
      [half, 0, top],
      [half, -stop, top],
      [-half, -stop, top],
    ),
    side(
      "#8a5b37",
      [-half, -stop, top],
      [half, -stop, top],
      [half - out, -stop, top - out],
      [-half + out, -stop, top - out],
    ),
    side(
      "#3f2818",
      [-half + out, -stop, top - out],
      [half - out, -stop, top - out],
      [half - out, -deep, top - out],
      [-half + out, -deep, top - out],
    ),
    // The sill, a hand proud of the floor.
    side(
      "#94643b",
      [-half - 8, 9, 3],
      [half + 8, 9, 3],
      [half - out, -deep, 3],
      [-half + out, -deep, 3],
    ),
    side(
      "#6b4427",
      [-half - 8, 9, 3],
      [half + 8, 9, 3],
      [half + 8, 9, -1],
      [-half - 8, 9, -1],
    ),
    `<path d="M${see([-90, -8, 3]).join(" ")}H${see([84, -8, 3])[0]}M${see([-70, -26, 3]).join(" ")}H${see([96, -26, 3])[0]}" fill="none" ${K} stroke-width="1.7" stroke-opacity=".35"/>`,
    upright(-1, ["#5d3c25", "#94633c", "#6d472c"]),
    upright(1, ["#5d3c25", "#94633c", "#7a5133"]),
    // Where the latch goes in.
    side(
      "#b8924c",
      [half, -1.5, strikeDown + 24],
      [half, -stop + 1.5, strikeDown + 24],
      [half, -stop + 1.5, strikeDown - 24],
      [half, -1.5, strikeDown - 24],
    ),
  ].join("");
}
/** The step outside: wet boards, and a post of the rail. */
const stepArt = `<rect x="380" y="486" width="460" height="98" fill="#5d4a44" ${K} stroke-width="3"/><path d="M380 503H840M380 524H840M380 550H840" ${K} stroke-width="2.4" stroke-opacity=".7"/><path d="M380 506H840M380 527H840M380 553H840" stroke="#cfe0ff" stroke-opacity=".22" stroke-width="2.4"/>
<path d="M380 404H840V414H380Z" fill="#54423e" ${K} stroke-width="3"/>${[508, 560, 652, 704].map((x) => `<rect x="${x - 5}" y="414" width="10" height="76" fill="#4c3b38" ${K} stroke-width="3"/>`).join("")}`;

/** The wood across the clearing on a wet night. */
function nightWood(): Picture {
  const at = {
    x: OPENING.x - 20,
    y: OPENING.y - 20,
    w: OPENING.w + 40,
    h: 300,
  };
  const dense = 4;
  const { canvas, c } = newCanvas(at.w * dense, at.h * dense);
  c.scale(dense, dense);
  c.translate(-at.x, -at.y);
  const sky = c.createLinearGradient(0, at.y, 0, at.y + 220);
  sky.addColorStop(0, "#2a3a68");
  sky.addColorStop(1, "#56729f");
  c.fillStyle = sky;
  c.fillRect(at.x, at.y, at.w, at.h);
  const r = rng(33);
  for (const [foot, tall, step, color, blur] of [
    [440, 120, 22, "#3a5284", 2.6],
    [470, 170, 38, "#263a66", 1.4],
    [500, 230, 64, "#182647", 0.5],
  ] as const) {
    c.filter = `blur(${blur * dense}px)`;
    c.fillStyle = color;
    c.fillRect(at.x - 10, foot - 16, at.w + 20, 90);
    for (let x = at.x - 20; x < at.x + at.w + 30; x += step * (0.7 + r() * 0.6))
      pineShape(c, x, foot, tall * (0.7 + r() * 0.5));
  }
  return { canvas, ...at };
}
function pineShape(
  c: CanvasRenderingContext2D,
  x: number,
  foot: number,
  tall: number,
) {
  c.beginPath();
  for (let tier = 0; tier < 4; tier++) {
    const top = foot - tall + tier * tall * 0.19,
      wide = tall * (0.09 + tier * 0.05);
    c.moveTo(x, top);
    c.lineTo(x + wide, top + tall * 0.36);
    c.lineTo(x - wide, top + tall * 0.36);
    c.closePath();
  }
  c.fill();
}

export async function paintDoorway() {
  const [wall, floor, frame, step] = await Promise.all([
    paintProp("door wall", thinInk(wallArt()), 3),
    paintProp("door floor", thinInk(floorArt()), 3),
    paintProp("door frame", thinInk(frameArt()), 8),
    paintProp("door step", thinInk(stepArt), 4),
  ]);
  return { wall, floor, frame, step, wood: nightWood() };
}
