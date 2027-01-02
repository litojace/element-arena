// The portrait frames achievements give (packages/shared/src/achievements/
// items.ts), one file each; scripts/frame-art.mjs writes them beside the
// story's, by the same rules (story-frames/index.mjs says what an entry
// holds). `crest` is a `front` layer (kit.mjs), which brings its own box.
import {
  aboveTheCloudsFront,
  aboveTheCloudsRing,
} from "./above-the-clouds.mjs";
import { museumPieceFront, museumPieceRing } from "./museum-piece.mjs";
import { packedBagFront, packedBagRing } from "./packed-bag.mjs";
import { plazaMayorFront, plazaMayorRing } from "./plaza-mayor.mjs";
import { ringsideFront, ringsideRing } from "./ringside.mjs";
import { trophyShelfFront, trophyShelfRing } from "./trophy-shelf.mjs";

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
];
