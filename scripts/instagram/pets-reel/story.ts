/**
 * The pets Reel's moments, in seconds (each gag's own clock is its part of
 * the film).
 */
export const FPS = 30;
/** The opening before the film's 0 (s): the 2.0 Reels' own, 73 frames
 * (scripts/instagram/reels-2-0/openings.ts OPENS, on its branch). */
export const OPENS = 73 / FPS;
/**
 * Gag 1, the fountain (LEAD, 25 Dec): both already running; Coilemur brakes
 * hard, the Quillpup can't stop and bonks into its tail, bounces back and
 * pops into its ball, rolls and rocks to rest; Coilemur jumps, turns round
 * to it and leans in; the ball shakes off; Coilemur laughs, a heart rises.
 */
export const G1 = {
  brake: 0.42,
  stop: 0.62,
  bonk: 0.72,
  ball: 0.8,
  rolled: 1.25,
  jump: 0.82,
  turn: 1.15,
  shake: 2.38,
  laugh: 2.75,
  end: 3.3,
};
/**
 * Gag 2, the stage (LEAD, 26 Dec): Glacelle strikes one pose and holds; her
 * Sproutling copies it a beat later; she spins; it spins too, too fast,
 * wobbles dizzy and topples; she leans in and laughs; it bobs back up and
 * they finish arms and leaves up.
 */
export const G2 = {
  pose: 0.15,
  copy: 0.6,
  spin: 1.05,
  petSpin: 1.25,
  dizzy: 1.95,
  topple: 2.2,
  lean: 2.35,
  laugh: 2.4,
  up: 2.75,
  finish: 2.95,
  end: 3.5,
};
/**
 * Gag 3, the lily pond (LEAD, 26 Dec): close on the bank. The Shellkin
 * sniffs at the edge; a duck paddles up right under its nose and quacks; it
 * flinches back into its shell, and Terradon jumps too; Terradon looks round
 * for it; the shell peeks out; the duck, paddling calmly by, quacks again and
 * it tucks in again; Terradon laughs.
 */
export const G3 = {
  sniff: 0.35,
  quack: 0.8,
  tuck: 0.85,
  look: 1.25,
  paddle: 1.05,
  peek: 2.05,
  quack2: 2.55,
  tuck2: 2.6,
  laugh: 2.7,
  end: 3.2,
};
/**
 * Gag 4, the Photo Spot: Pyranda poses under the flower arch; at the flash
 * her Sakura Sproutling pops up over her shoulder with a cheer; she turns,
 * wide-eyed; it giggles; she laughs and they pose together for a second
 * flash.
 */
export const G4 = {
  flash: 1.0,
  turns: 1.4,
  giggle: 1.75,
  laugh: 2.15,
  pose: 2.35,
  flash2: 2.75,
  end: 3.3,
};
/**
 * Gag 5, a bounce pad: Tidefin steps on the pad and flies up out of sight;
 * its Snowball Quillpup looks up, then sniffs about for it; Tidefin lands
 * right behind it; the pup jumps and curls up, turns, shakes it off, then
 * trots onto the pad itself and bounces while Tidefin cheers.
 */
export const G5 = {
  launch: 0.2,
  sniff: 0.75,
  land: 1.4,
  turn: 1.85,
  shake: 1.9,
  laugh: 2.0,
  trot: 2.5,
  bounce: 2.75,
  end: 3.6,
};
/** Each gag's length, in film order. */
/** The order they play in: strongest first and last (LEAD, 26 Dec). */
export const ORDER = ["G1", "G4", "G3", "G2", "G5"] as const;
const BY_NAME = { G1, G2, G3, G4, G5 };
export const GAGS = ORDER.map((k) => BY_NAME[k].end);
/** The end card over the last gag's scene (endcard.ts END). */
export const END_CARD = 2.1;
export const LENGTH = GAGS.reduce((a, b) => a + b, 0) + END_CARD;
/** Seconds into the lobby song (music.spec.ts SONGS.lobby) at the film's 0;
 * the opening plays what comes before it. */
export const SONG_AT = 36.56;
export const SONG_FROM = 0;
