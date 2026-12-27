/**
 * The match's camera (README.md here): the previews' director framing
 * everybody who still stands in the part of the picture that Instagram
 * leaves free, slowly, so nobody is lost and nothing swings.
 */
import type { Spot } from "../../app-store/preview/battle-sim";
import { direct, type Shot } from "../../app-store/preview/director";
import { WARM_UP } from "../reels-2-0/scene";
import { COVERED, MATCH, WIDE, turned } from "./plan";
import { turnedBy } from "./turn";

/** World units high the whole picture may show, closest and widest. */
const VIEW = { closest: 600, widest: 1100 };
/** Room round the fighters, in world units: names and numbers over them. */
const ROOM = { side: 90, top: 130, bottom: 80 };

const buttons = turned(COVERED.buttons);
/** The free part of the match's picture, as shares of it. */
const FREE = {
  right: (WIDE.width - COVERED.caption.height - MATCH.x) / MATCH.width,
  top: (buttons.y + buttons.height) / MATCH.height,
};

/** Each frame's camera on everybody in `where`. */
function framed(where: Spot[][]): Shot[] {
  const whole = {
    width: (VIEW.widest * MATCH.width) / MATCH.height,
    height: VIEW.widest,
  };
  const shots = direct(where, {
    view: {
      width: whole.width * FREE.right,
      height: whole.height * (1 - FREE.top),
    },
    maxZoom: VIEW.widest / VIEW.closest,
    wholeParty: true,
    margin: ROOM,
  });
  // The free part's middle is left of the picture's, and below it.
  return shots.map(({ x, y, z }) => ({
    x: x + (whole.width * (1 - FREE.right)) / 2 / z,
    y: y - (whole.height * FREE.top) / 2 / z,
    z,
  }));
}

/**
 * The film's camera: near the seats it `opensOn` while the window stands
 * upright, then out to all four in one move with the picture's turn.
 */
export function track(where: Spot[][], opensOn: number[]): Shot[] {
  const all = framed(where);
  const few = framed(where.map((now) => opensOn.map((seat) => now[seat])));
  return all.map((shot, i) => {
    const k = turnedBy(i - WARM_UP);
    const mix = (key: keyof Shot) =>
      few[i][key] + (shot[key] - few[i][key]) * k;
    return { x: mix("x"), y: mix("y"), z: mix("z") };
  });
}
export const WIDEST = VIEW.widest;
