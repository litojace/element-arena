/** When a foot comes down in a gallop (clips/gallop.ts): the clip runs by the
 *  same strides that its sound is told by. */

/** Strides a second, and how far into one a run starts. */
export interface Run {
  pace: number;
  from?: number;
}
export const RUNS = {
  /** Shot 1, on the spot, until the wire takes it back. */
  coldOpen: { pace: 3.2 },
  /** Shots 25 and 28: along the roof, and round the tank. */
  along: { pace: 2.6 },
  roundTank: { pace: 2.6, from: 0.26 },
  /** Shot 26: on the spot. */
  onTheSpot: { pace: 4.2 },
  /** Shots 26 and 28: Coilemur, on its way to the tank, and then to its door. */
  coilemurTrots: { pace: 2 },
  /** Shot 30: Pyranda, once its coals are out. */
  offTheCoals: { pace: 2.8 },
  /** Shot 31: the rail. */
  rail: { pace: 2.6 },
} as const satisfies Record<string, Run>;

/** How far into its stride a run is at `t`. */
export const strideAt = ({ pace, from = 0 }: Run, t: number) => from + pace * t;
/** A foot comes down this far into a stride, the other half a stride on. */
const DOWN_AT = 0.2;
/** In seconds, up to `until`. */
export function gallopLands({ pace, from = 0 }: Run, until: number): number[] {
  const lands: number[] = [];
  for (let n = 0; ; n++) {
    const at = (DOWN_AT + n / 2 - from) / pace;
    if (at > until) return lands;
    if (at >= 0) lands.push(at);
  }
}
