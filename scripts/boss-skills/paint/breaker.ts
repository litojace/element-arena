// The Breaker Wall: the tallest water Tidelotl raises, a wave that stands up
// between two of its calm lanes. It curls over the way it runs, as the high
// wave does (waves.ts), and falls away into foam at both ends.
import type { Sculpture } from "./sculptor";
import { INK } from "./water";
import { curl, SIDE_LEAN, type Way } from "./waves";

/** A stretch of it (its lanes are 420 apart and 170 wide), and how it stands. */
const LONG = 250,
  HIGH = 112,
  /**
   * As a Low phone draws it when it goes up the court: seen from behind it
   * covers the floor above what it hits, so it is a lower wave.
   */
  SHORT = 54,
  /** What hits: this far each side of its middle. */
  HALF_DEEP = 45,
  /** Room for what flies off its top: nothing does off the short one. */
  ROOM = 40,
  SHORT_ROOM = 18,
  /** Room at its foot. */
  UNDER = 6;

const ENDS = `
/** How much of it stands here: none at its two ends. */
float stands(float x){float k=(x/HALF+1.)*.5+.02*sin(x*.06+uT*6.28318);
 // A long crest, nearly level; it tumbles in at one end before the other.
 float up=smoothstep(.0,.24,k),down=1.-.16*smoothstep(.4,.74,k)-.80*smoothstep(.76,1.,k);
 return .04+.96*pow(up,1.1)*down*(1.+.035*sin(x*.085+uT*6.28318));}
/** Less than nothing within what hits: its corners are rounded off, and ragged. */
float ends(vec3 p){vec2 q=max(abs(p.xy)-vec2(HALF,FRONT)+30.,0.);
 return length(q)-30.+7.*noise(vec3(p.xy*.11,uT*2.))*step(1.,q.x);}
/** Its ends have fallen in: all foam. */
float spent(vec3 p){return (1.-smoothstep(.10,.42,stands(p.x)+.25*(froth(p.xy)-.5)));}
`;
const breaker = (way: Way, high = HIGH): Sculpture => {
  const side = way === "side",
    short = high === SHORT,
    room = short ? SHORT_ROOM : ROOM,
    // It leans back, seen from its end: that far past what it hits.
    lean = side ? Math.round(high * SIDE_LEAN) : 0,
    deep = HALF_DEEP * 2 + 2 * UNDER,
    up = Math.round(high * 0.86 * 1.05) + room;
  return {
    name: `wave-${way}-${short ? "short-" : ""}breaker`,
    width: side ? deep + lean + room : LONG + 2 * UNDER,
    height: side ? LONG + up : deep + up,
    ax: side ? deep / 2 + lean + room : LONG / 2 + UNDER,
    ay: side ? LONG / 2 + up - UNDER : deep / 2 + up,
    ink: INK,
    inkWidth: 0.9,
    frames: [0, 1 / 3, 2 / 3].map((t) => ({ t, seed: 3 })),
    form: curl({
      way,
      tall: high,
      span: LONG,
      front: HALF_DEEP,
      spray: short ? 0 : 3,
      thin: 0.62,
      ends: ENDS,
      curls: {
        ROUND: 0.27,
        AHEAD: 11,
        RAMP: 0,
        STEEP: 22,
        FOAMS: 1.6,
        TONGUES: way === "far" ? 8 : 0,
        CRESTED: way === "far" ? 1 : 0,
      },
    }),
  };
};
/** Coming down the court, going up it, and going to its right. */
export const breakers = [
  ...(["near", "far", "side"] as const).map((way) => breaker(way)),
  breaker("far", SHORT),
];
