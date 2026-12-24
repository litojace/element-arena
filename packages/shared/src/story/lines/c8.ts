/**
 * The finale's lines (lines.ts): what each note of the Octave asks
 * (apps/server/src/story/floor/octave/), and First Tussle's, said only when
 * they are needed (floor/first-tussle.ts).
 */
export const C8_LINES = {
  finaleNoteDo: "Stand under it.",
  finaleNoteRe: "Pop it. Three hits.",
  finaleNoteMi: "Stand under the one with a shadow.",
  finaleNoteFa: "Step on the rune you saw.",
  finaleNoteSol: "Take the light. Aim it at Lumoth.",
  finaleNoteLa: "Hold the ring. Walk into the wind.",
  finaleNoteTi: "Hit Fizz when the ribbon's brightest.",
  /** "Shh" is lost: Fawnfare dived under the roots. */
  finaleHid: "Cindrake: It hid. It's okay. Again. Softer.",
  /** Fawnfare missed for the first time. */
  finaleAim: "Halcyra: Aim, breathe, wait… wait… now.",
  /** It missed again: the player keeps stepping aside. */
  finaleHoldStill: "Wombolder: You could hold still, you know. It's manners.",
  /** Its hit landed and nobody has bumped back yet. */
  finaleTakesTwo: "Auralynx: It takes two.",
  /** The stage's end: nobody won. */
  finaleDraw: "Tussle: a draw.",
} as const;
