/**
 * Inkpurr, chapter 3's Keeper, and its copies: the raid boss's own art and
 * rig. The real one is the one with a shadow, once somebody brings a light
 * (its `light`: how strongly the shadow falls); a copy never has one.
 */
import { withKeeperArt } from "../../keeper-art/keeper-art";
import type { Guest } from "./guest";

/**
 * Its tail, held out on the side it turns from, carries a moon further out
 * and higher than a champion reaches.
 */
const ROOM = { left: 140, right: 140, top: 170 };

const body = {
  element: "shadow",
  room: ROOM,
} satisfies Partial<Guest>;

const rig = () => withKeeperArt("inkpurr", import("./inkpurr-rig"));

export const INKPURR_GUESTS = {
  inkpurr: {
    ...body,
    name: "Inkpurr",
    keeper: true,
    ownShadow: true,
    // Its shadow, cast from a lantern at its side.
    room: { ...ROOM, right: 230, bottom: 130 },
    prepare: async () => (await rig()).prepareInkpurr(),
  },
  inkpurrCopy: {
    ...body,
    name: { line: "story.ch3.copy" },
    prepare: async () => (await rig()).prepareInkpurr({ copy: true }),
  },
} satisfies Record<string, Guest>;
