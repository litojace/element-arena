/**
 * The Storm Twins' shape, for the card that says what comes next (chapter
 * 6's last page), in the gold of a storm's edge, with the ribbon of charge
 * that holds them together.
 */
import {
  twinPlacements,
  twinPose,
  type TwinCue,
  type TwinIndex,
} from "../../../../boss-vector-twins";
import { hex, mix, css, type Ctx } from "./brush";
import { keeperShapeSet } from "./keeper-shape";

/** Their roster gold (#ffd65b) seen through cloud, and the dark under it. */
const EDGE = hex("#c08f2c");
const CLOUD = hex("#43306a");

/** Where the two float, and their size over the rig's. */
const AT = { xs: [262, 718], cy: 536, k: 3.2 };

/** One of them at rest. */
const floating = (twin: TwinIndex): TwinCue => ({
  twin,
  clock: 0,
  phase: 1,
  reduced: true,
  windup: 0,
  castAge: 99,
  stagger: false,
  exposed: false,
  hurt: 0,
  roarAge: 99,
  down: false,
  downAge: 0,
  dead: false,
  deadAge: 0,
});

/** The ribbon: from one to the other in a slow S, twisting thin at its middle. */
function ribbon(c: Ctx) {
  const [from, to] = AT.xs;
  const steps = 60;
  const at = (t: number) => ({
    x: from + (to - from) * t,
    y: 236 + Math.sin(t * Math.PI * 2) * 40,
    half: 8 + 16 * Math.abs(Math.cos(t * Math.PI * 2)),
  });
  c.beginPath();
  for (let i = 0; i <= steps; i++) {
    const p = at(i / steps);
    c.lineTo(p.x, p.y - p.half);
  }
  for (let i = steps; i >= 0; i--) {
    const p = at(i / steps);
    c.lineTo(p.x, p.y + p.half);
  }
  c.closePath();
  c.fillStyle = css(mix(EDGE, hex("#ffffff"), 0.25));
  c.fill();
}

export const STORM_TWINS_SHAPE_SET = keeperShapeSet({
  id: "storm-twins-shape",
  boss: "storm-twins",
  size: { w: 990, h: 560 },
  // (Each has its own place, laid in `atRest`.)
  stands: { x: 0, y: AT.cy, k: AT.k },
  tint: { top: EDGE, foot: CLOUD, hides: 0.84 },
  behind: ribbon,
  atRest({ build, pieces }) {
    const images = ([0, 1] as const).flatMap((twin) => {
      const cue = floating(twin);
      const P = twinPose(cue);
      build.temper?.settle(P, cue);
      // Turned a little toward each other.
      return twinPlacements(
        P,
        twin ? -0.5 : 0.5,
        twin,
        undefined,
        build,
      ).placements.map((p) => ({ ...p, x: p.x + AT.xs[twin] / AT.k }));
    });
    return { pieces: pieces(), images };
  },
});
