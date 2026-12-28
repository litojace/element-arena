// How far the Storm Twins hold on to each other for an attack they make
// together. The server names one of them as its caster; both take part.
import {
  stormTwinsPosts,
  type RaidState,
} from "../../../../packages/shared/src/raid";

const TOGETHER = new Set(["link-beam", "short-circuit"]);
/** Seconds to take hold, and to let go. */
const TAKES = 0.5,
  LETS_GO = 0.25;

/** Are both up and making one attack together? */
export function twinsTogether(
  r: Pick<RaidState, "warnings" | "stormBeam" | "staggerUntil" | "twins">,
  time: number,
  standing: boolean,
) {
  const caught =
    r.staggerUntil > time || (r.twins ?? []).some((t) => t.exposedUntil > time);
  return (
    standing &&
    !caught &&
    (!!r.stormBeam || r.warnings.some((w) => TOGETHER.has(w.kind)))
  );
}
/** The post their beam is, or will be, bent round: none if it runs straight. */
export function bendOf(r: RaidState): { x: number; y: number } | undefined {
  const { stormBeam: beam } = r;
  if (beam) return beam.points.length > 2 ? beam.points[1] : undefined;
  const post = r.warnings.find((w) => w.kind === "link-beam")?.beamPost;
  return post === undefined ? undefined : stormTwinsPosts(r)[post];
}
/** From how far they held on (0 to 1) to how far they do a moment later. */
export const tieAfter = (
  tied: number,
  together: boolean,
  passed: number,
  reduced: boolean,
) =>
  reduced
    ? Number(together)
    : together
      ? Math.min(1, tied + passed / TAKES)
      : Math.max(0, tied - passed / LETS_GO);
