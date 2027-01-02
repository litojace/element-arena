// Every face a raid boss can show, as its rig is told about it, and where on
// the battle's screen the face is. One list for the sheets, the clips and the
// checks of the turned faces.
export interface FaceState {
  cue: object;
  time?: number;
}
export interface Faced {
  /** The face's middle from the boss's floor spot, and how much of the battle a close-up shows. */
  middle: { x: number; y: number };
  span: { x: number; y: number };
  states: Record<string, FaceState>;
}
const posed =
  (field: string) =>
  (look: string, mouth: string, more: object = {}): FaceState => ({
    cue: { reduced: true, ...more, pose: { [field]: look, mouth } },
  });
const expr = posed("expr"),
  look = posed("look");
const TWIN = (x: number, y: number): Faced => ({
  middle: { x, y },
  span: { x: 90, y: 74 },
  states: {
    calm: look("idle", "smile"),
    talking: look("idle", "open"),
    asleep: look("closed", "flat"),
    cross: look("annoyed", "pout"),
    furious: look("furious", "snarl"),
    roaring: look("furious", "roar"),
    winding: look("glare", "grit"),
    startled: look("wide", "o"),
    hurt: look("hurt", "grit"),
    dizzy: look("dizzy", "o"),
  },
});
export const FACED: Record<string, Faced> = {
  somnara: {
    middle: { x: 0, y: -70 },
    span: { x: 230, y: 150 },
    states: {
      asleep: { cue: { reduced: true } },
      "bad dream": { cue: {}, time: 7.6 },
      awake: expr("idle", "smile"),
      peeking: expr("glare", "flat"),
      furious: expr("furious", "grit"),
      roaring: expr("furious", "roar"),
      startled: expr("wide", "o"),
      snoring: expr("closed", "open"),
      hurt: expr("hurt", "flat"),
      dizzy: { cue: { reduced: true, stagger: true, exposed: true } },
    },
  },
  grumblecrag: {
    middle: { x: 25, y: -45 },
    span: { x: 160, y: 120 },
    states: {
      calm: expr("idle", "flat"),
      pouting: expr("annoyed", "pout"),
      cross: expr("glare", "snarl"),
      furious: expr("fierce", "roar"),
      gritting: expr("fierce", "grit"),
      startled: expr("wide", "wavy"),
      asleep: expr("closed", "flat"),
      blinking: expr("shut", "sneer"),
      hurt: expr("hurt", "grit"),
      dizzy: expr("dizzy", "wavy"),
    },
  },
  gloomshade: {
    middle: { x: 8, y: -92 },
    span: { x: 150, y: 110 },
    states: {
      calm: look("idle", "smirk"),
      grinning: look("glare", "grin"),
      cross: look("annoyed", "sneer"),
      furious: look("feral", "hiss"),
      startled: look("wide", "o"),
      asleep: look("closed", "flat"),
      hurt: look("hurt", "wavy"),
      dizzy: look("dizzy", "wavy"),
    },
  },
  prismatail: {
    middle: { x: 22, y: -118 },
    span: { x: 150, y: 200 },
    states: {
      calm: look("idle", "smile"),
      smirking: look("glare", "smirk"),
      singing: look("wide", "open"),
      cross: look("annoyed", "pout"),
      furious: look("furious", "snarl"),
      roaring: look("furious", "roar"),
      startled: look("wide", "o"),
      asleep: look("closed", "flat"),
      hurt: look("hurt", "wavy"),
      dizzy: look("dizzy", "wavy"),
    },
  },
  emberwing: {
    middle: { x: 0, y: -160 },
    span: { x: 190, y: 150 },
    states: {
      calm: expr("idle", "smirk"),
      watching: expr("watch", "flat"),
      adoring: expr("adore", "grin"),
      cross: expr("annoyed", "pout"),
      glaring: expr("glare", "snarl"),
      furious: expr("furious", "roar"),
      startled: expr("wide", "o"),
      sad: expr("woe", "wavy"),
      asleep: expr("closed", "flat"),
      "cross blink": expr("annoyedBlink", "pout"),
      "furious blink": expr("furiousBlink", "snarl"),
      hurt: expr("hurt", "wavy"),
      dizzy: expr("dizzy", "wavy"),
    },
  },
  tidewyrm: {
    middle: { x: 10, y: -46 },
    span: { x: 170, y: 140 },
    states: {
      calm: expr("idle", "smirk"),
      smug: expr("smug", "grin"),
      cross: expr("annoyed", "snarl"),
      glaring: expr("glare", "snarl"),
      furious: expr("furious", "roar"),
      startled: expr("wide", "o"),
      sad: expr("sad", "frown"),
      asleep: expr("closed", "wavy"),
      hurt: expr("hurt", "wavy"),
      dizzy: expr("dizzy", "wavy"),
    },
  },
  "storm-twins:0": TWIN(0, -100),
  "storm-twins:1": TWIN(0, -75),
};
