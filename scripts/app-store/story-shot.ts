/** Shot 2: the story mode (its screen: story-scene.ts). */
import { headline, screen, sticker, type Ctx, type Shot } from "./compose";
import { ACTS, actor } from "./figures";

/**
 * The story mode, with chapter 1's own comic on the screen and the two who
 * tell it beside it: Wombolder, who digs up to say hi, and Terradon, the
 * rock that naps.
 */
const compose = (c: Ctx) =>
  [
    screen(c, {
      x: c.ipad ? 0.23 : 0.22,
      y: c.ipad ? 0.27 : 0.26,
      w: c.ipad ? 0.5 : 0.56,
      tilt: -1.5,
    }),
    actor(c, "wombolder", {
      x: c.ipad ? 0.115 : 0.11,
      y: 0.94,
      h: c.ipad ? 30 : 50,
      mood: "happy",
      pose: ACTS.cheer,
      rot: -4,
      z: 6,
    }),
    actor(c, "terradon", {
      x: c.ipad ? 0.875 : 0.885,
      y: c.ipad ? 0.96 : 0.94,
      h: c.ipad ? 22 : 36,
      mood: "happy",
      pose: ACTS.chill,
      z: 6,
    }),
    headline(c, {
      text: "The world's off-key.",
      kicker: "Story mode · The Eighth Note",
      x: 0.5,
      y: 0.035,
      align: "center",
      size: c.ipad ? 8.5 : 10,
      rot: -1,
    }),
    sticker(c, "New", {
      x: c.ipad ? 0.23 : 0.225,
      y: c.ipad ? 0.25 : 0.235,
      rot: -10,
      kind: "new",
    }),
  ].join("");

export const story: Shot = { scene: "story", color: "mode-story", compose };
