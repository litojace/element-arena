/** What each sound and each piece of music is called in a sound script. */

export const SOUND_NAMES: Record<string, string> = {
  // All along.
  rain: "rain",
  wind: "wind at the door",
  birds: "birds",
  "lone-bird": "one bird, far off",
  crickets: "crickets",
  brook: "a brook",
  "trace-of-air": "a trace of air",
  "thunder-near": "thunder, near",
  "thunder-far": "thunder, far",
  // The house and the box.
  "box-knock": "THE BOX KNOCKS",
  "door-knock": "A KNOCK AT THE DOOR",
  "door-rattle": "the door rattles",
  "door-creak": "the door creaks open",
  "latch-slip": "the latch slips",
  "sign-creak": "the sign creaks",
  "lid-rap": "a rap on the lid",
  "lamp-out": "the lamp dies: a click, its hum slides down",
  "thin-note": "two thin, high strings, out of the wind",
  stamp: "the stamp",
  // The three of them.
  steps: "feet",
  "slow-step": "one slow step",
  "plank-step": "one slow step on planks",
  glide: "a glide on static",
  jump: "a jump",
  duck: "a duck",
  curl: "he curls up",
  uncurl: "foof: he is out of his tail",
  static: "static",
  ember: "a little flame takes",
  zip: "a zip",
  zoom: "a zoom",
  twang: "a twang",
  pratfall: "a fall on the seat",
  startled: "a start",
  "shake-quick": "a quick shake of the head",
  "shake-rattle": "a rattling shake of the head",
  "nut-lands": "a chestnut lands in the bag: a soft tap",
  "shake-creak": "a creaking shake of the head",
  "sleep-breath": "sleepers' breath",
  "rush-up": "the box shoots up: a rush of air",
  "rush-down": "the box comes down: a rush of air",
  "whistle-thrown": "a whistle, thrown up",
  "whistle-falling": "a whistle, falling",
  "whistle-sinking": "a whistle, sinking slowly",
  "bubble-catches": "slow time catches the box: a soft stretch",
  bubble: "a bubble of slow time",
  "soft-thud": "a soft thud",
  // Outside.
  fire: "a small fire",
  drip: "a drip",
  plink: "a drop in water",
  "first-bird": "the first bird",
  ink: "a drop of ink",
  "eye-opens": "a wet blink",
  "eye-string": "one bowed note slides down",
  "arm-down": "an arm uncurls, a soft pop",
  // The words that come alone.
  "card-small": "a very soft low hit",
  "card-asks": "a breath, a soft deep hit",
  "card-no": "a breath, nothing, a lower dry hit",
  "card-goes-on": "a breath, the biggest hit",
};

export interface PieceName {
  name: string;
  /** How it comes in. */
  enters: string;
}
export const PIECE_NAMES: Record<string, PieceName> = {
  "slow-night": { name: "the slow tune", enters: "on its first note" },
  "everyday-visitor": {
    name: "the everyday theme, light, then its clarinet's tune",
    enters: "on a pickup",
  },
  whispers: { name: "low plucks", enters: "on its first note" },
  "everyday-off": {
    name: "the everyday theme at its liveliest",
    enters: "on a bar",
  },
  "slow-fall": { name: "the tune, falling slowly", enters: "with the bubble" },
  lullaby: { name: "the lullaby", enters: "on its first note" },
  suspense: { name: "the suspense piece", enters: "from almost nothing" },
  "tune-ends": {
    name: "THE SIGNATURE: the whole tune, four notes",
    enters: "after the last hit",
  },
};
