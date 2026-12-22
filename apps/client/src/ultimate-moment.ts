/**
 * The ultimate moment (owner, 4 Dec 2026: "the game is 2D, so effects have
 * to carry it; above all the ultimates"): what every ultimate does on
 * screen besides its own art, the same for all 18 champions.
 *
 * - Its name over the caster, for every ultimate, yours and theirs
 *   (main.ts ultimateCallout). The owner chose it over a band at the
 *   screen's top edge (4 Dec 2026): it covers less, and stays where the
 *   player is already looking.
 * - A punch of the camera, in and back out within 0.3 s, for your own.
 * - A short, light flash in the champion's colour (fx-engine.ts).
 * - A harder screen shake, and a buzz in the hand for your own.
 *
 * Presentation only, and nothing waits for it: no slow motion and no
 * freeze, since the server keeps running (the same reason hit-stop is 0 in
 * a live match, game-feel.ts). With Reduce motion on there is no punch, no
 * shake and no flash, and the name only fades.
 */
export type UltimateRole = "self" | "ally" | "enemy";

export interface UltimateFeel {
  /** Camera push-in at its peak (1: none), and how long in and out (ms). */
  zoom: number;
  zoomMs: number;
  /** The camera's push (battle/camera-push.ts): length (ms) and intensity. */
  shakeMs: number;
  shake: number;
  /** Colour flash over the view: peak opacity (0: none) and length (ms). */
  flash: number;
  flashMs: number;
  /** Controller / phone vibration (ms, 0 = none) and strength 0–1. */
  rumbleMs: number;
  rumble: number;
}

const FEEL: Record<UltimateRole, UltimateFeel> = {
  // Yours: the whole moment. The push-in is small (8%) and short, so the
  // court you aim on barely moves; the aim and the name plates follow it.
  self: {
    zoom: 1.08,
    zoomMs: 300,
    shakeMs: 260,
    shake: 0.006,
    flash: 0.2,
    flashMs: 220,
    rumbleMs: 180,
    rumble: 0.8,
  },
  // Someone else's: the name, the flash and a lighter shake. No push-in:
  // the view stays yours while someone else's ultimate goes off.
  ally: {
    zoom: 1,
    zoomMs: 0,
    shakeMs: 180,
    shake: 0.004,
    flash: 0.14,
    flashMs: 180,
    rumbleMs: 0,
    rumble: 0,
  },
  enemy: {
    zoom: 1,
    zoomMs: 0,
    shakeMs: 180,
    shake: 0.004,
    flash: 0.14,
    flashMs: 180,
    rumbleMs: 0,
    rumble: 0,
  },
};

/**
 * The moment as this viewer feels it. `flashScale` is the graphics level's
 * (battle-quality.ts: Low has none). Someone watching a match they are not
 * in gets the "ally" or "enemy" feel for every ultimate: nothing is theirs.
 */
export function ultimateFeel(
  role: UltimateRole,
  reducedMotion = false,
  flashScale = 1,
): UltimateFeel {
  const base = FEEL[role];
  if (reducedMotion)
    return {
      zoom: 1,
      zoomMs: 0,
      shakeMs: 0,
      shake: 0,
      flash: 0,
      flashMs: 0,
      // A buzz is not motion on screen: Settings → Vibration governs it.
      rumbleMs: base.rumbleMs,
      rumble: base.rumble,
    };
  const flash = base.flash * Math.max(0, Math.min(1, flashScale));
  return { ...base, flash, flashMs: flash > 0 ? base.flashMs : 0 };
}

/**
 * The camera's push-in `t` ms after the cast: up and back down along half
 * a sine, like the knockout's (game-feel.ts KO_FEEL), so it never jumps.
 */
export function ultimateZoomAt(feel: UltimateFeel, t: number) {
  if (feel.zoom <= 1 || feel.zoomMs <= 0 || t < 0 || t >= feel.zoomMs) return 1;
  return 1 + (feel.zoom - 1) * Math.sin((t / feel.zoomMs) * Math.PI);
}

/** Who an ultimate belongs to, from this viewer's seat. */
export function ultimateRole(
  caster: string,
  me: string | null | undefined,
  sameTeam: boolean,
): UltimateRole {
  if (caster === me) return "self";
  return sameTeam ? "ally" : "enemy";
}

/**
 * Where an ultimate's name goes across: over its caster, but moved in so
 * all of it (`half` either side) stays inside the camera's view, or the
 * view's middle when the view is narrower than the name.
 */
export function calloutX(
  x: number,
  half: number,
  view: { x: number; width: number },
) {
  if (view.width <= 2 * half) return view.x + view.width / 2;
  return Math.min(Math.max(x, view.x + half), view.x + view.width - half);
}
