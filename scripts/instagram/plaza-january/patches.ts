/**
 * What the film changes in the client it opens, in the served code only
 * (steerCamera: each anchor must be there exactly once, or the film stops).
 * The picture is steered and drawn with more pixels; what happens in it is
 * the game's.
 */
import type { Patches } from "../../app-store/preview/battles";

/** Canvas px the game bakes a Plaza px to, for the film (the game: 2). */
export const BAKED = 4;

/** The same drawings with more pixels, for painting and for filming. */
export const SHARP: Patches = {
  "hub-art/gfx.ts": [
    ["const R = 2;", `const R = ${BAKED};`, "the baked sprites' size"],
  ],
};

/** The film's steering alone, with the game's own picture sizes. */
export const GAME_SIZE: Patches = {
  "plaza/plaza-scene.ts": [
    [
      "cam.x += (want.x - cam.x) * camK(5);",
      "{ const v = window.__view; if (v) { Z = v.z; cam = { x: v.x, y: v.y }; } else cam.x += (want.x - cam.x) * camK(5); }",
      "the camera's x and zoom",
    ],
    [
      "cam.y += (want.y - cam.y) * camK(5);",
      "if (!window.__view) cam.y += (want.y - cam.y) * camK(5);",
      "the camera's y",
    ],
    [
      "let dir = inputDir();",
      "let dir = window.__stick ?? inputDir();",
      "the page's own player's stick",
    ],
    [
      "const freshEmote = (b, e) =>",
      "window.__myEmote = (e) => emote(e); const freshEmote = (b, e) =>",
      "the page's own player's emote",
    ],
    // The ground's own painting, with more pixels (large/).
    [
      "if (photo) ground(g);",
      "if (photo) (ground(g), window.__largeGround?.(g));",
      "the ground in a photo",
    ],
    [
      "else kept.ground.draw(g, ground);",
      "else kept.ground.draw(g, (to) => (ground(to), window.__largeGround?.(to)));",
      "the ground",
    ],
    // The Photo Spot's print, the same picture at twice its pixels.
    ["o.width = w;", "o.width = w * 2;", "the photo's width"],
    ["o.height = h;", "o.height = h * 2;", "the photo's height"],
    [
      "g.translate(w / 2, h / 2);",
      "g.scale(2, 2); g.translate(w / 2, h / 2);",
      "the photo's scale",
    ],
    // By chance a flock of birds flies over: not across a film.
    [
      "if (!flock && Math.random() < dt * 0.04) {",
      "if (false) {",
      "the flock of birds",
    ],
    // Only the five nearest the page's player walk on their legs; in a film
    // everybody in the picture is near.
    [
      "const FULL_FX_NEAREST = 5;",
      "const FULL_FX_NEAREST = 40;",
      "how many walk on their legs",
    ],
    // The gold ring says which one is you, to you.
    [
      "me: !!b.me && !photo, buff",
      "me: false, buff",
      "the ring under the page's own player",
    ],
  ],
};

export const FILMED: Patches = { ...SHARP, ...GAME_SIZE };
