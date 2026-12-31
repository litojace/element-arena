/** The Reel's times. In the fight they are the take's seconds; everything the
 * edit adds is on the Reel's own clock, which starts at FROM. */
export const FPS = 30;
export const PICTURE = { width: 1080, height: 1920 };

/** The shot, unbroken, in the take's own seconds: the two friends run side by
 * side as the third wave comes, to the end card's last frame. */
export const FROM = 29.6;
export const TO = 53.8;
/** The camera eases out for the end card, which comes in over the scene as it
 * plays on once the camera is there. */
export const CARD = 48.9;
export const CARD_IN = 50.15;
/** Kairo goes down; the last Echo goes down. */
const FALL = 31.6;
const FINISHED = 41.73;
/** What the camera follows (camera.ts), in frames of the take. */
export const MOMENTS = {
  open: { from: 30.2 * FPS, to: 30.75 * FPS },
  fall: { from: 31.2 * FPS, to: 33.4 * FPS },
  push: { from: 34.7 * FPS, to: 39.6 * FPS },
  blow: { from: 41.1 * FPS, to: 42.4 * FPS, x: 1200 },
  card: CARD * FPS,
};

/** The words, from and until in the film's seconds. */
const line = (words: string[], from: number, until: number) => ({
  words,
  at: Math.max(0, from - FROM),
  until: until - FROM,
});
export const LINES = {
  // The take's own floor and seats (raid.spire.floor, raid.partySize).
  place: line(["2 friends. Floor 19."], FROM, FALL - 0.1),
  title: line(["Your friend is down.", "Now what?"], FALL + 0.2, 34.9),
  // A friend in the ring who isn't being hit fills it (apps/server/src/
  // raid.ts, resolveDowns).
  ring: line(["Stay in the ring", "to revive."], 35.1, 37.7),
  // The match's own count (raid.spire.echoesLeft). All three go down within a
  // quarter of a second: 2 and 1 would only flicker.
  left3: line(["3 enemies left"], 37.9, FINISHED - 0.03),
  left0: line(["0 enemies left"], FINISHED, 43),
  close: line(["Win together.", "Bonus coins once a day."], 46.1, 48.9),
};
/** The logo stands under the first line. */
export const LOGO_UNTIL = FALL - 0.1 - FROM;
/** The Spire song's second on the first frame: it hushes for a moment and hits
 * again at 32.0, on the fall. */
export const SONG_FROM = 32 - (FALL - FROM);
/** The victory tune is 7.5 s and ends under the end card: the Spire's song
 * comes back softly there. `from`: a stretch of it whose notes sit closest to
 * the tune's (their pitch classes agree 0.92 of 1). */
export const TAIL = { at: 50.4 - FROM, fadeIn: 1.2, from: 156, db: 5 };

/** The cover and the story: their words, and where each line stands. */
export const PICTURES = {
  cover: [
    { text: "Your friend is down.", top: 1376, size: 88 },
    { text: "Now what?", top: 1480, size: 88 },
  ],
  story: [
    { text: "TussleTails 1.2 is out!", top: 272, size: 72 },
    { text: "Win together.", top: 925, size: 72 },
    { text: "Bonus coins once a day.", top: 1010, size: 72 },
  ],
};
