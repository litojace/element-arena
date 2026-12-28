// How far the Storm Twins hold on to each other for an attack they make
// together. The server names one of them as its caster; both take part.
import type { RaidState } from "../../../../packages/shared/src/raid";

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
