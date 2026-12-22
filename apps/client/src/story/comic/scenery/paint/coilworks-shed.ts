/**
 * The works' shed from inside (chapter 7): the wall and floor round the band's
 * stage, seen from across the floor (coilworks-floor.ts) and from its front row
 * (coilworks-screen.ts).
 */
import { FRAME } from "../vale-frame";
import { css, mix, type Ctx } from "./brush";
import { slab } from "./coilworks-form";
import { slabFloor } from "./coilworks-ground";
import { hazardBand, insulators } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";

const { w: W, h: H } = FRAME;
/** Where the wall meets the floor. */
const WALL_FOOT = H * 0.62;

/** The shed's back wall: ribbed plate, high windows on the storm. */
export function shedWall(c: Ctx) {
  slab(c, -10, -10, W + 20, WALL_FOOT + 10, mix(COIL.slate, COIL.night, 0.42), {
    line: 0,
    grain: 0.7,
    foot: 0.4,
    round: 0.5,
    brushed: "upright",
    pattern: (p) => {
      for (let x = 0; x < W; x += 36) {
        p.fillStyle = css(COIL.night, 0.3);
        p.fillRect(x, 0, 9, WALL_FOOT);
        p.fillStyle = css(COIL.steelLit, 0.12);
        p.fillRect(x + 9, 0, 4, WALL_FOOT);
      }
    },
  });
  for (let k = 0; k < 9; k++) {
    const x = 60 + k * 400;
    slab(c, x - 10, 64, 300, 148, COIL.steelDeep, { line: 2.4 });
    for (let j = 0; j < 3; j++) {
      const col = x < W / 2 ? COIL.west : COIL.east;
      slab(c, x + j * 95, 76, 88, 124, mix(COIL.glassDark, col, 0.42), {
        line: 2,
        grain: 0.3,
        foot: 0.3,
        round: 0.4,
      });
    }
  }
  for (let k = 0; k <= 4; k++) {
    const x = 30 + k * 885;
    slab(c, x - 26, 0, 52, WALL_FOOT, COIL.steel, {
      line: 2.4,
      brushed: "upright",
      foot: 0.5,
    });
    hazardBand(c, x - 26, WALL_FOOT - 96, 52, 34);
    insulators(c, x, 250, 17, 4);
  }
  // Pipes along the wall, and the crane's beam under the roof.
  for (const [y, h, col] of [
    [330, 20, COIL.copper],
    [362, 12, COIL.steelLit],
    [386, 12, COIL.verdigris],
  ] as const)
    slab(c, -10, y, W + 20, h, col, {
      line: 2.2,
      brushed: "along",
      foot: 0.5,
      round: 0.3,
      r: 4,
    });
  slab(c, -10, 18, W + 20, 34, COIL.hazard, {
    line: 2.6,
    grain: 0.8,
    brushed: "along",
    foot: 0.4,
    round: 0.5,
  });
}

/** The shed's floor of worn, riveted steel plates, from the wall on. */
export function shedFloor(c: Ctx) {
  const top = WALL_FOOT;
  slabFloor(c, {
    top,
    rows: [top + 34, top + 84, top + 156, top + 250, H],
    col: COIL.steel,
    lit: COIL.steelLit,
    pitch: 210,
    widen: 380,
    grain: [160, 5],
    riveted: true,
  });
  const g = c.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, css(COIL.night, 0.5));
  g.addColorStop(0.4, css(COIL.night, 0.12));
  g.addColorStop(1, css(COIL.night, 0.42));
  c.fillStyle = g;
  c.fillRect(0, top, W, H - top);
}
