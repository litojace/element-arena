/**
 * The pets Reel's moments, in seconds (each gag's own clock is its part of
 * the film).
 */
export const FPS = 30;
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
 * Gag 2, the stage: Glacelle dances, her Sproutling hovering beside starts
 * dancing too; she stops short, sees it, grins and joins in; they finish
 * with a leap and a cheer.
 */
export const G2 = {
  copies: 0.7,
  notices: 1.2,
  joins: 1.85,
  finish: 2.7,
  end: 3.3,
};
/**
 * Gag 3, the lily pond: Terradon's Shellkin plods to the water and sniffs;
 * a duck paddles up with a quack and it pulls into its shell; Terradon
 * looks round for it, one way, then the other; the shell peeks out and
 * Terradon laughs.
 */
export const G3 = {
  sniff: 0.55,
  quack: 0.95,
  tuck: 1.05,
  look: 1.3,
  peek: 2.45,
  laugh: 2.6,
  end: 3.3,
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
  end: 3.7,
};
/** Each gag's length, in film order. */
export const GAGS = [G1.end, G2.end, G3.end, G4.end, G5.end];
/** The end card over the last gag's scene (endcard.ts END). */
export const END_CARD = 2.2;
export const LENGTH = GAGS.reduce((a, b) => a + b, 0) + END_CARD;
/** Seconds into the rendered song (music.spec.ts, MUSIC_SONG=lobby). */
export const SONG_FROM = 0;
