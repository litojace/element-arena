import type { Flash, Glints, MoveLight } from "./move-light";

/**
 * A basic attack's light: a small, brief touch, the least of its champion's
 * moves. It comes again with every attack, so in a crowd six of them would
 * keep the floor lit from end to end. The tables (lights/) say what a basic
 * gives as any move does; none is let past this.
 */
const MOST = {
  power: 0.35,
  /** Half its width on the floor (px), and how long it takes (ms). */
  r: 58,
  ms: 340,
  glints: 1,
};
const smaller = (r: number) => Math.min(MOST.r, r);
const fainter = (power: number) => Math.min(MOST.power, power);
const fewer = (glints?: Glints) =>
  glints && { ...glints, count: Math.min(MOST.glints, glints.count) };
const briefer = (f?: Flash): Flash | undefined =>
  f && {
    ...f,
    r: smaller(f.r ?? MOST.r),
    ms: Math.min(MOST.ms, f.ms),
    power: fainter(f.power),
    glints: fewer(f.glints),
  };

/** `light`, as a basic attack gives it: where a blow lands, or on a shot in
 * flight and at its hit, not at the hand that throws it too. No basic leaves a
 * zone or lasts. */
export const basicLight = ({
  source,
  cast,
  flight,
  impact,
}: MoveLight): MoveLight => ({
  source,
  cast: flight ? undefined : briefer(cast),
  flight: flight && {
    ...flight,
    r: smaller(flight.r),
    power: fainter(flight.power),
  },
  impact: briefer(impact),
});
