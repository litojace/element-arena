import type { Redesign } from "../registry";

/**
 * A garment for the build the soft champions share (TODAY_FIGURE), in
 * torso-local units like the game's own cuts (skins/fashion-fits.ts): round at
 * the shoulders, down to the hips, so it still shows under paws folded on the
 * belly. The profile faces left.
 */
export const PLUSH_CUT: NonNullable<Redesign["garmentCut"]> = {
  down: "M-22 126Q-12 120.5 0 122.5Q12 120.5 22 126Q25.6 134 25.2 145L24 157Q12 161.5 0 161.5Q-12 161.5 -24 157L-25.2 145Q-25.6 134 -22 126Z",
  left: "M-10 126Q-3 120 7 120Q19 120 26 128Q32 136 32 146L31.4 157.4Q18 162 7 161.5Q-6 161.5 -15.6 157.4L-17 146Q-17 134 -10 126Z",
  up: "M-23 126Q-12 118.5 0 120Q12 118.5 23 126Q27 134 26.4 145L25 158Q12 162.5 0 162.5Q-12 162.5 -25 158L-26.4 145Q-27 134 -23 126Z",
};

/** The same for a robe: flared from the hips, so that only the feet show. */
export const PLUSH_ROBE: NonNullable<Redesign["longCut"]> = {
  down: "M-22 126Q-12 120.5 0 122.5Q12 120.5 22 126Q25.8 134 26 145Q26.6 158 29.4 168.4Q15 172.6 0 172.6Q-15 172.6 -29.4 168.4Q-26.6 158 -26 145Q-25.8 134 -22 126Z",
  left: "M-10 126Q-3 120 7 120Q19 120 26 128Q32 136 32.4 146Q32.8 158 34.6 168.2Q20 172.6 7.6 172.4Q-6 172.4 -19.4 168.2Q-17.4 158 -17 146Q-17 134 -10 126Z",
  up: "M-23 126Q-12 118.5 0 120Q12 118.5 23 126Q27 134 27 145Q27.4 158 30 168.8Q15 173 0 173Q-15 173 -30 168.8Q-27.4 158 -27 145Q-27 134 -23 126Z",
};
