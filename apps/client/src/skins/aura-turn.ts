/**
 * How fast an aura turns round its fighter: ONE speed for every aura.
 *
 * The Legendary skins' aura (epic-signature-fx.ts) carries its collection's
 * marks round the rim once every 9 seconds. The aura items (the Shop's,
 * the Journey's and the raid bosses') each had their own speed, a turn every
 * 19 to 75 seconds, and the owner found them all far too slow next to it
 * (1 Dec 2026: "make the single auras match the Legendary set's speed").
 * Now everything that circles a fighter, or turns on the ground under it,
 * goes round at this speed.
 */
export const AURA_TURN_MS = 9000;

/** The angle (radians) an aura has turned `t` ms in. */
export const auraTurn = (t: number) => (t / AURA_TURN_MS) * Math.PI * 2;
