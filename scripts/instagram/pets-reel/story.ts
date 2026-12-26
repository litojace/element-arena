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
export const LENGTH = G1.end;
/** Seconds into the rendered song (music.spec.ts, MUSIC_SONG=lobby). */
export const SONG_FROM = 0;
