/**
 * When your own fighter shows as low on health in a battle (coordinator
 * for the owner, 28 Nov 2026): a thick red ring under it on the canvas and
 * a square "!" before its health bar, which stays its usual colour (an
 * enemy's bar is red already). On below a quarter of full health, off again
 * at 30% or more, so health hovering round 25% does not flicker it. Never
 * for anyone else's fighter, so never while watching a room. Static: no
 * pulse, nothing for Reduce motion to stop.
 */
export const LOW_HEALTH = { on: 0.25, off: 0.3 } as const;

export function lowHealthNow(was: boolean, hp: number, full: number) {
  if (!(hp > 0) || !(full > 0)) return false;
  const share = hp / full;
  return share < (was ? LOW_HEALTH.off : LOW_HEALTH.on);
}
