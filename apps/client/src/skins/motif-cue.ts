import { smoothstep } from "../animation/fade-curves";
import { wearerKey } from "./fx-wearer";
import type { FxContext } from "./skin-fx";

/**
 * When a champion's own motif is out (epic-signature-fx.ts), and how much of
 * it shows. An ultimate brings it once: with its wind-up, on through the
 * cast, or, for one without a wind-up, once its own flash has passed. A
 * wind-up cut short lets it go.
 */

/** How long a motif stays out once summoned. */
export const MOTIF_MS = 1900;
/** How long after an ultimate without a wind-up goes off its motif comes out
 * (the ultimate moment's flash is 180–220 ms; a caster's own burst a little
 * more). */
export const AFTER_FLASH_MS = 350;
/** How long after a wind-up was last seen its cast can still be on the way:
 * the cast comes from the server, the wind-up shows on the press. */
export const CAST_WAIT_MS = 250;
/** How long a motif takes to go when its cast is called off. */
export const LET_GO_MS = 300;

interface Motif {
  /** When it comes out. */
  at: number;
  /** An ultimate brought it: it swells (`ultBoost`). */
  ultimate: boolean;
  /** Its ultimate is still winding up; last seen doing so at this time. */
  winding?: number;
  /** Its ultimate went off, but the cast's own frame is still to come. */
  castDue?: boolean;
  /** When it began to go, its cast called off. */
  leaves?: number;
}
const MOTIFS = new WeakMap<object, Motif>();

/** Read this frame's moments. `greets`: it also comes out for the landing and
 * the win (Nova Vanguard). */
export function cueMotif(ctx: FxContext, greets: boolean) {
  const wearer = wearerKey(ctx),
    { now } = ctx,
    out = MOTIFS.get(wearer);
  if (ctx.ultimateWindingUp) {
    if (out?.winding !== undefined) out.winding = now;
    else MOTIFS.set(wearer, { at: now, ultimate: true, winding: now });
    return;
  }
  if (out?.winding !== undefined) settleWindUp(out, ctx);
  if (ctx.ultimate) {
    // The cast the motif came out ahead of: it is already here.
    if (out?.castDue) out.castDue = false;
    else MOTIFS.set(wearer, { at: now + AFTER_FLASH_MS, ultimate: true });
  } else if (ctx.greeting || ctx.celebrating) {
    if (greets) MOTIFS.set(wearer, { at: now, ultimate: false });
    else if (out) out.ultimate = false;
  }
}

/** The wind-up is over: it went off, or, after a moment's wait, it was cut
 * short. */
function settleWindUp(motif: Motif, { now, ultimateAt }: FxContext) {
  if (ultimateAt !== undefined && ultimateAt >= motif.at) {
    motif.winding = undefined;
    motif.castDue = true;
  } else if (now - motif.winding! > CAST_WAIT_MS) {
    motif.winding = undefined;
    motif.leaves = now;
  }
}

/** The motif out now: how long it has been, whether an ultimate brought it,
 * and how much of it shows. Undefined while there is none. */
export function motifOut(ctx: FxContext) {
  const motif = MOTIFS.get(wearerKey(ctx));
  if (!motif) return undefined;
  const since = ctx.now - motif.at;
  if (since < 0 || since >= MOTIF_MS) return undefined;
  const k = since / MOTIF_MS,
    gone =
      motif.leaves === undefined
        ? 0
        : smoothstep(0, LET_GO_MS, ctx.now - motif.leaves);
  if (gone >= 1) return undefined;
  return {
    since,
    k,
    ultimate: motif.ultimate,
    seen: Math.min(1, k / 0.1, (1 - k) / 0.2) * (1 - gone),
  };
}
