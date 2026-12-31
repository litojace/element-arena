/** The Reel's times. In the fight they are the take's seconds; everything the
 * edit adds is on the Reel's own clock, which starts at FROM. */
export const FPS = 30;
export const PICTURE = { width: 1080, height: 1920 };

/** The shot, unbroken: Kairo has just fallen, to the end card's last frame. */
export const FROM = 32;
export const TO = 53.8;
/** The camera eases out for the end card, which comes in over the scene as it
 * plays on once the camera is there. */
export const CARD = 48.9;
export const CARD_IN = 50.15;
/** What the camera follows (camera.ts), in frames of the take. */
export const MOMENTS = {
  below: { top: 270, until: 34.7 * FPS },
  push: { from: 34.7 * FPS, to: 39.6 * FPS },
  blow: { from: 41.1 * FPS, to: 42.4 * FPS, x: 1200 },
  card: CARD * FPS,
};

export const LINES = {
  title: { words: ["Your friend is down.", "Now what?"], at: 0, until: 2.2 },
  // The match's own count (raid.spire.echoesLeft). All three go down within a
  // quarter of a second, 9.50 to 9.73: 2 and 1 would only flicker.
  left3: { words: ["3 LEFT"], at: 2.6, until: 9.7 },
  left0: { words: ["0 LEFT"], at: 9.73, until: 11 },
  close: {
    words: ["Win together.", "Bonus coins once a day."],
    at: 14.1,
    until: 16.9,
  },
} as const;
/** The logo stands under the title (it shows two seconds at the start). */
export const LOGO_UNTIL = 2.2;
/** The Spire song's second on the first frame: its big part runs out just as
 * the climb is won, and the victory tune takes over. */
export const SONG_FROM = 40.6;
/** The victory tune is 7.5 s and ends under the end card: the Spire's song
 * comes back softly there. `from`: a stretch of it whose notes sit closest to
 * the tune's (their pitch classes agree 0.92 of 1). */
export const TAIL = { at: 18.4, fadeIn: 1.2, from: 156, db: 5 };

/** The cover and the story: their words, and where each line stands. */
export const PICTURES = {
  cover: [
    { text: "Your friend is down.", top: 1180, size: 96 },
    { text: "Now what?", top: 1293, size: 96 },
  ],
  story: [
    { text: "TussleTails 1.2 is out!", top: 272, size: 72 },
    { text: "Win together.", top: 925, size: 72 },
    { text: "Bonus coins once a day.", top: 1010, size: 72 },
  ],
};
