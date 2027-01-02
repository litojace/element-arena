// The portrait frames achievements give (packages/shared/src/achievements/
// items.ts), one file each; scripts/frame-art.mjs writes them beside the
// story's, by the same rules (story-frames/index.mjs says what an entry
// holds). `crest` is a `front` layer (kit.mjs), which brings its own box.
import {
  aboveTheCloudsFront,
  aboveTheCloudsRing,
} from "./above-the-clouds.mjs";
import { eightCourtsFront, eightCourtsRing } from "./eight-courts.mjs";
import {
  heartOfThePartyFront,
  heartOfThePartyRing,
} from "./heart-of-the-party.mjs";
import { museumPieceFront, museumPieceRing } from "./museum-piece.mjs";
import { packedBagFront, packedBagRing } from "./packed-bag.mjs";
import { plazaMayorFront, plazaMayorRing } from "./plaza-mayor.mjs";
import { ringsideFront, ringsideRing } from "./ringside.mjs";
import { sevenBossesFront, sevenBossesRing } from "./seven-bosses.mjs";
import { storybookFront, storybookRing } from "./storybook.mjs";
import { trophyShelfFront, trophyShelfRing } from "./trophy-shelf.mjs";
import { wholeCrewFront, wholeCrewRing } from "./whole-crew.mjs";

export const ACHIEVEMENT_FRAMES = [
  {
    name: "trophy-shelf",
    ring: trophyShelfRing,
    crest: trophyShelfFront,
    glow: "#ffc97aaa",
    note: `Trophy Shelf (30 medals, Rare): a round oak window over a plank
   shelf, a gold cup and a silver star on it, a bronze medal hung in front.`,
  },
  {
    name: "packed-bag",
    ring: packedBagRing,
    crest: packedBagFront,
    glow: "#c6dc9aaa",
    note: `Packed Bag (the First steps section, Epic): a canvas backpack, a
   blanket rolled on top, a bottle and a map in its side pockets.`,
  },
  {
    name: "museum-piece",
    ring: museumPieceRing,
    crest: museumPieceFront,
    glow: "#ffe08acc",
    note: `Museum Piece (180 medals, Legendary): a square gilt frame with
   carved corners, a velvet mat, a picture light on and a name plate.`,
  },
  {
    name: "undisputed",
    ring: ringsideRing,
    crest: ringsideFront,
    glow: "#ff8a7acc",
    note: `Ringside (the Battle section, Legendary): three ropes between four
   padded corner posts, the bell on top, a pair of gloves hung in front.`,
  },
  {
    name: "above-the-clouds",
    ring: aboveTheCloudsRing,
    crest: aboveTheCloudsFront,
    glow: "#ffd98acc",
    note: `Cloud Nine (the Spire section, Legendary): the sun coming up behind
   nine clouds, the Spire's top room sticking out of them.`,
  },
  {
    name: "plaza-mayor",
    ring: plazaMayorRing,
    crest: plazaMayorFront,
    glow: "#9fe3b4cc",
    note: `Mayor's Chain (the Plaza section, Legendary): a chain of office on a
   green ribbon, the key to the Plaza on its badge, a top hat.`,
  },
  {
    name: "eight-courts",
    ring: eightCourtsRing,
    crest: eightCourtsFront,
    glow: "#9fe0c0aa",
    note: `Eight Courts (the Courts section, Epic): a little planet, a plot of
   each court on it with that court's landmark standing up.`,
  },
  {
    name: "whole-crew",
    ring: wholeCrewRing,
    crest: wholeCrewFront,
    glow: "#ffd27acc",
    note: `Whole Crew (the Champions section, Legendary): all eighteen champions
   shoulder to shoulder round a gold hoop.`,
  },
  {
    name: "seven-bosses",
    ring: sevenBossesRing,
    crest: sevenBossesFront,
    glow: "#c7a6ffcc",
    note: `Seven Bosses (the Raids section, Legendary): a gold shield for each raid
   boss on an iron hoop, two swords crossed behind the top one.`,
  },
  {
    name: "storybook",
    ring: storybookRing,
    crest: storybookFront,
    glow: "#ffd9b0cc",
    note: `Storybook (the Story section, Legendary): an open book, its eight
   chapters flying out of it as a ring of comic panels.`,
  },
  {
    name: "heart-of-the-party",
    ring: heartOfThePartyRing,
    crest: heartOfThePartyFront,
    glow: "#ff9ccacc",
    note: `Party Time (the Friends section, Legendary): twisted crepe paper, a foil
   heart and four balloons tied on, two poppers going off below.`,
  },
];
