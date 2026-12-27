/**
 * The Snow Cabin's ceiling, painted: pine boards running toward us over two
 * round log crossbeams, and the log on top of the wall that carries them.
 */
import { css, hash01, hex, mix, softLight, type Ctx } from "../paint-kit";
import { at } from "../tree-roof/geometry";
import { DARK, inked, LIGHT, longFace, shape } from "../tree-roof/timber";
import { CEILING, heightAt, NEAR } from "./geometry";
import { across, ceilingShade, crossPole } from "./kit";

const { top: TOP, foot: LOG_FOOT } = CEILING.cabin;
const ROOF = heightAt(TOP);
const BOARD = hex("#7d5031"),
  LOG = hex("#9a6239");
const BOARD_W = 66;
/** The crossbeams: how far each is, and how thick. */
const BEAMS = [
  { z: 0.8, thick: 40 },
  { z: 0.6, thick: 40 },
] as const;

function boards(c: Ctx) {
  across(BOARD_W).forEach((X, i) => {
    // Two lengths to a board, their ends turn about over the first beam.
    const joint = i % 2 ? BEAMS[0].z : BEAMS[1].z;
    for (const [far, near, k] of [
      [1.02, joint, 0],
      [joint, NEAR, 1],
    ] as const) {
      const v = hash01(i, k) - 0.5;
      longFace(
        c,
        [X, ROOF],
        [X + BOARD_W, ROOF],
        far,
        near,
        mix(BOARD, v > 0 ? LIGHT : DARK, Math.abs(v) * 0.32),
        700 + i * 2 + k,
        5,
      );
    }
    // The groove's lit lip.
    c.beginPath();
    c.moveTo(...at(X + 4, ROOF, 1));
    c.lineTo(...at(X + 4, ROOF, NEAR));
    c.strokeStyle = css(LIGHT, 0.13);
    c.lineWidth = 1.4;
    c.stroke();
  });
}

/** Two pegs through a board into the beam under it. */
function pegs(c: Ctx, y: number, z: number) {
  for (const X of across(BOARD_W * 4, BOARD_W / 2)) {
    const [x] = at(X, ROOF, z);
    c.beginPath();
    c.ellipse(x, y, 4.2, 3.4, 0, 0, Math.PI * 2);
    c.fillStyle = css(mix(LOG, DARK, 0.45));
    c.fill();
    inked(c, 1, 0.8);
  }
}

export function cabinCeiling(c: Ctx) {
  boards(c);
  // The hearth's glow reaches the boards over the chimney.
  softLight(
    c,
    (s) => {
      shape(s, [
        at(-560, ROOF, 0.98),
        at(-120, ROOF, 0.98),
        at(-60, ROOF, 0.74),
        at(-640, ROOF, 0.74),
      ]);
      s.fill();
    },
    0.16,
    46,
    "255,176,96",
  );
  ceilingShade(c, TOP, 0.42);
  BEAMS.forEach(({ z, thick }, i) => {
    const top = at(0, ROOF, z)[1];
    const foot = at(0, ROOF - thick, z)[1];
    crossPole(c, top, foot, mix(LOG, DARK, 0.12 + i * 0.16), 800 + i * 9, 6);
    pegs(c, top + (foot - top) * 0.62, z);
  });
  crossPole(c, TOP, LOG_FOOT, mix(LOG, DARK, 0.1), 840, 5);
}
